<?php

use App\Models\PaymentAllocation;
use App\Models\RentalPayment;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 1. Backfill or_number on any existing rental_payments that do not have one
        $payments = RentalPayment::whereNull('or_number')->orWhere('or_number', '')->orderBy('payment_id')->get();
        $startSeq = 5019980;

        foreach ($payments as $index => $payment) {
            $seq = $startSeq + $index;
            $orNumber = (string) $seq.' B';

            // Ensure uniqueness
            while (RentalPayment::where('or_number', $orNumber)->where('payment_id', '!=', $payment->payment_id)->exists()) {
                $seq++;
                $orNumber = (string) $seq.' B';
            }

            $payment->update([
                'or_number' => $orNumber,
            ]);
        }

        // 2. Backfill payment_allocations for existing payments
        $allPayments = RentalPayment::with(['rentalBill', 'rental.stall'])->get();

        foreach ($allPayments as $payment) {
            $hasAllocation = PaymentAllocation::where('payment_id', $payment->payment_id)->exists();
            if (! $hasAllocation) {
                $chargeType = $payment->payment_type === 'security_deposit' ? 'security_deposit' : 'monthly_rent';
                $periodLabel = $payment->payment_type === 'security_deposit'
                    ? 'Security Deposit'
                    : ($payment->rentalBill?->billing_month ? $payment->rentalBill->billing_month->format('M Y') : 'Monthly Rent');

                PaymentAllocation::create([
                    'payment_id' => $payment->payment_id,
                    'bill_id' => $payment->bill_id,
                    'charge_type' => $chargeType,
                    'amount_applied' => $payment->amount,
                    'billing_period_label' => $periodLabel,
                    'allocation_status' => 'full',
                    'notes' => $payment->notes,
                ]);
            }
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // No-op for backfill
    }
};
