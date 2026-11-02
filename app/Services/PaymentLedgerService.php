<?php

namespace App\Services;

use App\Models\PaymentAllocation;
use App\Models\RentalBill;
use App\Models\RentalPayment;
use App\Models\StallRental;

class PaymentLedgerService
{
    /**
     * Map a StallRental into a standard DTO for ledgers and payment history.
     *
     * @return array<string, mixed>
     */
    public function formatActiveStall(StallRental $rental): array
    {
        $stall = $rental->stall;

        // Only count non-voided payments for status/advance calculations
        $activePayments = $rental->rentalPayments->filter(fn ($p) => ! $p->isVoided());

        // Find all paid bills ordered by billing_month desc
        $paidBills = $rental->rentalBills->where('status', 'paid')->sortByDesc('billing_month');
        $latestPaidBill = $paidBills->first();

        // Find current month bill (matching current calendar month)
        $currentMonthBill = $rental->rentalBills
            ->first(fn ($bill) => $bill->billing_month && $bill->billing_month->isSameMonth(now()));

        // Find any overdue bills
        $overdueBills = $rental->rentalBills->filter(function ($bill) {
            return $bill->status === 'overdue' || (
                $bill->due_date &&
                $bill->due_date->endOfDay()->isPast() &&
                in_array($bill->status, ['pending', 'partial'])
            );
        });
        $hasOverdue = $rental->rentalBills->contains('status', 'overdue') || $overdueBills->isNotEmpty();

        // Count unpaid overdue bills so it matches the payment modal.
        $overdueMonths = $overdueBills->count();

        // Find any partial bills
        $partialBill = $rental->rentalBills->firstWhere('status', 'partial');

        // Find future paid bills (advance bills with billing_month > now()->endOfMonth())
        $futurePaidBills = $paidBills->filter(fn ($bill) => $bill->billing_month && $bill->billing_month->isAfter(now()->endOfMonth()));
        $isAdvance = $futurePaidBills->isNotEmpty();
        $advanceMonthsCount = $futurePaidBills->count();
        $advanceCoveredUntil = $latestPaidBill?->billing_month ? $latestPaidBill->billing_month->format('M Y') : null;

        // Find earliest unpaid bill
        $earliestUnpaidBill = $rental->rentalBills
            ->filter(fn ($b) => in_array($b->status, ['pending', 'overdue', 'partial']))
            ->sortBy('due_date')
            ->first();

        $daysUntilDue = null;
        $isDueSoon = false;
        $nextDueDate = null;

        if ($earliestUnpaidBill && $earliestUnpaidBill->due_date) {
            $nextDueDate = $earliestUnpaidBill->due_date->format('Y-m-d');
            $daysUntilDue = (int) now()->startOfDay()->diffInDays($earliestUnpaidBill->due_date->startOfDay(), false);
            $isDueSoon = ($daysUntilDue >= 0 && $daysUntilDue <= 10);
        }

        // Calculate outstanding balance
        $balance = (float) $rental->calculateOutstandingBalance();

        // Resolve Status matching RCC logic: zero or negative balance cannot be overdue
        if ($balance <= 0) {
            $paymentStatus = $isAdvance ? 'advance' : 'completed';
        } elseif ($hasOverdue || ($daysUntilDue !== null && $daysUntilDue < 0) || $rental->payment_status === 'overdue' || ($rental->end_date && $rental->end_date->isPast())) {
            $paymentStatus = 'overdue';
        } elseif ($partialBill && $balance > 0) {
            $paymentStatus = 'partial';
        } elseif ($isAdvance) {
            $paymentStatus = 'advance';
        } elseif ($isDueSoon) {
            $paymentStatus = 'due_soon';
        } elseif ($earliestUnpaidBill && $daysUntilDue !== null && $daysUntilDue > 10) {
            $paymentStatus = 'upcoming';
        } elseif ($currentMonthBill) {
            $paymentStatus = match ($currentMonthBill->status) {
                'paid' => 'completed',
                'partial' => 'partial',
                'overdue' => 'overdue',
                default => 'pending',
            };
        } else {
            $paymentStatus = match ($rental->payment_status) {
                'paid' => 'completed',
                'partial' => 'partial',
                'overdue' => 'overdue',
                default => 'pending',
            };
        }

        if ($paymentStatus === 'overdue' && $overdueMonths === 0) {
            $monthlyRate = (float) $rental->monthly_rent;
            $overdueMonths = $monthlyRate > 0 ? max(1, (int) ceil($balance / $monthlyRate)) : 1;
        }

        // Prefer a non-voided payment for last-payment-date display
        $latestPayment = $activePayments->sortByDesc('payment_date')->first()
            ?? $rental->rentalPayments->sortByDesc('payment_date')->first();
        $lastPaymentDate = $latestPayment?->payment_date ? ($latestPayment->payment_date instanceof \DateTimeInterface ? $latestPayment->payment_date->format('Y-m-d') : (string) $latestPayment->payment_date) : null;

        return [
            'rental_id' => $rental->rental_id,
            'start_date' => $rental->start_date ? ($rental->start_date instanceof \DateTimeInterface ? $rental->start_date->format('Y-m-d') : (string) $rental->start_date) : null,
            'end_date' => $rental->end_date ? ($rental->end_date instanceof \DateTimeInterface ? $rental->end_date->format('Y-m-d') : (string) $rental->end_date) : null,
            'monthly_rent' => (float) $rental->monthly_rent,
            'total_amount' => (float) $rental->total_amount,
            'total_paid' => (float) $activePayments->sum('amount'),
            'paid_percent' => $rental->total_amount > 0 ? (float) round(($activePayments->sum('amount') / $rental->total_amount) * 100, 1) : 100.0,
            'current_balance' => (float) $balance,
            'balance' => (float) $balance,
            'payment_status' => $paymentStatus,
            'status' => $paymentStatus,
            'overdue_months' => $paymentStatus === 'overdue' ? max(1, $overdueMonths) : 0,
            'days_until_due' => $daysUntilDue,
            'next_due_date' => $nextDueDate,
            'is_due_soon' => $isDueSoon,
            'is_advance' => $isAdvance,
            'isAdvance' => $isAdvance,
            'advance_covered_until' => $advanceCoveredUntil,
            'advanceCoveredUntil' => $advanceCoveredUntil,
            'advance_months_count' => $advanceMonthsCount,
            'last_payment_date' => $lastPaymentDate,
            'notes' => $rental->notes,
            'stall' => [
                'id' => $stall?->stall_id,
                'stall_number' => $stall?->stall_number ?? '-',
                'rental_rate' => (float) ($stall?->rental_rate ?? 0),
                'status' => $stall?->status ?? 'available',
                'establishment' => $stall?->establishment ? [
                    'id' => $stall->establishment->getKey(),
                    'name' => $stall->establishment->name,
                ] : null,
                'section' => $stall?->section ? [
                    'id' => $stall->section->section_id,
                    'section_name' => $stall->section->section_name,
                    'description' => $stall->section->description,
                ] : null,
            ],
            'bills' => $rental->rentalBills->map(function (RentalBill $bill) use ($activePayments) {
                // Find matching allocation for this bill among active (non-voided) payments
                $matchingAllocation = null;
                $matchingPayment = null;

                foreach ($activePayments as $p) {
                    $alloc = $p->allocations->firstWhere('bill_id', $bill->bill_id);
                    if ($alloc) {
                        $matchingAllocation = $alloc;
                        $matchingPayment = $p;
                        break;
                    }
                    if ($p->bill_id === $bill->bill_id) {
                        $matchingPayment = $p;
                    }
                }

                $matchingPayments = $activePayments->filter(function ($p) use ($bill) {
                    return $p->bill_id === $bill->bill_id
                        || $p->allocations->contains('bill_id', $bill->bill_id);
                });

                $isUpcoming = $bill->status === 'pending' && $bill->due_date && $bill->due_date->isFuture();

                return [
                    'id' => $bill->bill_id,
                    'bill_number' => $bill->bill_number,
                    'billing_month' => $bill->billing_month ? $bill->billing_month->format('Y-m-d') : null,
                    'due_date' => $bill->due_date ? $bill->due_date->format('Y-m-d') : null,
                    'amount_due' => (float) $bill->amount_due,
                    'amount_paid' => (float) $bill->amount_paid,
                    'status' => ($bill->status === 'paid' && $bill->billing_month && $bill->billing_month->isAfter(now()->endOfMonth()))
                        ? 'advance'
                        : ($isUpcoming ? 'upcoming' : $bill->status),
                    'is_advance' => $bill->billing_month ? $bill->billing_month->isAfter(now()->endOfMonth()) : false,
                    'is_upcoming' => $isUpcoming,
                    'allocation' => $matchingAllocation ? [
                        'id' => $matchingAllocation->allocation_id,
                        'amount_applied' => (float) $matchingAllocation->amount_applied,
                        'charge_type' => $matchingAllocation->charge_type,
                        'billing_period_label' => $matchingAllocation->billing_period_label,
                        'allocation_status' => $matchingAllocation->allocation_status,
                    ] : null,
                    'payment' => $matchingPayment ? $this->formatPaymentDto($matchingPayment) : null,
                    'payments' => $matchingPayments->map(fn (RentalPayment $p) => $this->formatPaymentDto($p))->values(),
                ];
            })->values(),
            'payments' => $rental->rentalPayments->map(fn (RentalPayment $p) => $this->formatPaymentDto($p))->values(),
        ];
    }

