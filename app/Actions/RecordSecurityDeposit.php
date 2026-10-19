<?php

namespace App\Actions;

use App\Enums\RentalPaymentStatus;
use App\Enums\UserRole;
use App\Models\PaymentAllocation;
use App\Models\RentalBill;
use App\Models\RentalPayment;
use App\Models\StallRental;
use App\Models\User;
use App\Notifications\SecurityDepositReceivedNotification;
use App\Notifications\VendorSecurityDepositPaidNotification;
use App\Observers\Logs\RevenueClerkCollectorLogObserver;
use App\Services\NavigationBadgeService;
use App\Services\NotificationService;
use App\Services\OfficialReceiptService;
use Illuminate\Support\Facades\DB;

class RecordSecurityDeposit
{
    /**
     * Record a security deposit payment for a pending stall rental, activate the rental,
     * set the stall to occupied, and generate the first monthly rental bill.
     */
    public function execute(
        StallRental $stallRental,
        User $recordedBy,
        ?string $occupancyStartDate = null,
        ?string $paymentDate = null,
        ?string $notes = null,
        string $paymentMethod = 'cash',
        ?string $orNumber = null
    ): RentalPayment {
        return DB::transaction(function () use ($stallRental, $recordedBy, $occupancyStartDate, $paymentDate, $notes, $paymentMethod, $orNumber) {
            // Concurrency Lock: Pessimistically lock the tenancy row to prevent double-click race conditions
            $lockedRental = StallRental::where('rental_id', $stallRental->rental_id)
                ->lockForUpdate()
                ->firstOrFail();

            $lockedRental->load('stall');

            // Guard 1: Rental status must be pending
            if ($lockedRental->rental_status !== 'pending') {
                throw new \Exception("Security deposit can only be recorded for pending stall rentals. Current status: {$lockedRental->rental_status}");
            }

            // Guard 2: Security deposit must not already be recorded
            if ($lockedRental->hasSecurityDepositPaid()) {
                throw new \Exception('Security deposit has already been recorded for this stall rental.');
            }

            // Resolve effective occupancy start date (defaults to supervisor-approved intended_start_date)
            $effectiveOccupancyStartDate = $occupancyStartDate
                ?? $lockedRental->intended_start_date?->toDateString()
                ?? now()->toDateString();

            // Fixed amount equal to stall rental rate
            $amount = $lockedRental->getSecurityDepositAmount();
            $effectivePaymentDate = $paymentDate ?? now()->toDateString();
            $effectiveOrNumber = ! empty($orNumber) ? trim($orNumber) : OfficialReceiptService::getNextOrNumber();

            // Validate OR Number uniqueness (ignoring voided/cancelled payments)
            if (RentalPayment::where('or_number', $effectiveOrNumber)->where('status', '!=', 'voided')->exists()) {
                throw new \Exception("Official Receipt Number '{$effectiveOrNumber}' has already been issued.");
            }

            $trackingNumber = 'DEP-'.$lockedRental->rental_id.'-'.now()->format('YmdHis');

            // Create security deposit payment
            $payment = RentalPayment::create([
                'rental_id' => $lockedRental->rental_id,
                'bill_id' => null,
                'payment_tracking_number' => $trackingNumber,
                'or_number' => $effectiveOrNumber,
                'payment_type' => 'security_deposit',
                'amount' => $amount,
                'payment_date' => $effectivePaymentDate,
                'payment_method' => $paymentMethod,
                'recorded_by' => $recordedBy->user_id,
                'notes' => $notes ?? 'Security deposit payment for stall occupancy.',
                'status' => RentalPaymentStatus::COMPLETED,
            ]);

            // Create payment allocation
            PaymentAllocation::create([
                'payment_id' => $payment->payment_id,
                'bill_id' => null,
                'charge_type' => 'security_deposit',
                'amount_applied' => $amount,
                'billing_period_label' => 'Security Deposit (1-Month)',
                'allocation_status' => 'full',
                'notes' => '1-month advance security deposit',
            ]);

            // Update stall rental to active and set occupancy start date
            $lockedRental->update([
                'rental_status' => 'active',
                'occupancy_start_date' => $effectiveOccupancyStartDate,
                'start_date' => $effectiveOccupancyStartDate,
                'end_date' => now()->parse($effectiveOccupancyStartDate)->addMonth(),
                'security_deposit_due_at' => null,
                'payment_status' => 'paid',
                'current_balance' => 0,
            ]);

            // Set stall status to occupied
            $lockedRental->stall()->update(['status' => 'occupied']);

            // Generate first monthly rental bill
            $this->generateFirstBill($lockedRental);
            $lockedRental->syncPaymentStatusFromCurrentBill();

            // Log activity
            RevenueClerkCollectorLogObserver::recordedRentalPayment($lockedRental, $payment, $amount, $recordedBy);

            // Notify Market Supervisors (+ Head) and Vendor about the security deposit payment
            $lockedRental->loadMissing(['vendor.user', 'stall']);
            $vendor = $lockedRental->vendor;
            $vendorName = $vendor?->first_name ? trim(($vendor->first_name ?? '').' '.($vendor->last_name ?? '')) : ($vendor?->full_name ?? 'Vendor');
            $stallNumber = $lockedRental->stall?->stall_number ?? 'Stall';

            $depositNotification = new SecurityDepositReceivedNotification($vendorName, $stallNumber, $amount);

            // 1. Notify Market Supervisors (+ Head auto-included)
            app(NotificationService::class)->sendToRole(
                $depositNotification,
                UserRole::SUPERVISOR->value
            );

            // 2. Notify Vendor with vendor-friendly confirmation message
            if ($vendor?->user) {
                $vendorNotification = new VendorSecurityDepositPaidNotification($stallNumber, $amount);
                app(NotificationService::class)->send(
                    $vendorNotification,
                    $vendor->user
                );
            }

            // Invalidate Navigation Badge Cache so sidebar count updates instantly
            app(NavigationBadgeService::class)->clearCacheForRoles([
                'revenue_clerk_collector',
                'rcc',
                'market_supervisor',
                'supervisor',
            ]);

            return $payment;
        });
    }

    /**
     * Generate the first rental bill for an activated tenancy.
     */
    protected function generateFirstBill(StallRental $stallRental): RentalBill
    {
        $occupancyDate = now()->parse($stallRental->occupancy_start_date)->toImmutable();
        $nextMonth = $occupancyDate->addMonth();
        $billingMonth = $nextMonth->format('Y-m-01');
        $dueDate = $nextMonth;

        $billNumber = 'BILL-'.$stallRental->rental_id.'-'.now()->format('YmdHis');

        $bill = RentalBill::create([
            'rental_id' => $stallRental->rental_id,
            'bill_number' => $billNumber,
            'billing_month' => $billingMonth,
            'due_date' => $dueDate,
            'amount_due' => $stallRental->monthly_rent,
            'amount_paid' => 0,
            'status' => 'pending',
        ]);

        $stallRental->update([
            'last_bill_generated_date' => $billingMonth,
        ]);

        return $bill;
    }
}
