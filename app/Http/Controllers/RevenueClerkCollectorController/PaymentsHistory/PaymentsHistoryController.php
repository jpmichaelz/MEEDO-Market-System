<?php

namespace App\Http\Controllers\RevenueClerkCollectorController\PaymentsHistory;

use App\Http\Controllers\Controller;
use App\Models\RentalPayment;

class PaymentsHistoryController extends Controller
{
    public function index()
    {
        // Get only rental payments with related data (not bills)
        $transactions = RentalPayment::with([
            'rental.vendor',
            'rental.stall.section',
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
                $referenceNumber = 'PAY-' . date('Y') . '-' . str_pad($payment->payment_id, 3, '0', STR_PAD_LEFT);

                return [
                    'type' => 'payment',
                    'id' => $payment->payment_id,
                    'reference' => $referenceNumber,
                    'vendor' => [
                        'id' => 'V' . str_pad($vendor->vendor_id, 3, '0', STR_PAD_LEFT),
                        'name' => $vendor->first_name . ' ' . $vendor->last_name,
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

        return inertia('Revenue-clerk-collector/payments-history/Index', [
            'transactions' => $transactions,
        ]);
    }
}
