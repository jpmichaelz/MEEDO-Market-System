<?php

namespace App\Concerns;

use App\Models\Vendor;

trait ComputesPayerRating
{
    /**
     * Compute a payer rating from ALL historical bills across active stall rentals.
     *
     * - good:    No overdue bills AND ≥80% of bills are paid
     * - bad:     Any currently overdue bills OR >50% of bills were overdue
     * - neutral: Everything else
     */
    private function computePayerRating(Vendor $vendor): string
    {
        $rentals = $vendor->stallRentals;

        if ($rentals->isEmpty()) {
            return 'neutral';
        }

        $bills = $rentals->flatMap->rentalBills;

        if ($bills->isEmpty()) {
            $statuses = $rentals->pluck('payment_status')->map(fn ($s) => strtolower((string) $s));

            if ($statuses->contains('overdue')) {
                return 'bad';
            }

            if ($statuses->isNotEmpty() && $statuses->every(fn ($s) => in_array($s, ['paid', 'completed']))) {
                return 'good';
            }

            return 'neutral';
        }

        $total = $bills->count();
        $paidCount = $bills->where('status', 'paid')->count();
        $overdueCount = $bills->where('status', 'overdue')->count();

        $hasCurrentOverdue = $overdueCount > 0;
        $paidRatio = $paidCount / $total;
        $overdueRatio = $overdueCount / $total;

        if ($hasCurrentOverdue || $overdueRatio > 0.5) {
            return 'bad';
        }

        if ($paidRatio >= 0.8) {
            return 'good';
        }

        return 'neutral';
    }
}
