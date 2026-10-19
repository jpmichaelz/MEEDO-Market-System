<?php

namespace App\Http\Controllers\Vendor;

use App\Enums\RentalPaymentStatus;
use App\Http\Controllers\Controller;
use App\Models\RentalBill;
use App\Models\RentalPayment;
use App\Models\StallRental;
use App\Services\PaymentLedgerService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class BillingController extends Controller
{
    /**
     * Vendor billing dashboard: summary of balance, overdue bills, recent payments.
     */
    public function dashboard(PaymentLedgerService $ledgerService)
    {
        $user = Auth::user();
        $vendor = $user->vendor?->load(['stallRentals.stall.section', 'stallRentals.stall.establishment']);

        $activeRentalConstraint = function ($query): void {
            $query->where('rental_status', 'active')
                ->whereDate('end_date', '>=', now()->toDateString());
        };

        $activeRentals = $vendor
            ? $vendor->stallRentals()
                ->where($activeRentalConstraint)
                ->with(['stall.establishment', 'stall.section'])
                ->get()
            : collect();

        $stallRentals = $vendor
            ? StallRental::query()
                ->where('vendor_id', $vendor->vendor_id)
                ->where($activeRentalConstraint)
                ->with([
                    'stall.section',
                    'stall.establishment',
                    'rentalBills' => function ($billQuery) {
                        $billQuery->orderBy('billing_month', 'asc');
                    },
                    'rentalPayments' => function ($paymentQuery) {
                        $paymentQuery->with(['recordedBy', 'allocations'])
                            ->orderByDesc('payment_date')
                            ->orderByDesc('created_at');
                    },
                ])
                ->orderByDesc('start_date')
                ->get()
            : collect();

        $activeStalls = $stallRentals->map(fn (StallRental $rental) => $ledgerService->formatActiveStall($rental));
        $activeRental = $activeRentals->first();

        $totalPaid = 0;
        $recentPayments = collect();
        $totalBalance = 0;
        $totalOverdueBills = 0;

        if ($vendor) {
            $totalPaid = (float) RentalPayment::where('status', '!=', RentalPaymentStatus::VOIDED)
                ->whereHas('rental', function ($q) use ($vendor) {
                    $q->where('vendor_id', $vendor->vendor_id);
                })->sum('amount');

            $recentPayments = RentalPayment::where('status', '!=', RentalPaymentStatus::VOIDED)
                ->whereHas('rental', function ($q) use ($vendor) {
                    $q->where('vendor_id', $vendor->vendor_id);
                })
                ->orderByDesc('payment_date')
                ->take(5)
                ->get();

            foreach ($activeRentals as $rental) {
                $totalBalance += (float) $rental->calculateOutstandingBalance();
                $totalOverdueBills += $rental->getOverdueBills()->count();
            }
        }

        $summary = [
            'current_balance' => $totalBalance,
            'overdue_bills_count' => $totalOverdueBills,
            'total_paid' => $totalPaid,
        ];

        $recentBills = $vendor
            ? RentalBill::whereHas('rental', function ($q) use ($vendor) {
                $q->where('vendor_id', $vendor->vendor_id);
            })
                ->with(['rental.stall.section'])
                ->latest('due_date')
                ->take(5)
                ->get()
            : collect();

        return Inertia::render('Vendor/Billing/Dashboard', [
            'summary' => $summary,
            'recent_bills' => $recentBills,
            'recent_payments' => $recentPayments,
            'active_rental' => $activeRental,
            'active_rentals' => $activeRentals,
            'active_stalls' => $activeStalls,
        ]);
    }

    /**
     * List all bills for the vendor.
     */
    public function bills(Request $request)
    {
        $user = Auth::user();
        $vendor = $user->vendor;

        $query = RentalBill::whereHas('rental', function ($q) use ($vendor) {
            $q->where('vendor_id', $vendor->vendor_id);
        })->with(['rental.stall.section', 'rentalPayments']);

        if ($request->has('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        $bills = $query->orderBy('due_date', 'desc')->paginate(15);

        return Inertia::render('Vendor/Billing/Bills', [
            'bills' => $bills,
            'filters' => $request->only(['status']),
        ]);
    }

    /**
     * Show a single bill's details.
     */
    public function showBill($billId)
    {
        $user = Auth::user();
        $vendor = $user->vendor;

        $bill = RentalBill::whereHas('rental', function ($q) use ($vendor) {
            $q->where('vendor_id', $vendor->vendor_id);
        })->with([
            'rental.stall.section',
            'rentalPayments.recordedBy',
        ])->findOrFail($billId);

        return Inertia::render('Vendor/Billing/ShowBill', [
            'bill' => $bill,
        ]);
    }

    /**
     * Complete payment history for the vendor.
     */
    public function paymentHistory(PaymentLedgerService $ledgerService)
    {
        $user = Auth::user();
        $vendor = $user->vendor;

        $activeRentalConstraint = function ($query): void {
            $query->where('rental_status', 'active')
                ->whereDate('end_date', '>=', now()->toDateString());
        };

        $stallRentals = $vendor
            ? StallRental::query()
                ->where('vendor_id', $vendor->vendor_id)
                ->where($activeRentalConstraint)
                ->with([
                    'stall.section',
                    'stall.establishment',
                    'rentalBills' => function ($billQuery) {
                        $billQuery->orderBy('billing_month', 'asc');
                    },
                    'rentalPayments' => function ($paymentQuery) {
                        $paymentQuery->with(['recordedBy', 'allocations'])
                            ->orderByDesc('payment_date')
                            ->orderByDesc('created_at');
                    },
                ])
                ->orderByDesc('start_date')
                ->get()
            : collect();

        $payments = $vendor
            ? RentalPayment::whereHas('rental', function ($q) use ($vendor) {
                $q->where('vendor_id', $vendor->vendor_id);
            })
                ->with(['rental.stall.section', 'recordedBy'])
                ->orderByDesc('payment_date')
                ->get()
            : collect();

        return Inertia::render('Vendor/PaymentHistory/PaymentHistory', [
            'active_stalls' => $stallRentals->map(fn (StallRental $rental) => $ledgerService->formatActiveStall($rental)),
            'payments' => $payments,
        ]);
    }
}
