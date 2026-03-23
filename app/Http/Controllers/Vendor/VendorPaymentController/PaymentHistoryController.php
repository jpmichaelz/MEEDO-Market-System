<?php

namespace App\Http\Controllers\Vendor\VendorPaymentController;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use App\Models\RentalPayment;
use App\Models\StallRental;

class PaymentHistoryController extends Controller
{
    /**
     * Display the payment history for the authenticated vendor.
     */
    public function index(Request $request)
    {
        $vendor = Auth::user()->vendor;
        
        if (!$vendor) {
            return redirect()->route('vendor.dashboard')
                ->with('error', 'Vendor profile not found.');
        }

        // Get vendor rental payment summary with status
        $paymentData = \DB::select("
            SELECT 
                v.vendor_id,
                v.first_name,
                v.last_name,
                v.email,
                sr.rental_id,
                sr.stall_id,
                s.stall_number,
                sr.start_date,
                sr.end_date,
                sr.total_amount,
                sr.payment_status as rental_payment_status,
                COALESCE(SUM(rp.amount), 0) as total_paid,
                (sr.total_amount - COALESCE(SUM(rp.amount), 0)) as remaining_balance,
                CASE 
                    WHEN sr.total_amount <= COALESCE(SUM(rp.amount), 0) THEN 'Full Paid'
                    ELSE 'Partial'
                END as payment_status,
                COUNT(rp.payment_id) as payment_count,
                MAX(rp.payment_date) as last_payment_date
            FROM vendors v
            LEFT JOIN stall_rentals sr ON v.vendor_id = sr.vendor_id
            LEFT JOIN stalls s ON sr.stall_id = s.stall_id
            LEFT JOIN rental_payments rp ON sr.rental_id = rp.rental_id
            WHERE v.vendor_id = ? AND sr.rental_id IS NOT NULL
            GROUP BY v.vendor_id, sr.rental_id
            ORDER BY sr.start_date DESC
        ", [$vendor->vendor_id]);

        // Transform payment data for frontend
        $payments = collect($paymentData)->map(function ($payment, $index) {
            return [
                'id' => $payment->rental_id,
                'type' => 'rental',
                'reference' => 'SR-' . date('Y', strtotime($payment->start_date)) . '-' . str_pad($payment->rental_id, 3, '0', STR_PAD_LEFT),
                'description' => 'Stall Rental - ' . $payment->stall_number,
                'amount' => (float) $payment->total_amount,
                'status' => strtolower(str_replace(' ', '_', $payment->payment_status)),
                'due_date' => $payment->end_date,
                'payment_date' => $payment->last_payment_date,
                'total_paid' => (float) $payment->total_paid,
                'remaining_balance' => (float) $payment->remaining_balance,
                'payment_count' => $payment->payment_count,
                'rental_id' => $payment->rental_id,
                'stall_number' => $payment->stall_number,
                'start_date' => $payment->start_date,
                'end_date' => $payment->end_date,
            ];
        });

        return Inertia::render('Vendor/PaymentHistory/PaymentHistory', [
            'payments' => $payments,
            'stats' => [
                'total_transactions' => $payments->count(),
                'full_paid_count' => $payments->where('status', 'full_paid')->count(),
                'partial_count' => $payments->where('status', 'partial')->count(),
                'total_amount_paid' => $payments->sum('total_paid'),
                'total_amount_due' => $payments->sum('remaining_balance'),
            ]
        ]);
    }
}
