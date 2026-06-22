<?php

namespace App\Http\Controllers\RevenueClerkCollectorController\PaymentsHistory;

use App\Http\Controllers\Controller;
use App\Models\RentalBill;
use App\Models\RentalPayment;

class PaymentsHistoryController extends Controller
{
    public function index()
    {
        // Get all rental payments with related data
        $payments = RentalPayment::with([
            'rental.vendor',
            'rental.stall.section',
            'rentalBill',
            'recordedBy',
        ])
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($payment) {
                $rental = $payment->rental;
                $vendor = $rental->vendor;
                $stall = $rental->stall;
                $bill = $payment->rentalBill;

                // Generate reference number
                $referenceNumber = 'PAY-'.date('Y').'-'.str_pad($payment->payment_id, 3, '0', STR_PAD_LEFT);

                return [
                    'type' => 'payment',
                    'id' => $payment->payment_id,
                    'reference' => $referenceNumber,
                    'vendor' => [
                        'id' => 'V'.str_pad($vendor->vendor_id, 3, '0', STR_PAD_LEFT),
                        'name' => $vendor->first_name.' '.$vendor->last_name,
                        'email' => $vendor->email,
                    ],
                    'stallNumber' => $stall->stall_number,
                    'establishment' => $stall->establishment?->name ?? 'N/A',
                    'amount' => (float) $payment->amount,
                    'paymentMethod' => $payment->payment_method ?? 'cash',
                    'status' => 'completed',
                    'date' => $payment->payment_date?->toDateString() ?? '',
                    'billNumber' => $bill?->bill_number,
                    'recordedBy' => $payment->recordedBy ? [
                        'id' => $payment->recordedBy->user_id,
                        'username' => $payment->recordedBy->username,
                        'role' => $payment->recordedBy->role,
                    ] : null,
                    'createdAt' => $payment->created_at ? $payment->created_at->toISOString() : now()->toISOString(),
                ];
            });

        // Get all rental bills with related data
        $bills = RentalBill::with([
            'rental.vendor',
            'rental.stall.section',
        ])
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($bill) {
                $rental = $bill->rental;
                $vendor = $rental->vendor;
                $stall = $rental->stall;

                return [
                    'type' => 'bill',
                    'id' => $bill->bill_id,
                    'reference' => $bill->bill_number,
                    'vendor' => [
                        'id' => 'V'.str_pad($vendor->vendor_id, 3, '0', STR_PAD_LEFT),
                        'name' => $vendor->first_name.' '.$vendor->last_name,
                        'email' => $vendor->email,
                    ],
                    'stallNumber' => $stall->stall_number,
                    'establishment' => $stall->establishment?->name ?? 'N/A',
                    'amount' => (float) $bill->amount_due,
                    'status' => $bill->status,
                    'date' => $bill->due_date,
                    'billNumber' => $bill->bill_number,
                    'createdAt' => $bill->created_at ? $bill->created_at->toISOString() : now()->toISOString(),
                ];
            });

        // Combine and sort all transactions
        $transactions = collect($payments)->merge($bills)
            ->sortByDesc('createdAt')
            ->values();

        return inertia('Revenue-clerk-collector/payments-history/Index', [
            'transactions' => $transactions,
        ]);
    }
}
