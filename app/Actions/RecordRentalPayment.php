<?php

namespace App\Actions;

use App\Models\RentalBill;
use App\Models\RentalPayment;
use App\Models\StallRental;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class RecordRentalPayment
{
    /**
     * Record a rental payment (full or partial) and apply to bills.
     *
     * @param  StallRental  $stallRental
     * @param  float  $amount
     * @param  User|null  $recordedBy
     * @param  RentalBill|null  $targetBill  Optional specific bill to apply payment to
     * @param  string|null  $notes
     * @param  string|null  $paymentTrackingNumber
     * @return RentalPayment
     */
    public function execute(
        StallRental $stallRental,
        float $amount,
        ?User $recordedBy = null,
        ?RentalBill $targetBill = null,
        ?string $notes = null,
        ?string $paymentTrackingNumber = null
    ): RentalPayment {
        return DB::transaction(function () use (
            $stallRental,
            $amount,
            $recordedBy,
            $targetBill,
            $notes,
            $paymentTrackingNumber
        ) {
            $remainingAmount = $amount;

            // Create payment record first
            $payment = RentalPayment::create([
                'rental_id' => $stallRental->rental_id,
                'bill_id' => $targetBill?->bill_id,
                'amount' => $amount,
                'payment_date' => now()->toDateString(),
                'payment_method' => 'manual',
                'payment_tracking_number' => $paymentTrackingNumber,
                'notes' => $notes,
                'recorded_by' => $recordedBy?->user_id,
            ]);

            // Determine which bills to pay
            $billsToPay = $targetBill
                ? collect([$targetBill])
                : $stallRental->getOutstandingBills();

            // Apply payment to bills
            foreach ($billsToPay as $bill) {
                if ($remainingAmount <= 0) {
                    break;
                }

                $remainingAmount = $this->applyPaymentToBill($bill, $remainingAmount);
            }

            // Update rental's current balance
            $stallRental->update([
                'current_balance' => max(0, $stallRental->current_balance - $amount),
            ]);

            // Update payment with bill_id if it was applied to a specific bill
            if (! $targetBill && $billsToPay->count() === 1) {
                $payment->update([
                    'bill_id' => $billsToPay->first()->bill_id,
                ]);
            }

            return $payment;
        });
    }

    /**
     * Apply payment amount to a specific bill.
     *
     * @param  RentalBill  $bill
     * @param  float  $amount
     * @return float  Remaining amount after payment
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
