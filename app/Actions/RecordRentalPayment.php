<?php

namespace App\Actions;

use App\Enums\RentalPaymentStatus;
use App\Models\PaymentAllocation;
use App\Models\RentalBill;
use App\Models\RentalPayment;
use App\Models\StallRental;
use App\Models\User;
use App\Notifications\PaymentReceivedNotification;
use App\Observers\Logs\RevenueClerkCollectorLogObserver;
use App\Services\NavigationBadgeService;
use App\Services\NotificationService;
use App\Services\OfficialReceiptService;
use Carbon\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class RecordRentalPayment
{
    /**
     * Record a rental payment (full, partial, or advance) and apply to bills.
     *
     * @param  RentalBill|null  $targetBill  Optional specific bill to apply payment to
     */
    public function execute(
        StallRental $stallRental,
        float $amount,
        ?User $recordedBy = null,
        ?RentalBill $targetBill = null,
        ?string $notes = null,
        ?string $paymentTrackingNumber = null,
        ?string $paymentMethod = null,
        ?string $paymentDate = null,
        ?string $idempotencyKey = null,
        ?string $orNumber = null
    ): RentalPayment {
        return DB::transaction(function () use (
            $stallRental,
            $amount,
            $recordedBy,
            $targetBill,
            $notes,
            $paymentTrackingNumber,
            $paymentMethod,
            $paymentDate,
            $idempotencyKey,
            $orNumber
        ) {
            // Concurrency Lock: Pessimistically lock the tenancy row to prevent double-click race conditions
            $lockedRental = StallRental::where('rental_id', $stallRental->rental_id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($lockedRental->rental_status !== 'active') {
                throw new \Exception("Monthly rental payments can only be recorded for active tenancies. Current status: {$lockedRental->rental_status}");
            }

            // Idempotency Guard: If the same unique transaction token was already processed, reject duplicate
            if (! empty($idempotencyKey)) {
                $existingPayment = RentalPayment::where('idempotency_key', $idempotencyKey)->first();
                if ($existingPayment) {
                    throw new \Exception('This payment has already been processed.');
                }
            }

            // Resolve OR Number
            $effectiveOrNumber = ! empty($orNumber) ? trim($orNumber) : OfficialReceiptService::getNextOrNumber();

            // Validate OR Number uniqueness
            if (RentalPayment::where('or_number', $effectiveOrNumber)->exists()) {
                throw new \Exception("Official Receipt Number '{$effectiveOrNumber}' has already been issued.");
            }

            $remainingAmount = $amount;
            $billsToPay = $this->resolveBillsToPay($lockedRental, $targetBill);

            $totalOutstanding = (float) $billsToPay->sum(fn (RentalBill $bill) => $bill->calculateRemainingBalance());

            // If payment exceeds current outstanding bills, auto-generate advance monthly bills
            if ($amount > $totalOutstanding && ! $targetBill) {
                $advanceBills = $this->generateAdvanceBillsForPayment(
                    $lockedRental,
                    $amount - $totalOutstanding,
                    $billsToPay
                );

                $billsToPay = $billsToPay->concat($advanceBills);
            } elseif ($targetBill && $amount > $totalOutstanding) {
                $formattedAmount = number_format($amount, 2);
                $formattedTotal = number_format($totalOutstanding, 2);
                throw new \Exception("Payment amount ₱{$formattedAmount} exceeds the total outstanding balance of ₱{$formattedTotal}. Please enter the correct amount.");
            }

            if ($billsToPay->isEmpty()) {
                $stallNumber = $lockedRental->stall?->stall_number;
                $stallRef = $stallNumber ? "for Stall {$stallNumber}" : 'for this stall';
                throw new \Exception("Rent is already fully paid {$stallRef} for this month with no outstanding balance due.");
            }

            $primaryBill = $billsToPay->first();

            // Build itemized breakdown of covered months
            $coverageBreakdown = [];
            $tempRemaining = $amount;

            foreach ($billsToPay as $bill) {
                if ($tempRemaining <= 0) {
                    break;
                }

                $billRemaining = $bill->calculateRemainingBalance();
                $monthLabel = Carbon::parse($bill->billing_month)->format('M Y');

                if ($tempRemaining >= $billRemaining) {
                    $coverageBreakdown[] = "{$monthLabel} (Full ₱".number_format($billRemaining, 2).')';
                    $tempRemaining -= $billRemaining;
                } else {
                    $coverageBreakdown[] = "{$monthLabel} (Partial ₱".number_format($tempRemaining, 2).')';
                    $tempRemaining = 0;
                }
            }

            $breakdownSummary = implode(', ', $coverageBreakdown);
            $enrichedNotes = $notes ? "{$notes} | Covers: {$breakdownSummary}" : "Covers: {$breakdownSummary}";

            $payment = RentalPayment::create([
                'rental_id' => $lockedRental->rental_id,
                'bill_id' => $primaryBill?->bill_id,
                'payment_type' => 'monthly_rental',
                'amount' => $amount,
                'payment_date' => $paymentDate ?? now()->toDateString(),
                'payment_method' => $paymentMethod ?? 'cash',
                'payment_tracking_number' => $paymentTrackingNumber ?? $effectiveOrNumber,
                'or_number' => $effectiveOrNumber,
                'idempotency_key' => $idempotencyKey,
                'notes' => $enrichedNotes,
                'recorded_by' => $recordedBy?->user_id,
                'status' => RentalPaymentStatus::COMPLETED,
            ]);

            RevenueClerkCollectorLogObserver::recordedRentalPayment(
                $lockedRental,
                $payment,
                $amount,
                $recordedBy
            );

            // Apply payment across bills and generate PaymentAllocation records
            foreach ($billsToPay as $bill) {
                if ($remainingAmount <= 0) {
                    break;
                }

                $billRemaining = $bill->calculateRemainingBalance();
                $monthLabel = Carbon::parse($bill->billing_month)->format('M Y');

                if ($remainingAmount >= $billRemaining) {
                    $allocatedAmount = $billRemaining;
                    $allocationStatus = 'full';
                    $bill->update([
                        'amount_paid' => $bill->amount_due,
                        'status' => 'paid',
                    ]);
                    $remainingAmount -= $billRemaining;
                } else {
                    $allocatedAmount = $remainingAmount;
                    $allocationStatus = 'partial';
                    $bill->update([
                        'amount_paid' => $bill->amount_paid + $remainingAmount,
                        'status' => 'partial',
                    ]);
                    $remainingAmount = 0;
                }

                PaymentAllocation::create([
                    'payment_id' => $payment->payment_id,
                    'bill_id' => $bill->bill_id,
                    'charge_type' => 'monthly_rent',
                    'amount_applied' => $allocatedAmount,
                    'billing_period_label' => $monthLabel,
                    'allocation_status' => $allocationStatus,
                    'notes' => "Allocated to Bill #{$bill->bill_id} ({$monthLabel})",
                ]);
            }

            $lockedRental->refresh();
            $lockedRental->syncPaymentStatusFromCurrentBill();

            if (! $targetBill && $billsToPay->count() === 1) {
                $payment->update([
                    'bill_id' => $billsToPay->first()->bill_id,
                ]);
            }

            // Invalidate Navigation Badge Cache so sidebar count updates instantly
            app(NavigationBadgeService::class)->clearCacheForRoles([
                'revenue_clerk_collector',
                'rcc',
                'market_supervisor',
                'supervisor',
            ]);

            // Notify Vendor (+ Head) about payment received (Rule 6)
            $vendorUser = $lockedRental->vendor?->user;
            if ($vendorUser) {
                $stallNumber = $lockedRental->stall?->stall_number ?? 'Stall';
                app(NotificationService::class)->send(
                    new PaymentReceivedNotification($stallNumber, $amount),
                    $vendorUser
                );
            }

            return $payment;
        });
    }

    /**
     * @return Collection<int, RentalBill>
     */
    protected function resolveBillsToPay(StallRental $stallRental, ?RentalBill $targetBill)
    {
        if ($targetBill) {
            return collect([$targetBill]);
        }

        $currentMonthBill = $stallRental->getCurrentMonthBill();
        $outstandingBills = $stallRental->getOutstandingBills();

        if (
            $currentMonthBill
            && in_array($currentMonthBill->status, ['pending', 'overdue', 'partial'], true)
        ) {
            $otherBills = $outstandingBills
                ->filter(fn (RentalBill $bill) => $bill->bill_id !== $currentMonthBill->bill_id)
                ->values();

            return collect([$currentMonthBill])->concat($otherBills);
        }

        return $outstandingBills;
    }

    /**
     * Auto-generate future sequential monthly bills for advance rental payments.
     *
     * @return Collection<int, RentalBill>
     */
    protected function generateAdvanceBillsForPayment(
        StallRental $rental,
        float $advanceAmount,
        Collection $existingBills
    ): Collection {
        $generatedBills = collect();
        $monthlyRent = (float) $rental->monthly_rent;

        if ($monthlyRent <= 0) {
            return $generatedBills;
        }

        // Determine starting future month
        $latestBillDate = $rental->rentalBills()->max('billing_month');
        $nextMonth = $latestBillDate
            ? Carbon::parse($latestBillDate)->addMonth()->startOfMonth()
            : now()->addMonth()->startOfMonth();

        $contractEndDate = $rental->end_date ? Carbon::parse($rental->end_date)->endOfMonth() : now()->addYears(5);
        $remainingAdvance = $advanceAmount;
        $occupancyDay = $rental->occupancy_start_date ? Carbon::parse($rental->occupancy_start_date)->day : 1;

        while ($remainingAdvance > 0) {
            if ($nextMonth->gt($contractEndDate)) {
                // If advance exceeds contract period
                break;
            }

            $billingMonthString = $nextMonth->format('Y-m-01');

            // Check if bill for this month already exists
            $existingBill = $rental->rentalBills()->whereDate('billing_month', $billingMonthString)->first();

            if (! $existingBill) {
                $dueDate = $nextMonth->copy()->setDay(min($occupancyDay, $nextMonth->daysInMonth));
                $billNumber = 'BILL-'.$rental->rental_id.'-'.$nextMonth->format('Ym').'-'.str_pad(mt_rand(1, 999), 3, '0', STR_PAD_LEFT);

                $newBill = RentalBill::create([
                    'rental_id' => $rental->rental_id,
                    'bill_number' => $billNumber,
                    'billing_month' => $billingMonthString,
                    'due_date' => $dueDate,
                    'amount_due' => $monthlyRent,
                    'amount_paid' => 0,
                    'status' => 'pending',
                ]);

                $generatedBills->push($newBill);
            } else {
                $generatedBills->push($existingBill);
            }

            $remainingAdvance -= $monthlyRent;
            $nextMonth->addMonth()->startOfMonth();
        }

        return $generatedBills;
    }
}
