<?php

namespace App\Http\Controllers\RevenueClerkCollectorController\PaymentTransaction;

use App\Http\Controllers\Controller;
use App\Http\Controllers\RevenueClerkCollectorController\PaymentTransaction\Concerns\FormatsPaymentRecords;
use App\Models\RentalPayment;
use Inertia\Inertia;
use Inertia\Response;

class IndexPaymentRecordController extends Controller
{
    use FormatsPaymentRecords;

    public function __invoke(): Response
    {
        // ----------------------------------------------------------------
        // Part A – One row per actual RentalPayment record (paid/voided)
        // ----------------------------------------------------------------
        $rentalPayments = RentalPayment::with([
            'rental.stall.section',
            'rental.stall.establishment',
            'rental.vendor',
            'rental.rentalBills',
            'allocations.bill',
            'bill',
            'recordedBy',
            'voidedBy',
        ])
            ->whereHas('rental.vendor') // only payments linked to a vendor
            ->latest('payment_date')
            ->get();

        $paymentRows = [];

        foreach ($rentalPayments as $rp) {
            $rental = $rp->rental;
            $vendor = $rental?->vendor;

            if (! $rental || ! $vendor) {
                continue;
            }

            $isVoided = $rp->isVoided();

            // Check if this payment covered future / advance billing periods
            $futureAllocation = $rp->allocations->first(function ($alloc) {
                return $alloc->bill && $alloc->bill->billing_month && $alloc->bill->billing_month->isAfter(now()->endOfMonth());
            });
            $isBillInFuture = $rp->bill && $rp->bill->billing_month && $rp->bill->billing_month->isAfter(now()->endOfMonth());

            // Target bill for this payment transaction (if payment is applied to a specific bill)
            $targetBill = $rp->bill ?? $rp->allocations->first(fn ($a) => $a->bill !== null)?->bill;
            $rowAmount = (float) $rp->amount;
            $rowTotalAmount = $targetBill ? (float) $targetBill->amount_due : $rowAmount;
            $rowBillBalance = $targetBill ? (float) $targetBill->calculateRemainingBalance() : 0.0;

            // Only mark as advance if payment is explicitly advance OR fully satisfies a future bill
            $isFutureBillSettled = ($futureAllocation && $futureAllocation->allocation_status === 'full')
                || ($rp->bill && $isBillInFuture && $rp->bill->status === 'paid');

            $isAdvance = ! $isVoided && (
                $rp->payment_type === 'advance_payment' ||
                ($futureAllocation !== null && $futureAllocation->allocation_status === 'full') ||
                ($isBillInFuture && $isFutureBillSettled)
            );

            // Determine covered month label
            $advanceCoveredUntil = null;
            if ($isAdvance) {
                if ($futureAllocation?->billing_period_label) {
                    $advanceCoveredUntil = $futureAllocation->billing_period_label;
                } elseif ($futureAllocation?->bill?->billing_month) {
                    $advanceCoveredUntil = $futureAllocation->bill->billing_month->format('M Y');
                } elseif ($rp->bill?->billing_month) {
                    $advanceCoveredUntil = $rp->bill->billing_month->format('M Y');
                }
            }

            $balance = (float) $rental->calculateOutstandingBalance();
            $overdueBalance = (float) $rental->calculateOverdueBalance();

            $hasPartialAllocation = $rp->allocations->contains(fn ($alloc) => $alloc->allocation_status === 'partial');
            $isBillPartial = $rp->bill && $rp->bill->status === 'partial';
            $isPartialAmount = $targetBill && $rowAmount < $rowTotalAmount && $rowBillBalance > 0;

            if ($isVoided) {
                $paymentStatus = 'voided';
            } elseif ($hasPartialAllocation || $isBillPartial || $isPartialAmount) {
                $paymentStatus = 'partial';
            } elseif ($isAdvance) {
                $paymentStatus = 'advance';
            } elseif ($balance <= 0) {
                $paymentStatus = 'completed';
            } else {
                $paymentStatus = 'completed';
            }

            $effectiveTransactionType = $rp->payment_type;
            if ($isAdvance && $effectiveTransactionType === 'monthly_rental') {
                $effectiveTransactionType = 'advance_payment';
            }

            $description = $isAdvance && $advanceCoveredUntil
                ? "Monthly rental (Paid in advance until {$advanceCoveredUntil})"
                : $this->describePaymentType($effectiveTransactionType);

            $isSecurityDepositType = $rp->payment_type === 'security_deposit';
            $effectiveBalance = $isSecurityDepositType
                ? 0.0
                : ($paymentStatus === 'partial' ? $rowBillBalance : ($balance <= 0 ? 0.0 : $balance));

            $paymentRows[] = [
                // Use payment_id as the unique row key (prefixed to avoid collision with rental-based rows)
                'id' => $rental->rental_id,
                'paymentRowId' => 'pay-'.$rp->payment_id,
                'referenceNumber' => 'RNT-'.str_pad($rental->rental_id, 6, '0', STR_PAD_LEFT),
                'vendorId' => (string) $vendor->vendor_id,
                'vendorName' => $vendor->first_name.' '.$vendor->last_name,
                'vendorEmail' => $vendor->email ?? 'no-email@example.com',
                'vendorContact' => $vendor->contact_number ?? '-',
                'vendorAccountStatus' => $vendor->account_status ?? 'active',
                'vendorApprovalStatus' => $vendor->approval_status ?? 'approved',
                'paymentType' => 'rental',
                'paymentTransactionType' => $effectiveTransactionType,
                'paymentId' => $rp->payment_id,
                'orNumber' => $rp->or_number,
                'trackingNumber' => $rp->payment_tracking_number,
                'isPendingSecurityDeposit' => false,
                'intendedStartDate' => $rental->intended_start_date?->toDateString() ?? null,
                'securityDepositDueAt' => null,
                'daysRemaining' => null,
                'amount' => $rowAmount,
                'paymentAmount' => $rowAmount,
                'totalAmount' => $rowTotalAmount,
                'amountPaid' => $rowAmount,
                'balance' => $effectiveBalance,
                'overdueBalance' => $overdueBalance,
                'currentMonthBalance' => 0,
                'unpaidBills' => [],
                'isAdvance' => $isAdvance,
                'advanceCoveredUntil' => $advanceCoveredUntil,
                'advanceMonthsCount' => $isAdvance ? 1 : 0,
                'paidMonthName' => $advanceCoveredUntil,
                'paymentMethod' => $rp->payment_method ?? 'cash',
                'status' => $paymentStatus,
                'paymentDate' => $rp->payment_date?->toDateString() ?? null,
                'description' => $description,
                'stallNumber' => $rental->stall?->stall_number ?? '-',
                'stallRentalRate' => (float) ($rental->stall?->rental_rate ?? 0),
                'stallStatus' => $rental->stall?->status ?? 'available',
                'establishment' => $rental->stall?->establishment?->name
                    ?? $this->formatEstablishment($rental->stall?->establishment ?? null),
                'sectionName' => $rental->stall?->section?->section_name ?? null,
                'sectionDescription' => $rental->stall?->section?->description ?? null,
                'locationLabel' => implode(' – ', array_filter([
                    $rental->stall?->establishment?->name
                        ?? $this->formatEstablishment($rental->stall?->establishment ?? null),
                    $rental->stall?->section?->section_name,
                ])),
                'rentalStatus' => $rental->rental_status ?? 'active',
                'rentalNotes' => $rental->notes ?? null,
                'startDate' => $rental->start_date?->toDateString() ?? null,
                'endDate' => $rental->end_date?->toDateString() ?? null,
                'recordedBy' => $rp->recordedBy ? [
                    'id' => $rp->recordedBy->user_id,
                    'username' => $rp->recordedBy->username,
                    'role' => $rp->recordedBy->role,
                ] : null,
                // Void info
                'isVoided' => $isVoided,
                'voidedAt' => $rp->voided_at?->toISOString() ?? null,
                'voidReason' => $rp->void_reason ?? null,
                'voidedBy' => $rp->voidedBy ? [
                    'id' => $rp->voidedBy->user_id,
                    'username' => $rp->voidedBy->username,
                    'role' => $rp->voidedBy->role,
                ] : null,
                'createdAt' => $rp->created_at?->toISOString() ?? now()->toISOString(),
                'updatedAt' => $rp->updated_at?->toISOString() ?? now()->toISOString(),
            ];
        }

        // Sort: newest payment date first, fallback to createdAt and ID desc
        usort($paymentRows, function ($a, $b) {
            $cmpDate = strcmp($b['paymentDate'] ?? '', $a['paymentDate'] ?? '');
            if ($cmpDate !== 0) {
                return $cmpDate;
            }
            $cmpCreated = strcmp($b['createdAt'] ?? '', $a['createdAt'] ?? '');
            if ($cmpCreated !== 0) {
                return $cmpCreated;
            }

            return ($b['paymentId'] ?? $b['id'] ?? 0) <=> ($a['paymentId'] ?? $a['id'] ?? 0);
        });

        $totalCompletedAmount = array_sum(
            array_map(
                fn ($row) => (! $row['isVoided'] && in_array($row['status'], ['completed', 'advance', 'partial'], true)) ? (float) ($row['paymentAmount'] ?? $row['amount']) : 0,
                $paymentRows
            )
        );

        return Inertia::render('Revenue-clerk-collector/payment-transaction/Index', [
            'payments' => $paymentRows,
            'totalCompleted' => $totalCompletedAmount,
        ]);
    }

    private function describePaymentType(string $type): string
    {
        return match ($type) {
            'security_deposit' => 'Security deposit (1-month)',
            'advance_payment' => 'Advance rental payment',
            'rental' => 'Monthly rental payment',
            default => ucwords(str_replace('_', ' ', $type)),
        };
    }
}
