<?php

namespace App\Actions;

use App\Enums\RentalPaymentStatus;
use App\Enums\UserRole;
use App\Models\RentalBill;
use App\Models\RentalPayment;
use App\Models\StallRental;
use App\Models\User;
use App\Notifications\SecurityDepositReceivedNotification;
use App\Observers\Logs\RevenueClerkCollectorLogObserver;
use App\Services\NotificationService;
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
        string $occupancyStartDate,
        ?string $paymentDate = null,
        ?string $notes = null,
        string $paymentMethod = 'cash'
    ): RentalPayment {
        return DB::transaction(function () use ($stallRental, $recordedBy, $occupancyStartDate, $paymentDate, $notes, $paymentMethod) {
            $stallRental->load('stall');

            // Guard 1: Rental status must be pending
            if ($stallRental->rental_status !== 'pending') {
                throw new \Exception("Security deposit can only be recorded for pending stall rentals. Current status: {$stallRental->rental_status}");
            }

            // Guard 2: Security deposit must not already be recorded
            if ($stallRental->hasSecurityDepositPaid()) {
                throw new \Exception('Security deposit has already been recorded for this stall rental.');
            }

            // Fixed amount equal to stall rental rate
            $amount = $stallRental->getSecurityDepositAmount();
            $effectivePaymentDate = $paymentDate ?? now()->toDateString();
            $trackingNumber = 'DEP-'.$stallRental->rental_id.'-'.now()->format('YmdHis');

            // Create security deposit payment
            $payment = RentalPayment::create([
                'rental_id' => $stallRental->rental_id,
                'bill_id' => null,
                'payment_tracking_number' => $trackingNumber,
                'payment_type' => 'security_deposit',
                'amount' => $amount,
                'payment_date' => $effectivePaymentDate,
                'payment_method' => $paymentMethod,
                'recorded_by' => $recordedBy->user_id,
                'notes' => $notes ?? 'Security deposit payment for stall occupancy.',
                'status' => RentalPaymentStatus::COMPLETED,
            ]);

            // Update stall rental to active and set occupancy start date
            $stallRental->update([
                'rental_status' => 'active',
                'occupancy_start_date' => $occupancyStartDate,
                'start_date' => $occupancyStartDate,
                'end_date' => now()->parse($occupancyStartDate)->addMonth(),
                'security_deposit_due_at' => null,
                'payment_status' => 'paid',
                'current_balance' => 0,
            ]);

            // Set stall status to occupied
            $stallRental->stall()->update(['status' => 'occupied']);

            // Generate first monthly rental bill
            $this->generateFirstBill($stallRental);

            // Log activity
            RevenueClerkCollectorLogObserver::recordedRentalPayment($stallRental, $payment, $amount, $recordedBy);

            // Notify Market Supervisors (+ Head) and Vendor about the security deposit payment
            $stallRental->loadMissing(['vendor.user', 'stall']);
            $vendor = $stallRental->vendor;
            $vendorName = $vendor?->first_name ? trim(($vendor->first_name ?? '').' '.($vendor->last_name ?? '')) : ($vendor?->full_name ?? 'Vendor');
            $stallNumber = $stallRental->stall?->stall_number ?? 'Stall';

            $depositNotification = new SecurityDepositReceivedNotification($vendorName, $stallNumber, $amount);

            // 1. Notify Market Supervisors (+ Head auto-included)
            app(NotificationService::class)->sendToRole(
                $depositNotification,
                UserRole::SUPERVISOR->value
            );

            // 2. Notify Vendor
            if ($vendor?->user) {
                app(NotificationService::class)->send(
                    $depositNotification,
                    $vendor->user
                );
            }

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
