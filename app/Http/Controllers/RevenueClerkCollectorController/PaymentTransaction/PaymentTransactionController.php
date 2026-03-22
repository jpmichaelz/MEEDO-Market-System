<?php

namespace App\Http\Controllers\RevenueClerkCollectorController\PaymentTransaction;

use App\Http\Controllers\Controller;
use Carbon\Carbon;
use App\Models\User;

class PaymentTransactionController extends Controller
{
    public function index()
    {
        $startOfMonth = Carbon::now()->startOfMonth()->toDateString();
        $endOfMonth = Carbon::now()->endOfMonth()->toDateString();

        $users = User::with([
            'vendor.stallRentals.stall',
            'vendor.stallRentals.rentalPayments' => function ($query) use ($startOfMonth, $endOfMonth) {
                $query->whereBetween('payment_date', [$startOfMonth, $endOfMonth]);
            }
        ])->get();

        $report = [];

        foreach ($users as $user) {
            if (!$user->vendor) continue;

            foreach ($user->vendor->stallRentals as $rental) {
                // ✅ Correct sum column
                $totalPaid = $rental->rentalPayments->sum('amount');
                // ✅ Use total_amount as the main reference
                $totalAmount = $rental->total_amount ?? $rental->monthly_rent;
                $balance = $totalAmount - $totalPaid;
                
                // ✅ Dynamic payment status
                $paymentStatus = $totalPaid == 0
                    ? 'pending'
                    : ($totalPaid < $totalAmount ? 'partial' : 'completed');

                // Latest payment info
                $latestPayment = $rental->rentalPayments->sortByDesc('payment_date')->first();
                $paymentMethod = $latestPayment->payment_method ?? 'cash';
                $paymentDate = $latestPayment?->payment_date?->toDateString() ?? null;

                $report[] = [
                    'id' => $rental->rental_id,
                    'referenceNumber' => 'RNT-' . str_pad($rental->rental_id, 6, '0', STR_PAD_LEFT),
                    'vendorId' => (string)$user->user_id,
                    'vendorName' => $user->vendor->first_name . ' ' . $user->vendor->last_name,
                    'vendorEmail' => $user->vendor->email ?? 'no-email@example.com',
                    'paymentType' => 'rental',
                    'amount' => (float)$totalAmount,
                    'balance' => (float)$balance,
                    'paymentMethod' => $paymentMethod,
                    'status' => $paymentStatus === 'partial' ? 'pending' : $paymentStatus,
                    'paymentDate' => $paymentDate,
                    'description' => 'Monthly rental payment',
                    'stallNumber' => $rental->stall->stall_number ?? '-',
                    'createdAt' => $rental->created_at?->toISOString() ?? now()->toISOString(),
                ];
            }
        }

        return inertia('Revenue-clerk-collector/payment-transaction/Index', [
            'payments' => $report
        ]);
    }
}