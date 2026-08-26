<?php

namespace App\Actions;

use App\Enums\RentalPaymentStatus;
use App\Models\RentalBill;
use App\Models\RentalPayment;
use App\Models\StallRental;
use App\Models\User;
use App\Notifications\PaymentReceivedNotification;
use App\Observers\Logs\RevenueClerkCollectorLogObserver;
use App\Services\NotificationService;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class RecordRentalPayment
{
    /**
     * Record a rental payment (full or partial) and apply to bills.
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
        ?string $paymentDate = null
    ): RentalPayment {
        return DB::transaction(function () use (
            $stallRental,
            $amount,
            $recordedBy,
            $targetBill,
            $notes,
            $paymentTrackingNumber,
            $paymentMethod,
            $paymentDate
        ) {
            if ($stallRental->rental_status !== 'active') {
                throw new \Exception("Monthly rental payments can only be recorded for active tenancies. Current status: {$stallRental->rental_status}");
            }

            $remainingAmount = $amount;
            $billsToPay = $this->resolveBillsToPay($stallRental, $targetBill);
            $primaryBill = $billsToPay->first();

            if ($billsToPay->isEmpty()) {
                throw new \Exception('This stall rental has no outstanding bills to pay.');
            }

            $totalOutstanding = (float) $billsToPay->sum(fn (RentalBill $bill) => $bill->calculateRemainingBalance());

            if ($amount > $totalOutstanding) {
                $formattedAmount = number_format($amount, 2);
                $formattedTotal = number_format($totalOutstanding, 2);

                throw new \Exception("Payment amount ₱{$formattedAmount} exceeds the total outstanding balance of ₱{$formattedTotal}. Please enter the correct amount.");
            }

            $paymentDateToCheck = $paymentDate ?? now()->toDateString();
            $duplicateQuery = RentalPayment::where('rental_id', $stallRental->rental_id)
                ->whereDate('payment_date', $paymentDateToCheck)
                ->where('amount', $amount);

            if ($primaryBill) {
                $duplicateQuery->where(function ($q) use ($primaryBill) {
                    $q->where('bill_id', $primaryBill->bill_id)
                        ->orWhereNull('bill_id');
                });
            }

            if ($duplicateQuery->exists()) {
                $formattedAmount = number_format($amount, 2);

                throw new \Exception("A payment of ₱{$formattedAmount} for this bill on {$paymentDateToCheck} has already been recorded. Please check payment history.");
            }

            $payment = RentalPayment::create([
                'rental_id' => $stallRental->rental_id,
                'bill_id' => $primaryBill?->bill_id,
                'payment_type' => 'monthly_rental',
                'amount' => $amount,
                'payment_date' => $paymentDate ?? now()->toDateString(),
                'payment_method' => $paymentMethod ?? 'cash',
                'payment_tracking_number' => $paymentTrackingNumber,
                'notes' => $notes,
                'recorded_by' => $recordedBy?->user_id,
                'status' => RentalPaymentStatus::COMPLETED,
            ]);

            RevenueClerkCollectorLogObserver::recordedRentalPayment(
                $stallRental,
                $payment,
                $amount,
                $recordedBy
            );

            foreach ($billsToPay as $bill) {
                if ($remainingAmount <= 0) {
                    break;
                }

                $remainingAmount = $this->applyPaymentToBill($bill, $remainingAmount);
            }

            $stallRental->syncPaymentStatusFromCurrentBill();

            if (! $targetBill && $billsToPay->count() === 1) {
                $payment->update([
                    'bill_id' => $billsToPay->first()->bill_id,
                ]);
            }

            // Notify Vendor (+ Head) about payment received (Rule 6)
            $vendorUser = $stallRental->vendor?->user;
            if ($vendorUser) {
                $stallNumber = $stallRental->stall?->stall_number ?? 'Stall';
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
     * Apply payment amount to a specific bill.
     *
     * @return float Remaining amount after payment
     */
    protected function applyPaymentToBill(RentalBill $bill, float $amount): float
    {
        $remainingBalance = $bill->calculateRemainingBalance();

        if ($amount >= $remainingBalance) {
            // Full payment for this bill
            $bill->update([
                'amount_paid' => $bill->amount_due,
                'status' => 'paid',
            ]);

            return $amount - $remainingBalance;
        } else {
            // Partial payment
            $bill->update([
                'amount_paid' => $bill->amount_paid + $amount,
                'status' => 'partial',
            ]);

            return 0;
        }
    }
}
