<?php

namespace App\Http\Controllers\RevenueClerkCollectorController\PaymentTransaction;

use App\Actions\RecordRentalPayment;
use App\Actions\RecordSecurityDeposit;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\RevenueClerkCollectorRequest\RecordRentalPaymentRequest;
use App\Http\Requests\RevenueClerkCollectorRequest\RecordSecurityDepositRequest;
use App\Models\RentalBill;
use App\Models\StallRental;
use App\Models\User;
use App\Models\Vendor;
use Illuminate\Support\Facades\Auth;

class PaymentRecordController extends Controller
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

    public function index()
    {
        // Get vendor rental records for consistent totals
        $users = User::where('role', UserRole::VENDOR)
            ->whereHas('vendor.stallRentals', function ($q) {
                $q->whereIn('rental_status', ['active', 'pending']);
            })
            ->with([
                'vendor.stallRentals' => function ($query) {
                    $query->whereIn('rental_status', ['active', 'pending'])
                        ->with([
                            'stall.section',
                            'rentalBills',
                            'rentalPayments' => function ($pq) {
                                $pq->with('recordedBy');
                            },
                        ]);
                },
            ])->get();

        $report = [];
        $totalCompletedAmount = 0; // Track actual payments received

        foreach ($users as $user) {
            if (! $user->vendor) {
                continue;
            }

            foreach ($user->vendor->stallRentals as $rental) {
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

                    if ($paymentStatus === 'completed') {
                        $totalCompletedAmount += $monthlyAmount;
                    }

                    // Latest payment info
                    $latestPayment = $rental->rentalPayments->sortByDesc('payment_date')->first();
                    $paymentMethod = $latestPayment->payment_method ?? 'cash';
                    $paymentDate = $latestPayment?->payment_date?->toDateString() ?? null;
                    $description = 'Monthly rental payment';
                }

                $report[] = [
                    'id' => $rental->rental_id,
                    'referenceNumber' => 'RNT-'.str_pad($rental->rental_id, 6, '0', STR_PAD_LEFT),
                    'vendorId' => (string) $user->vendor->vendor_id,
                    'vendorName' => $user->vendor->first_name.' '.$user->vendor->last_name,
                    'vendorEmail' => $user->vendor->email ?? 'no-email@example.com',
                    'vendorContact' => $user->vendor->contact_number ?? '-',
                    'vendorAccountStatus' => $user->vendor->account_status ?? 'active',
                    'vendorApprovalStatus' => $user->vendor->approval_status ?? 'approved',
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
                    'establishment' => $this->formatEstablishment($rental->stall->establishment),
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
                ];
            }
        }

        return inertia('Revenue-clerk-collector/payment-transaction/Index', [
            'payments' => $report,
            'totalCompleted' => $totalCompletedAmount,
        ]);
    }

    /**
     * Record a payment for a vendor's rental.
     */
    public function recordPayment(RecordRentalPaymentRequest $request, $vendorId, RecordRentalPayment $recordPaymentAction)
    {
        $vendor = Vendor::findOrFail($vendorId);
        $stallRental = $vendor->stallRentals()->findOrFail($request->rental_id);

        $recordPaymentAction->execute(
            $stallRental,
            $request->amount,
            Auth::user(),
            $request->bill_id ? RentalBill::findOrFail($request->bill_id) : null,
            $request->notes,
            $request->payment_tracking_number,
            $request->payment_method,
            $request->payment_date
        );

        return back()->with('success', 'Payment recorded successfully!');
    }

    /**
     * Record a security deposit payment for a pending rental.
     */
    public function recordSecurityDeposit(RecordSecurityDepositRequest $request, $vendorId, RecordSecurityDeposit $action)
    {
        $vendor = Vendor::findOrFail($vendorId);
        $stallRental = $vendor->stallRentals()->findOrFail($request->rental_id);

        $action->execute(
            $stallRental,
            Auth::user(),
            $request->occupancy_start_date,
            $request->payment_date,
            $request->notes,
            $request->payment_method
        );

        return back()->with('success', 'Security deposit recorded successfully! Stall is now occupied.');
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
}
