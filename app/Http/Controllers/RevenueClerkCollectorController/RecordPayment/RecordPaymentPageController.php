<?php

namespace App\Http\Controllers\RevenueClerkCollectorController\RecordPayment;

use App\Http\Controllers\Controller;
use App\Http\Controllers\RevenueClerkCollectorController\PaymentTransaction\Concerns\FormatsPaymentRecords;
use App\Models\Vendor;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RecordPaymentPageController extends Controller
{
    use FormatsPaymentRecords;

    /**
     * Render the senior-friendly Record Payments page.
     */
    public function index(): Response
    {
        $pendingDeposits = $this->getPendingSecurityDepositRows();

        return Inertia::render('Revenue-clerk-collector/record-payments/Index', [
            'pendingDeposits' => $pendingDeposits,
            'pendingDepositsCount' => count($pendingDeposits),
            'vendors' => $this->activeVendors(),
        ]);
    }

    /**
     * QR scanner page; vendors feed the manual lookup dropdown.
     */
    public function scanQr(): Response
    {
        return Inertia::render('Revenue-clerk-collector/payment-transaction/QRCodeScanner', [
            'vendors' => $this->activeVendors(),
        ]);
    }

    /**
     * All vendors with active/pending stall rentals.
     */
    private function activeVendors()
    {
        return Vendor::query()
            ->whereHas('stallRentals', function ($rq) {
                $rq->whereIn('rental_status', ['active', 'pending']);
            })
            ->with([
                'user:user_id,username',
                'stallRentals' => function ($rq) {
                    $rq->whereIn('rental_status', ['active', 'pending'])
                        ->with([
                            'stall:stall_id,stall_number,section_id,establishment_id,rental_rate',
                            'stall.section:section_id,section_name',
                            'stall.establishment:id,name',
                            'rentalBills:bill_id,rental_id,status,due_date,billing_month,amount_due,amount_paid',
                        ]);
                },
            ])
            ->orderBy('first_name')
            ->orderBy('last_name')
            ->get()
            ->map(function (Vendor $vendor) {
                $fullName = trim("{$vendor->first_name} {$vendor->last_name}") ?: ($vendor->user?->username ?? 'Vendor');

                $stalls = $vendor->stallRentals->map(function ($rental) {
                    $stall = $rental->stall;
                    $establishmentName = $stall?->establishment?->name
                        ? $this->formatEstablishment($stall->establishment->name)
                        : 'Public Market';

                    $currentBalance = $rental->rentalBills->isNotEmpty()
                        ? (float) $rental->calculateOutstandingBalance()
                        : (float) ($rental->current_balance ?? ($rental->rental_status === 'pending' ? ($stall?->rental_rate ?? $rental->monthly_rent ?? 0) : 0));

                    $isOverdue = $currentBalance > 0 && ($rental->payment_status === 'overdue' || $rental->rentalBills->contains(function ($bill) {
                        return $bill->status === 'overdue' || ($bill->due_date && $bill->due_date->endOfDay()->isPast() && in_array($bill->status, ['pending', 'partial']));
                    }));

                    $overdueBills = $rental->rentalBills->filter(function ($bill) {
                        return $bill->status === 'overdue' || (
                            $bill->due_date &&
                            $bill->due_date->endOfDay()->isPast() &&
                            in_array($bill->status, ['pending', 'partial'])
                        );
                    });

                    // Count unpaid overdue bills so it matches the payment modal.
                    $overdueMonths = $overdueBills->count();

                    if ($isOverdue && $overdueMonths === 0) {
                        $monthlyRent = (float) ($stall?->rental_rate ?? $rental->monthly_rent ?? 0);
                        $overdueMonths = $monthlyRent > 0 ? max(1, (int) ceil($currentBalance / $monthlyRent)) : 1;
                    }

                    $oldestBill = $rental->rentalBills
                        ->whereIn('status', ['pending', 'overdue', 'partial'])
                        ->sortBy([['billing_month', 'asc'], ['due_date', 'asc']])
                        ->first();

                    $billingTiming = 'current';
                    if ($oldestBill?->billing_month) {
                        if ($oldestBill->billing_month->isPast() && ! $oldestBill->billing_month->isCurrentMonth()) {
                            $billingTiming = 'past';
                        } elseif ($oldestBill->billing_month->isFuture() && ! $oldestBill->billing_month->isCurrentMonth()) {
                            $billingTiming = 'future';
                        }
                    }

                    $dueMonthLabel = $oldestBill?->billing_month
                        ? $oldestBill->billing_month->format('F')
                        : null;

                    $dueDateStr = $oldestBill?->due_date?->toDateString();
                    $isDueTodayOrPrior = $currentBalance > 0 && (
                        $isOverdue ||
                        ($oldestBill?->due_date && $oldestBill->due_date->startOfDay()->lte(now()->startOfDay()))
                    );

                    return [
                        'rental_id' => $rental->rental_id,
                        'rental_status' => $rental->rental_status,
                        'payment_status' => $rental->payment_status,
                        'is_overdue' => $isOverdue,
                        'overdue_months' => $isOverdue ? max(1, $overdueMonths) : 0,
                        'is_due_today' => $isDueTodayOrPrior,
                        'due_date' => $dueDateStr,
                        'stall_number' => $stall?->stall_number ?? '-',
                        'section_name' => $stall?->section?->section_name ?? 'General',
                        'establishment' => $establishmentName,
                        'monthly_rent' => (float) ($stall?->rental_rate ?? $rental->monthly_rent ?? 0),
                        'current_balance' => $currentBalance,
                        'due_month_label' => $dueMonthLabel,
                        'billing_timing' => $billingTiming,
                    ];
                });

                return [
                    'vendor_id' => $vendor->vendor_id,
                    'user_id' => $vendor->user_id,
                    'vendor_name' => $fullName,
                    'contact_number' => $vendor->contact_number ?? '-',
                    'account_status' => $vendor->account_status,
                    'stalls' => $stalls,
                ];
            });
    }

    /**
     * Search active vendors by name, stall number, or contact for payment collection.
     * Limit 10 records, only returns vendors with active/pending tenancies.
     */
    public function search(Request $request): JsonResponse
    {
        $query = trim((string) $request->input('q', ''));

        if (mb_strlen($query) < 1) {
            return response()->json([
                'vendors' => [],
            ]);
        }

        $vendors = Vendor::query()
            ->where(function ($q) use ($query) {
                $q->where('first_name', 'like', "%{$query}%")
                    ->orWhere('last_name', 'like', "%{$query}%")
                    ->orWhere('contact_number', 'like', "%{$query}%")
                    ->orWhereHas('user', function ($uq) use ($query) {
                        $uq->where('username', 'like', "%{$query}%");
                    })
                    ->orWhereHas('stallRentals', function ($rq) use ($query) {
                        $rq->whereHas('stall', function ($sq) use ($query) {
                            $sq->where('stall_number', 'like', "%{$query}%")
                                ->orWhereHas('establishment', fn ($eq) => $eq->where('name', 'like', "%{$query}%"))
                                ->orWhereHas('section', fn ($seq) => $seq->where('section_name', 'like', "%{$query}%"));
                        });
                    });
            })
            ->whereHas('stallRentals', function ($rq) {
                $rq->whereIn('rental_status', ['active', 'pending']);
            })
            ->with([
                'user:user_id,username',
                'stallRentals' => function ($rq) {
                    $rq->whereIn('rental_status', ['active', 'pending'])
                        ->with([
                            'stall:stall_id,stall_number,section_id,establishment_id,rental_rate',
                            'stall.section:section_id,section_name',
                            'stall.establishment:id,name',
                            'rentalBills:bill_id,rental_id,status,due_date,billing_month,amount_due,amount_paid',
                        ]);
                },
            ])
            ->limit(10)
            ->get();

        $results = $vendors->map(function (Vendor $vendor) {
            $fullName = trim("{$vendor->first_name} {$vendor->last_name}") ?: ($vendor->user?->username ?? 'Vendor');

            $stalls = $vendor->stallRentals->map(function ($rental) {
                $stall = $rental->stall;
                $establishmentName = $stall?->establishment?->name
                    ? $this->formatEstablishment($stall->establishment->name)
                    : 'Public Market';

                $currentBalance = $rental->rentalBills->isNotEmpty()
                    ? (float) $rental->calculateOutstandingBalance()
                    : (float) ($rental->current_balance ?? ($rental->rental_status === 'pending' ? ($stall?->rental_rate ?? $rental->monthly_rent ?? 0) : 0));

                $isOverdue = $currentBalance > 0 && ($rental->payment_status === 'overdue' || $rental->rentalBills->contains(function ($bill) {
                    return $bill->status === 'overdue' || ($bill->due_date && $bill->due_date->endOfDay()->isPast() && in_array($bill->status, ['pending', 'partial']));
                }));

                $oldestBill = $rental->rentalBills
                    ->whereIn('status', ['pending', 'overdue', 'partial'])
                    ->sortBy([['billing_month', 'asc'], ['due_date', 'asc']])
                    ->first();

                $billingTiming = 'current';
                if ($oldestBill?->billing_month) {
                    if ($oldestBill->billing_month->isPast() && ! $oldestBill->billing_month->isCurrentMonth()) {
                        $billingTiming = 'past';
                    } elseif ($oldestBill->billing_month->isFuture() && ! $oldestBill->billing_month->isCurrentMonth()) {
                        $billingTiming = 'future';
                    }
                }

                $dueMonthLabel = $oldestBill?->billing_month
                    ? $oldestBill->billing_month->format('F')
                    : null;

                $dueDateStr = $oldestBill?->due_date?->toDateString();
                $isDueTodayOrPrior = $currentBalance > 0 && (
                    $isOverdue ||
                    ($oldestBill?->due_date && $oldestBill->due_date->startOfDay()->lte(now()->startOfDay()))
                );

                return [
                    'rental_id' => $rental->rental_id,
                    'rental_status' => $rental->rental_status,
                    'payment_status' => $rental->payment_status,
                    'is_overdue' => $isOverdue,
                    'is_due_today' => $isDueTodayOrPrior,
                    'due_date' => $dueDateStr,
                    'stall_number' => $stall?->stall_number ?? '-',
                    'section_name' => $stall?->section?->section_name ?? 'General',
                    'establishment' => $establishmentName,
                    'monthly_rent' => (float) ($stall?->rental_rate ?? $rental->monthly_rent ?? 0),
                    'current_balance' => $currentBalance,
                    'due_month_label' => $dueMonthLabel,
                    'billing_timing' => $billingTiming,
                ];
            });

            return [
                'vendor_id' => $vendor->vendor_id,
                'user_id' => $vendor->user_id,
                'vendor_name' => $fullName,
                'contact_number' => $vendor->contact_number ?? '-',
                'account_status' => $vendor->account_status,
                'stalls' => $stalls,
            ];
        });

        return response()->json([
            'vendors' => $results,
        ]);
    }
}