    /**
     * Format a RentalPayment model into a standardized DTO with allocations and OR number.
     *
     * @return array<string, mixed>
     */
    public function formatPaymentDto(RentalPayment $payment): array
    {
        $isVoided = $payment->isVoided();

        return [
            'id' => $payment->payment_id,
            'bill_id' => $payment->bill_id,
            'or_number' => $payment->or_number ?? $payment->payment_tracking_number ?? str_pad((string) $payment->payment_id, 7, '0', STR_PAD_LEFT),
            'payment_tracking_number' => $payment->payment_tracking_number,
            'payment_type' => $payment->payment_type,
            'amount' => (float) $payment->amount,
            'payment_date' => $payment->payment_date ? ($payment->payment_date instanceof \DateTimeInterface ? $payment->payment_date->format('Y-m-d') : (string) $payment->payment_date) : null,
            'payment_method' => $payment->payment_method ?? 'cash',
            'payment_status' => $isVoided ? 'voided' : ($payment->status instanceof \BackedEnum ? $payment->status->value : ($payment->status ?? 'completed')),
            'is_voided' => $isVoided,
            'voided_at' => $payment->voided_at?->toISOString() ?? null,
            'void_reason' => $payment->void_reason ?? null,
            'created_at' => $payment->created_at?->toISOString() ?? (string) $payment->created_at,
            'notes' => $payment->notes,
            'allocations' => $payment->allocations->map(fn (PaymentAllocation $alloc) => [
                'id' => $alloc->allocation_id,
                'bill_id' => $alloc->bill_id,
                'charge_type' => $alloc->charge_type,
                'amount_applied' => (float) $alloc->amount_applied,
                'billing_period_label' => $alloc->billing_period_label,
                'allocation_status' => $alloc->allocation_status,
            ])->values(),
            'recorded_by' => $payment->recordedBy ? [
                'id' => $payment->recordedBy->user_id,
                'username' => $payment->recordedBy->username,
                'role' => $payment->recordedBy->role,
                'full_name' => $payment->recordedBy->full_name ?? $payment->recordedBy->name ?? $payment->recordedBy->username,
            ] : null,
        ];
    }
}
