<?php

namespace App\Actions;

use App\Enums\RentalPaymentStatus;
use App\Models\RentalPayment;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class VoidRentalPayment
{
    /**
     * Void a recorded rental payment, reverse the bill amount paid, and resync tenancy balance.
     */
    public function execute(
        RentalPayment $payment,
        User $voidedBy,
        string $reason
    ): RentalPayment {
        return DB::transaction(function () use ($payment, $voidedBy, $reason) {
            $payment->load(['rentalBill', 'rental']);

            if ($payment->isVoided()) {
                throw new \Exception('This payment has already been voided.');
            }

            // Mark payment as voided
            $payment->update([
                'status' => RentalPaymentStatus::VOIDED,
                'voided_at' => now(),
                'void_reason' => $reason,
                'voided_by' => $voidedBy->user_id,
            ]);

            // Reverse payment from associated bill if exists
            $bill = $payment->rentalBill;
            if ($bill) {
                $newAmountPaid = max(0.0, (float) $bill->amount_paid - (float) $payment->amount);

                $newStatus = 'pending';
                if ($newAmountPaid >= $bill->amount_due) {
                    $newStatus = 'paid';
                } elseif ($newAmountPaid > 0) {
                    $newStatus = 'partial';
                } elseif ($bill->due_date < now()->startOfDay()) {
                    $newStatus = 'overdue';
                }

                $bill->update([
                    'amount_paid' => $newAmountPaid,
                    'status' => $newStatus,
                ]);
            }

            // Resync payment status and current_balance on StallRental
            $stallRental = $payment->rental;
            if ($stallRental) {
                $stallRental->syncPaymentStatusFromCurrentBill();
            }

            return $payment;
        });
    }
}
