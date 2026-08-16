<?php

namespace App\Http\Controllers\RevenueClerkCollectorController\PaymentTransaction\Concerns;

use App\Models\RentalBill;
use App\Models\StallRental;
use App\Models\Vendor;

trait FormatsPaymentRecords
{
    private function formatEstablishment(?string $establishment): string
    {
        return match ($establishment) {
            'public_market' => 'Public Market',
            'public_gymnasium' => 'Public Gymnasium',
            'lambago_cafe' => 'Lambago Cafe',
            'bus_terminal' => 'Bus Terminal',
            default => 'Main Market',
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

        if ($isPendingDeposit) {
            $monthlyAmount = (float) ($rental->stall?->rental_rate ?? $rental->monthly_rent ?? 0);
            $balance = $monthlyAmount;
            $paymentStatus = 'pending';
            $latestPayment = null;
            $paymentMethod = 'cash';
            $paymentDate = null;
            $description = 'Security deposit payment (1-month rental)';
        } else {
            $currentMonthBill = $rental->rentalBills
                ->first(fn ($bill) => $bill->billing_month?->isSameMonth(now()));

            $monthlyAmount = (float) ($currentMonthBill?->amount_due ?? $rental->monthly_rent ?? 0);
            $balance = $currentMonthBill
                ? ($currentMonthBill->status === 'paid'
                    ? 0
                    : (float) $currentMonthBill->calculateRemainingBalance())
                : (float) ($rental->current_balance ?? $rental->monthly_rent ?? 0);

            $paymentStatus = $this->resolvePaymentStatus($rental, $currentMonthBill);

            $latestPayment = $rental->rentalPayments->sortByDesc('payment_date')->first();
            $paymentMethod = $latestPayment->payment_method ?? 'cash';
            $paymentDate = $latestPayment?->payment_date?->toDateString() ?? null;
            $description = 'Monthly rental payment';
        }

        return [
            'item' => [
                'id' => $rental->rental_id,
                'referenceNumber' => 'RNT-'.str_pad($rental->rental_id, 6, '0', STR_PAD_LEFT),
                'vendorId' => (string) $vendor->vendor_id,
                'vendorName' => $vendor->first_name.' '.$vendor->last_name,
                'vendorEmail' => $vendor->email ?? 'no-email@example.com',
                'vendorContact' => $vendor->contact_number ?? '-',
                'vendorAccountStatus' => $vendor->account_status ?? 'active',
                'vendorApprovalStatus' => $vendor->approval_status ?? 'approved',
                'paymentType' => 'rental',
                'isPendingSecurityDeposit' => $isPendingDeposit,
                'intendedStartDate' => $rental->intended_start_date?->toDateString() ?? null,
                'securityDepositDueAt' => $rental->security_deposit_due_at?->toISOString() ?? null,
                'daysRemaining' => $rental->daysUntilDepositExpiry(),
                'amount' => $monthlyAmount,
                'balance' => (float) $balance,
                'paymentMethod' => $paymentMethod,
                'status' => $paymentStatus,
                'paymentDate' => $paymentDate,
                'description' => $description,
                'stallNumber' => $rental->stall->stall_number ?? '-',
                'stallRentalRate' => (float) ($rental->stall->rental_rate ?? 0),
                'stallStatus' => $rental->stall->status ?? 'available',
                'establishment' => $this->formatEstablishment($rental->stall->establishment ?? null),
                'sectionName' => $rental->stall->section->section_name ?? 'General',
                'sectionDescription' => $rental->stall->section->description ?? null,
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
