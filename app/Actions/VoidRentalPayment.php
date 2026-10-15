<?php

namespace App\Actions;

use App\Enums\RentalPaymentStatus;
use App\Models\RentalPayment;
use App\Models\User;
use App\Observers\Logs\RevenueClerkCollectorLogObserver;
use App\Services\NavigationBadgeService;
use Illuminate\Support\Facades\DB;

class VoidRentalPayment
{
    /**
     * Void a recorded rental payment, reverse the bill amounts paid across all allocations, and resync tenancy balance.
     */
    public function execute(
        RentalPayment $payment,
        User $voidedBy,
        string $reason
    ): RentalPayment {
        return DB::transaction(function () use ($payment, $voidedBy, $reason) {
            $payment->load(['allocations.rentalBill', 'rentalBill', 'rental.stall', 'rental.vendor']);

            if ($payment->isVoided()) {
                throw new \Exception('This payment has already been voided.');
            }

            $originalOrNumber = $payment->or_number;
            $baseVoidedOrNumber = ! empty($originalOrNumber) && ! str_ends_with($originalOrNumber, '-VOID')
                ? "{$originalOrNumber}-VOID"
                : $originalOrNumber;

            $voidedOrNumber = $baseVoidedOrNumber;
            if (! empty($voidedOrNumber)) {
                $collision = RentalPayment::where('or_number', $voidedOrNumber)
                    ->where('payment_id', '!=', $payment->payment_id)
                    ->exists();

                if ($collision) {
                    $voidedOrNumber = "{$baseVoidedOrNumber}-{$payment->payment_id}";
                }
            }

            // Mark payment as voided and free the active OR number
            $payment->update([
                'or_number' => $voidedOrNumber,
                'status' => RentalPaymentStatus::VOIDED,
                'voided_at' => now(),
                'void_reason' => $reason,
                'voided_by' => $voidedBy->user_id,
            ]);

            // Revert all bill allocations
            if ($payment->allocations->isNotEmpty()) {
                foreach ($payment->allocations as $allocation) {
                    $bill = $allocation->rentalBill;
                    if ($bill) {
                        $newAmountPaid = max(0.0, (float) $bill->amount_paid - (float) $allocation->amount_applied);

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
                }
            } elseif ($payment->rentalBill) {
                // Fallback for legacy single-bill payments without allocations
                $bill = $payment->rentalBill;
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

            // Invalidate Navigation Badge Cache so sidebar count updates instantly
            app(NavigationBadgeService::class)->clearCacheForRoles([
                'revenue_clerk_collector',
                'rcc',
                'market_supervisor',
                'supervisor',
            ]);

            // Log payment voiding with vendor and OR details
            if ($stallRental) {
                RevenueClerkCollectorLogObserver::cancelledRentalPayment(
                    $stallRental,
                    $payment,
                    $reason,
                    $voidedBy
                );
            }

            return $payment;
        });
    }
}
