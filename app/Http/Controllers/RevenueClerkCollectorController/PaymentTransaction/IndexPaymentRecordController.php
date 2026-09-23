<?php

namespace App\Http\Controllers\RevenueClerkCollectorController\PaymentTransaction;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Controllers\RevenueClerkCollectorController\PaymentTransaction\Concerns\FormatsPaymentRecords;
use App\Models\RentalPayment;
use App\Models\User;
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

            $isAdvance = ! $isVoided && (
                $rp->payment_type === 'advance_payment' ||
                $futureAllocation !== null ||
                $isBillInFuture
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

            if ($isVoided) {
                $paymentStatus = 'voided';
            } elseif ($isAdvance) {
                $paymentStatus = 'advance';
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
                'amount' => (float) $rp->amount,
                'amountPaid' => (float) $rp->amount,
                'balance' => 0,
                'overdueBalance' => 0,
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

        // ----------------------------------------------------------------
        // Part B – One row per StallRental that is still "pending deposit"
        //          (these don't have a RentalPayment yet)
        // ----------------------------------------------------------------
        $users = User::where('role', UserRole::VENDOR)
            ->whereHas('vendor.stallRentals', function ($q) {
                $q->where('rental_status', 'pending');
            })
            ->with([
                'vendor.stallRentals' => function ($query) {
                    $query->where('rental_status', 'pending')
                        ->with([
                            'stall.section',
                            'stall.establishment',
                            'rentalBills',
                        ]);
                },
            ])->get();

        foreach ($users as $user) {
            if (! $user->vendor) {
                continue;
            }

            foreach ($user->vendor->stallRentals as $rental) {
                $monthlyAmount = (float) ($rental->stall?->rental_rate ?? $rental->monthly_rent ?? 0);

                $paymentRows[] = [
                    'id' => $rental->rental_id,
                    'paymentRowId' => 'dep-'.$rental->rental_id,
                    'referenceNumber' => 'RNT-'.str_pad($rental->rental_id, 6, '0', STR_PAD_LEFT),
                    'vendorId' => (string) $user->vendor->vendor_id,
                    'vendorName' => $user->vendor->first_name.' '.$user->vendor->last_name,
                    'vendorEmail' => $user->vendor->email ?? 'no-email@example.com',
                    'vendorContact' => $user->vendor->contact_number ?? '-',
                    'vendorAccountStatus' => $user->vendor->account_status ?? 'active',
                    'vendorApprovalStatus' => $user->vendor->approval_status ?? 'approved',
                    'paymentType' => 'rental',
                    'paymentTransactionType' => 'security_deposit',
                    'paymentId' => null,
                    'orNumber' => null,
                    'trackingNumber' => null,
                    'isPendingSecurityDeposit' => true,
                    'intendedStartDate' => $rental->intended_start_date?->toDateString() ?? null,
                    'securityDepositDueAt' => $rental->security_deposit_due_at?->toISOString() ?? null,
                    'daysRemaining' => $rental->daysUntilDepositExpiry(),
                    'amount' => $monthlyAmount,
                    'amountPaid' => 0,
                    'balance' => $monthlyAmount,
                    'overdueBalance' => 0,
                    'currentMonthBalance' => $monthlyAmount,
                    'unpaidBills' => [],
                    'isAdvance' => false,
                    'advanceCoveredUntil' => null,
                    'advanceMonthsCount' => 0,
                    'paidMonthName' => null,
                    'paymentMethod' => 'cash',
                    'status' => 'pending',
                    'paymentDate' => null,
                    'description' => 'Security deposit payment (1-month rental)',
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
                    'rentalStatus' => $rental->rental_status ?? 'pending',
                    'rentalNotes' => $rental->notes ?? null,
                    'startDate' => $rental->start_date?->toDateString() ?? null,
                    'endDate' => $rental->end_date?->toDateString() ?? null,
                    'recordedBy' => null,
                    'isVoided' => false,
                    'voidedAt' => null,
                    'voidReason' => null,
                    'voidedBy' => null,
                    'createdAt' => $rental->created_at?->toISOString() ?? now()->toISOString(),
                    'updatedAt' => $rental->updated_at?->toISOString() ?? now()->toISOString(),
                ];
            }
        }

        // Sort: pending deposits first, then by payment date desc
        usort($paymentRows, function ($a, $b) {
            if ($a['isPendingSecurityDeposit'] !== $b['isPendingSecurityDeposit']) {
                return $a['isPendingSecurityDeposit'] ? -1 : 1;
            }

            return strcmp($b['paymentDate'] ?? '', $a['paymentDate'] ?? '');
        });

        $totalCompletedAmount = array_sum(
            array_map(
                fn ($row) => (! $row['isVoided'] && $row['status'] === 'completed') ? $row['amountPaid'] : 0,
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
