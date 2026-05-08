<?php

namespace App\Http\Controllers\RevenueClerkCollectorController\PaymentsHistory;

use App\Http\Controllers\Controller;
use App\Models\RentalPayment;
use Carbon\Carbon;

class PaymentsHistoryController extends Controller
{
    public function index()
    {
        // Get all rental payments with related data
        $payments = RentalPayment::with([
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

                // Generate reference number
                $referenceNumber = 'PAY-'.date('Y').'-'.str_pad($payment->payment_id, 3, '0', STR_PAD_LEFT);

                // Determine payment status based on payment date and rental status
                $status = 'completed';
                if (! $payment->payment_date) {
                    $status = 'pending';
                } elseif ($rental->rental_status === 'terminated') {
                    $status = 'refunded';
                }

                // Calculate due date (end of current month or rental end date)
                $dueDate = Carbon::parse($rental->end_date)->isPast()
                    ? $rental->end_date
                    : Carbon::now()->endOfMonth()->toDateString();

                return [
                    'id' => $payment->payment_id,
                    'referenceNumber' => $referenceNumber,
                    'vendorId' => 'V'.str_pad($vendor->vendor_id, 3, '0', STR_PAD_LEFT),
                    'vendorName' => $vendor->first_name.' '.$vendor->last_name,
                    'vendorEmail' => $vendor->email,
                    'paymentType' => 'rental',
                    'amount' => (float) $payment->amount,
                    'paymentMethod' => $payment->payment_method ?? 'cash',
                    'status' => $status,
                    'paymentDate' => $payment->payment_date?->toDateString() ?? '',
                    'dueDate' => $dueDate,
                    'description' => 'Monthly rental payment',
                    'stallNumber' => $stall->stall_number,
                    'establishment' => $stall->establishment,
                    'receiptUrl' => $payment->payment_date ? "/receipts/{$referenceNumber}.pdf" : null,
                    'createdAt' => $payment->created_at ? $payment->created_at->toISOString() : now()->toISOString(),
                    'recordedBy' => $payment->recordedBy ? [
                        'id' => $payment->recordedBy->user_id,
                        'username' => $payment->recordedBy->username,
                        'role' => $payment->recordedBy->role,
                    ] : null,
                ];
            });

        return inertia('Revenue-clerk-collector/payments-history/Index', [
            'payments' => $payments,
        ]);
    }
}
