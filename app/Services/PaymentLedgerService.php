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

        // Find all paid bills ordered by billing_month desc
        $paidBills = $rental->rentalBills->where('status', 'paid')->sortByDesc('billing_month');
        $latestPaidBill = $paidBills->first();

        // Find current month bill (matching current calendar month)
        $currentMonthBill = $rental->rentalBills
            ->first(fn ($bill) => $bill->billing_month && $bill->billing_month->isSameMonth(now()));

        // Find any overdue bills
        $hasOverdue = $rental->rentalBills->contains('status', 'overdue');

        // Find any partial bills
        $partialBill = $rental->rentalBills->firstWhere('status', 'partial');

        // Find future paid bills (advance bills with billing_month > now()->endOfMonth())
        $futurePaidBills = $paidBills->filter(fn ($bill) => $bill->billing_month && $bill->billing_month->isAfter(now()->endOfMonth()));
        $isAdvance = $futurePaidBills->isNotEmpty();
        $advanceMonthsCount = $futurePaidBills->count();
        $advanceCoveredUntil = $latestPaidBill?->billing_month ? $latestPaidBill->billing_month->format('M Y') : null;

        // Calculate outstanding balance
        $balance = (float) $rental->calculateOutstandingBalance();

        // Resolve Status matching RCC logic
        if ($isAdvance) {
            $paymentStatus = 'advance';
        } elseif ($currentMonthBill && $currentMonthBill->status === 'paid') {
            $paymentStatus = 'completed';
        } elseif ($rental->payment_status === 'paid' || $balance <= 0) {
            $paymentStatus = 'completed';
        } elseif ($hasOverdue) {
            $paymentStatus = 'overdue';
        } elseif ($partialBill) {
            $paymentStatus = 'partial';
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

        $latestPayment = $rental->rentalPayments->sortByDesc('payment_date')->first();
        $lastPaymentDate = $latestPayment?->payment_date ? ($latestPayment->payment_date instanceof \DateTimeInterface ? $latestPayment->payment_date->format('Y-m-d') : (string) $latestPayment->payment_date) : null;

        return [
            'rental_id' => $rental->rental_id,
            'start_date' => $rental->start_date ? ($rental->start_date instanceof \DateTimeInterface ? $rental->start_date->format('Y-m-d') : (string) $rental->start_date) : null,
            'end_date' => $rental->end_date ? ($rental->end_date instanceof \DateTimeInterface ? $rental->end_date->format('Y-m-d') : (string) $rental->end_date) : null,
            'monthly_rent' => (float) $rental->monthly_rent,
            'total_amount' => (float) $rental->total_amount,
            'current_balance' => (float) $balance,
            'balance' => (float) $balance,
            'payment_status' => $paymentStatus,
            'status' => $paymentStatus,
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
            'bills' => $rental->rentalBills->map(function (RentalBill $bill) use ($rental) {
                // Find matching allocation for this bill
                $matchingAllocation = null;
                $matchingPayment = null;

                foreach ($rental->rentalPayments as $p) {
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

                $matchingPayments = $rental->rentalPayments->filter(function ($p) use ($bill) {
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
        return [
            'id' => $payment->payment_id,
            'bill_id' => $payment->bill_id,
            'or_number' => $payment->or_number ?? $payment->payment_tracking_number ?? str_pad((string) $payment->payment_id, 7, '0', STR_PAD_LEFT),
            'payment_tracking_number' => $payment->payment_tracking_number,
            'payment_type' => $payment->payment_type,
            'amount' => (float) $payment->amount,
            'payment_date' => $payment->payment_date ? ($payment->payment_date instanceof \DateTimeInterface ? $payment->payment_date->format('Y-m-d') : (string) $payment->payment_date) : null,
            'payment_method' => $payment->payment_method ?? 'cash',
            'payment_status' => $payment->status instanceof \BackedEnum ? $payment->status->value : ($payment->status ?? 'completed'),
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
