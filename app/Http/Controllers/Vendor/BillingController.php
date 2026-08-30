<?php

namespace App\Http\Controllers\Vendor;

use App\Enums\RentalPaymentStatus;
use App\Http\Controllers\Controller;
use App\Models\RentalBill;
use App\Models\RentalPayment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class BillingController extends Controller
{
    /**
     * Vendor billing dashboard: summary of balance, overdue bills, recent payments.
     */
    public function dashboard()
    {
        $user = Auth::user();
        $vendor = $user->vendor?->load('activeRental.stall');
        $activeRental = $vendor?->activeRental;

        $totalPaid = 0;
        $recentPayments = collect();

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
        }

        $summary = [
            'current_balance' => $activeRental ? (float) $activeRental->current_balance : 0,
            'overdue_bills_count' => $activeRental ? $activeRental->getOverdueBills()->count() : 0,
            'total_paid' => $totalPaid,
        ];

        $recentBills = $activeRental
            ? $activeRental->rentalBills()->latest()->take(5)->get()
            : collect();

        return Inertia::render('Vendor/Billing/Dashboard', [
            'summary' => $summary,
            'recent_bills' => $recentBills,
            'recent_payments' => $recentPayments,
            'active_rental' => $activeRental,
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
    public function paymentHistory()
    {
        $user = Auth::user();
        $vendor = $user->vendor;

        $payments = $vendor
            ? RentalPayment::whereHas('rental', function ($q) use ($vendor) {
                $q->where('vendor_id', $vendor->vendor_id);
            })
                ->with(['rental.stall.section', 'recordedBy'])
                ->orderByDesc('payment_date')
                ->get()
            : collect();

        return Inertia::render('Vendor/PaymentHistory/PaymentHistory', [
            'payments' => $payments,
        ]);
    }
}
