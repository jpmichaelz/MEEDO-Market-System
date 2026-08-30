<?php

namespace App\Http\Controllers\MarketSupervisor\PaymentController;

use App\Enums\RentalPaymentStatus;
use App\Http\Controllers\Controller;
use App\Models\RentalBill;
use App\Models\RentalPayment;
use Illuminate\Http\Request;
use Inertia\Inertia;

class BillingHistoryController extends Controller
{
    /**
     * Display all billing history (bills and payments combined).
     */
    public function index(Request $request)
    {
        // Get all rental payments
        $payments = RentalPayment::with([
                'rental.vendor.user',
                'rental.stall.section',
                'rentalBill',
                'recordedBy',
            ])->get()->map(function ($payment) {
            $rental = $payment->rental;
            $vendor = $rental->vendor;
            $stall = $rental->stall;
            $bill = $payment->rentalBill;

            return [
                'type' => 'payment',
                'id' => $payment->payment_id,
                'reference' => 'PAY-'.date('Y', strtotime($payment->payment_date ?? $payment->created_at)).'-'.str_pad($payment->payment_id, 3, '0', STR_PAD_LEFT),
                'vendor' => [
                    'id' => $vendor->vendor_id,
                    'name' => $vendor->first_name.' '.$vendor->last_name,
                    'email' => $vendor->email,
                ],
                'stallNumber' => $stall->stall_number,
                'establishment' => $stall->establishment,
                'amount' => (float) $payment->amount,
                'paymentMethod' => $payment->payment_method ?? 'cash',
                'status' => 'completed',
                'date' => $payment->payment_date?->toDateString() ?? $payment->created_at->toDateString(),
                'billNumber' => $bill?->bill_number,
                'recordedBy' => $payment->recordedBy?->username ?? null,
                'createdAt' => $payment->created_at->toISOString(),
            ];
        });

        // Get all rental bills
        $bills = RentalBill::with([
            'rental.vendor.user',
            'rental.stall.section',
            'rentalPayments',
        ])->get()->map(function ($bill) {
            $rental = $bill->rental;
            $vendor = $rental->vendor;
            $stall = $rental->stall;

            return [
                'type' => 'bill',
                'id' => $bill->bill_id,
                'reference' => $bill->bill_number,
                'vendor' => [
                    'id' => $vendor->vendor_id,
                    'name' => $vendor->first_name.' '.$vendor->last_name,
                    'email' => $vendor->email,
                ],
                'stallNumber' => $stall->stall_number,
                'establishment' => $stall->establishment,
                'amount' => (float) $bill->amount_due,
                'paid' => (float) $bill->amount_paid,
                'balance' => (float) ($bill->amount_due - $bill->amount_paid),
                'status' => $bill->status,
                'date' => $bill->due_date->toDateString(),
                'createdAt' => $bill->created_at->toISOString(),
            ];
        });

        // Combine and sort transactions
        $transactions = collect($payments)->merge($bills)
            ->sortByDesc('createdAt')
            ->values();

        return Inertia::render('Market-Supervisor/BillingHistory/Index', [
            'transactions' => $transactions,
        ]);
    }
}
