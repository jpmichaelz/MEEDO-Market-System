<?php

namespace App\Http\Controllers\RevenueClerkCollectorController\PaymentTransaction\Concerns;

use App\Enums\UserRole;
use App\Models\RentalBill;
use App\Models\StallRental;
use App\Models\User;
use App\Models\Vendor;

trait FormatsPaymentRecords
{
    /**
     * Fetch formatted pending security deposit rows (for Record Payments page and Payment Transactions ledger).
     *
     * @return array<int, array<string, mixed>>
     */
    protected function getPendingSecurityDepositRows(): array
    {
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

        $rows = [];

        foreach ($users as $user) {
            if (! $user->vendor) {
                continue;
            }

            foreach ($user->vendor->stallRentals as $rental) {
                $monthlyAmount = (float) ($rental->stall?->rental_rate ?? $rental->monthly_rent ?? 0);

                $rows[] = [
                    'id' => $rental->rental_id,
                    'rentalId' => $rental->rental_id,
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

        return $rows;
    }

    private function formatEstablishment(?string $establishment): string
    {
        return match ($establishment) {
            'public_market' => 'Public Market',
            'public_gymnasium' => 'Public Gymnasium',
            'lambago_cafe', 'lambago_cafe_barangay_6' => 'Lambago Cafe (Brgy 6)',
            'lambago_cafe_barangay_3' => 'Lambago Cafe (Brgy 3)',
            'bus_terminal' => 'Bus Terminal',
            'memory_square' => 'Memory Square',
            default => $establishment ? ucwords(str_replace('_', ' ', $establishment)) : '-',
        };
    }

    private function resolvePaymentStatus(StallRental $rental, ?RentalBill $currentMonthBill): string
    {
        if ($currentMonthBill) {
            return match ($currentMonthBill->status) {
                'paid' => 'completed',
                'partial' => 'partial',
                'overdue' => 'overdue',
                default => 'pending',
            };
        }

        if ($rental->rentalBills->contains('status', 'overdue')) {
            return 'overdue';
        }

        return 'pending';
    }

    private function formatRentalReportItem(StallRental $rental, Vendor $vendor): array
    {
        $isPendingDeposit = $rental->rental_status === 'pending';

        $totalRecordedPayments = 0.0;

        if ($isPendingDeposit) {
            $monthlyAmount = (float) ($rental->stall?->rental_rate ?? $rental->monthly_rent ?? 0);
            $balance = $monthlyAmount;
            $paymentStatus = 'pending';
            $latestPayment = null;
            $paymentMethod = 'cash';
            $paymentDate = null;
            $description = 'Security deposit payment (1-month rental)';
            $isAdvance = false;
            $advanceCoveredUntil = null;
            $advanceMonthsCount = 0;
            $paidMonthName = null;
        } else {
            // Find all paid bills ordered by billing_month desc
            $paidBills = $rental->rentalBills->where('status', 'paid')->sortByDesc('billing_month');
            $latestPaidBill = $paidBills->first();

            // Find current month bill (bills matching current calendar month)
            $currentMonthBill = $rental->rentalBills
                ->first(fn ($bill) => $bill->billing_month && $bill->billing_month->isSameMonth(now()));

            // Find any overdue bills
            $hasOverdue = $rental->rentalBills->contains('status', 'overdue');

            // Find any partial bills
            $partialBill = $rental->rentalBills->firstWhere('status', 'partial');

            // Find future paid bills (advance bills with billing_month > now())
            $futurePaidBills = $paidBills->filter(fn ($bill) => $bill->billing_month && $bill->billing_month->isAfter(now()->endOfMonth()));
            $isAdvance = $futurePaidBills->isNotEmpty();
            $advanceMonthsCount = $futurePaidBills->count();
            $advanceCoveredUntil = $latestPaidBill?->billing_month ? $latestPaidBill->billing_month->format('M Y') : null;

            $monthlyAmount = (float) ($currentMonthBill?->amount_due ?? $rental->stall?->rental_rate ?? $rental->monthly_rent ?? 0);

            // Calculate outstanding balance and overdue balance
            $balance = (float) $rental->calculateOutstandingBalance();
            $overdueBalance = (float) $rental->calculateOverdueBalance();

            // Calculate actual amount paid based on current month bill, or latest active bill
            $targetBillForPaid = $currentMonthBill ?? $rental->rentalBills
                ->whereIn('status', ['pending', 'overdue', 'partial', 'paid'])
                ->sortByDesc('billing_month')
                ->first();

            // If tenancy just started and has a completed security deposit / first payment,
            // check total active payments recorded for this tenancy
            $totalRecordedPayments = (float) $rental->rentalPayments
                ->filter(fn ($p) => ! ($p->status instanceof \BackedEnum ? $p->status->value === 'voided' : $p->status === 'voided'))
                ->sum('amount');

            // Amount paid for the target bill or latest payment
            $latestPayment = $rental->relationLoaded('latestPayment') && $rental->latestPayment
                ? $rental->latestPayment
                : ($rental->relationLoaded('rentalPayments')
                    ? $rental->rentalPayments->sortByDesc('payment_date')->first()
                    : $rental->latestPayment()->with('recordedBy')->first());
            $actualAmountPaid = (float) ($targetBillForPaid?->amount_paid ?? 0);

            // If target bill is not yet due (future month e.g. next month's bill created by deposit),
            // and the tenancy was just activated with security deposit:
            $isDepositCoveredTenancy = $rental->rental_status === 'active' &&
                $rental->rentalBills->count() === 1 &&
                $targetBillForPaid &&
                $targetBillForPaid->status === 'pending' &&
                $targetBillForPaid->billing_month &&
                $targetBillForPaid->billing_month->isAfter(now());

            if ($isDepositCoveredTenancy && $actualAmountPaid == 0 && $latestPayment?->payment_type === 'security_deposit') {
                // The vendor paid their deposit, which covered stall activation; the first bill is for next month!
                $actualAmountPaid = (float) $latestPayment->amount;
                $balance = 0; // Not due yet until next month
            }

            $currentMonthBalance = $currentMonthBill ? (float) $currentMonthBill->calculateRemainingBalance() : 0;

            // Generate itemized unpaid bills list (monthly envelopes)
            $unpaidBills = $rental->getOutstandingBills()->map(function (RentalBill $bill) {
                return [
                    'billId' => $bill->bill_id,
                    'monthLabel' => $bill->billing_month ? $bill->billing_month->format('M Y') : 'Unknown',
                    'dueDate' => $bill->due_date ? $bill->due_date->toDateString() : null,
                    'amountDue' => (float) $bill->amount_due,
                    'amountPaid' => (float) $bill->amount_paid,
                    'remainingBalance' => (float) $bill->calculateRemainingBalance(),
                    'status' => $bill->status,
                ];
            })->values()->all();

            // Resolve Status
            if ($hasOverdue) {
                $paymentStatus = 'overdue';
            } elseif ($partialBill && $balance > 0) {
                $paymentStatus = 'partial';
            } elseif ($balance <= 0) {
                $paymentStatus = $isAdvance ? 'advance' : 'completed';
            } elseif ($isAdvance) {
                $paymentStatus = 'advance';
            } elseif ($isDepositCoveredTenancy) {
                $paymentStatus = 'completed';
            } elseif ($currentMonthBill && $currentMonthBill->status === 'paid') {
                $paymentStatus = 'completed';
            } elseif ($rental->payment_status === 'paid') {
                $paymentStatus = 'completed';
            } elseif ($currentMonthBill) {
                $paymentStatus = match ($currentMonthBill->status) {
                    'paid' => 'completed',
                    'partial' => 'partial',
                    'overdue' => 'overdue',
                    default => 'pending',
                };
            } elseif ($balance > 0) {
                $paymentStatus = $hasOverdue ? 'overdue' : 'pending';
            } else {
                $paymentStatus = match ($rental->payment_status) {
                    'paid' => 'completed',
                    'partial' => 'partial',
                    'overdue' => 'overdue',
                    default => 'pending',
                };
            }

            if (! $latestPayment) {
                $latestPayment = $rental->relationLoaded('latestPayment') && $rental->latestPayment
                    ? $rental->latestPayment
                    : ($rental->relationLoaded('rentalPayments')
                        ? $rental->rentalPayments->sortByDesc('payment_date')->first()
                        : $rental->latestPayment()->with('recordedBy')->first());
            }
            $paymentMethod = $latestPayment->payment_method ?? 'cash';
            $paymentDate = $latestPayment?->payment_date?->toDateString() ?? null;
            $paidMonthName = $latestPaidBill?->billing_month ? $latestPaidBill->billing_month->format('M Y') : null;
            $description = $isAdvance
                ? "Monthly rental (Paid in advance until {$advanceCoveredUntil})"
                : 'Monthly rental payment';
        }

        $totalBilled = (float) $rental->rentalBills->sum('amount_due');
        $totalPaidBills = $rental->rentalBills->isNotEmpty()
            ? (float) $rental->rentalBills->sum('amount_paid')
            : $totalRecordedPayments;
        $effectiveTotal = $isPendingDeposit
            ? $monthlyAmount
            : ($totalBilled > 0 ? $totalBilled : (float) ($totalPaidBills + $balance));

        return [
            'item' => [
                'id' => $rental->rental_id,
                'rentalId' => $rental->rental_id,
                'referenceNumber' => 'RNT-'.str_pad($rental->rental_id, 6, '0', STR_PAD_LEFT),
                'vendorId' => (string) $vendor->vendor_id,
                'vendorName' => $vendor->first_name.' '.$vendor->last_name,
                'vendorEmail' => $vendor->email ?? 'no-email@example.com',
                'vendorContact' => $vendor->contact_number ?? '-',
                'vendorAccountStatus' => $vendor->account_status ?? 'active',
                'vendorApprovalStatus' => $vendor->approval_status ?? 'approved',
                'paymentType' => 'rental',
                'paymentId' => $latestPayment?->payment_id ?? $latestPayment?->id ?? null,
                'orNumber' => $latestPayment?->or_number ?? null,
                'trackingNumber' => $latestPayment?->payment_tracking_number ?? null,
                'isPendingSecurityDeposit' => $isPendingDeposit,
                'intendedStartDate' => $rental->intended_start_date?->toDateString() ?? null,
                'securityDepositDueAt' => $rental->security_deposit_due_at?->toISOString() ?? null,
                'daysRemaining' => $rental->daysUntilDepositExpiry(),
                'amount' => $monthlyAmount,
                'totalAmount' => $effectiveTotal,
                'amountPaid' => $isPendingDeposit ? 0 : $totalPaidBills,
                'paymentAmount' => $latestPayment ? (float) $latestPayment->amount : null,
                'balance' => (float) $balance,
                'overdueBalance' => $isPendingDeposit ? 0 : $overdueBalance,
                'currentMonthBalance' => $isPendingDeposit ? $monthlyAmount : $currentMonthBalance,
                'unpaidBills' => $isPendingDeposit ? [] : $unpaidBills,
                'isAdvance' => $isAdvance,
                'advanceCoveredUntil' => $advanceCoveredUntil,
                'advanceMonthsCount' => $advanceMonthsCount,
                'paidMonthName' => $paidMonthName,
                'paymentMethod' => $paymentMethod,
                'status' => $paymentStatus,
                'paymentDate' => $paymentDate,
                'description' => $description,
                'stallNumber' => $rental->stall?->stall_number ?? '-',
                'stallRentalRate' => (float) ($rental->stall?->rental_rate ?? 0),
                'stallStatus' => $rental->stall?->status ?? 'available',
                'establishment' => $rental->stall?->establishment?->name
                    ?? $this->formatEstablishment($rental->stall?->establishment_id ? null : ($rental->stall?->establishment ?? null)),
                'sectionName' => $rental->stall?->section?->section_name ?? null,
                'sectionDescription' => $rental->stall?->section?->description ?? null,
                'locationLabel' => implode(' – ', array_filter([
                    $rental->stall?->establishment?->name
                        ?? $this->formatEstablishment($rental->stall?->establishment_id ? null : ($rental->stall?->establishment ?? null)),
                    $rental->stall?->section?->section_name,
                ])),
                'rentalStatus' => $rental->rental_status ?? 'active',
                'rentalNotes' => $rental->notes ?? null,
                'startDate' => $rental->start_date?->toDateString() ?? null,
                'endDate' => $rental->end_date?->toDateString() ?? null,
                'recordedBy' => $latestPayment && $latestPayment->recordedBy ? [
                    'id' => $latestPayment->recordedBy->user_id,
                    'username' => $latestPayment->recordedBy->username,
                    'role' => $latestPayment->recordedBy->role,
                ] : null,
                'createdAt' => $rental->created_at?->toISOString() ?? now()->toISOString(),
                'updatedAt' => $rental->updated_at?->toISOString() ?? now()->toISOString(),
            ],
            'paymentStatus' => $paymentStatus,
            'monthlyAmount' => $monthlyAmount,
            'isPendingDeposit' => $isPendingDeposit,
        ];
    }
}
