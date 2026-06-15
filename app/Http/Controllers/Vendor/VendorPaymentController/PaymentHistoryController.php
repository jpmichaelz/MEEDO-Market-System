<?php

namespace App\Http\Controllers\Vendor\VendorPaymentController;

use App\Http\Controllers\Controller;
use App\Models\RentalBill;
use App\Models\RentalPayment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class PaymentHistoryController extends Controller
{
    /**
     * Display the payment history for the authenticated vendor.
     */
    public function index(Request $request)
    {
        $vendor = Auth::user()->vendor;

        if (! $vendor) {
            return redirect()->route('vendor.dashboard')
                ->with('error', 'Vendor profile not found.');
        }

        // Get vendor rental payments
        $payments = RentalPayment::with([
            'rental.stall.section',
            'rentalBill',
            'recordedBy',
        ])
            ->whereHas('rental', function ($query) use ($vendor) {
                $query->where('vendor_id', $vendor->vendor_id);
            })
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($payment) {
                $rental = $payment->rental;
                $stall = $rental->stall;
                $bill = $payment->rentalBill;

                $referenceNumber = 'PAY-'.date('Y').'-'.str_pad($payment->payment_id, 3, '0', STR_PAD_LEFT);

                return [
                    'type' => 'payment',
                    'id' => $payment->payment_id,
                    'reference' => $referenceNumber,
                    'stallNumber' => $stall->stall_number,
                    'amount' => (float) $payment->amount,
                    'paymentMethod' => $payment->payment_method ?? 'cash',
                    'status' => 'completed',
                    'date' => $payment->payment_date?->toDateString() ?? '',
                    'billNumber' => $bill?->bill_number,
                    'recordedBy' => $payment->recordedBy ? [
                        'username' => $payment->recordedBy->username,
                    ] : null,
                    'createdAt' => $payment->created_at ? $payment->created_at->toISOString() : now()->toISOString(),
                ];
            });

        // Get vendor rental bills
        $bills = RentalBill::with([
            'rental.stall.section',
            'rentalPayments',
        ])
            ->whereHas('rental', function ($query) use ($vendor) {
                $query->where('vendor_id', $vendor->vendor_id);
            })
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($bill) {
                $rental = $bill->rental;
                $stall = $rental->stall;

                return [
                    'type' => 'bill',
                    'id' => $bill->bill_id,
                    'reference' => $bill->bill_number,
                    'stallNumber' => $stall->stall_number,
                    'amount' => (float) $bill->amount_due,
                    'paid' => (float) $bill->amount_paid,
                    'balance' => (float) ($bill->amount_due - $bill->amount_paid),
                    'status' => $bill->status,
                    'date' => $bill->due_date,
                    'createdAt' => $bill->created_at ? $bill->created_at->toISOString() : now()->toISOString(),
                ];
            });

        // Combine and sort all transactions
        $transactions = collect($payments)->merge($bills)
            ->sortByDesc('createdAt')
            ->values();

        return Inertia::render('Vendor/PaymentHistory/PaymentHistory', [
            'transactions' => $transactions,
        ]);
    }
}
