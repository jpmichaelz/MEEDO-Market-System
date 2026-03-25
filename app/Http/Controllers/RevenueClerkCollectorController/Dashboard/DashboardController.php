<?php

namespace App\Http\Controllers\RevenueClerkCollectorController\Dashboard;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\RentalPayment;
use App\Models\Vendor;
use App\Models\Stall;
use Carbon\Carbon;

class DashboardController extends Controller
{
    public function index()
    {
        // Get dashboard stats
        $totalRevenue = RentalPayment::sum('amount');
        $paidPayments = RentalPayment::where('payment_date', '!=', null)->count();
        $partialPayments = RentalPayment::whereNull('payment_date')->count();
        $overduePayments = RentalPayment::whereNull('payment_date')
            ->whereHas('rental', function ($query) {
                $query->where('end_date', '<', now());
            })
            ->count();

        // Get recent transactions for dashboard
        $recentTransactions = RentalPayment::with(['rental.vendor', 'rental.stall', 'recordedBy'])
            ->orderBy('created_at', 'desc')
            ->take(10)
            ->get()
            ->map(function ($payment) {
                $rental = $payment->rental;
                $vendor = $rental->vendor ?? null;
                $stall = $rental->stall ?? null;
                
                // Generate reference number
                $referenceNumber = 'PAY-' . date('Y') . '-' . str_pad($payment->payment_id, 3, '0', STR_PAD_LEFT);
                
                // Determine transaction status
                $status = 'paid';
                if (!$payment->payment_date) {
                    $status = 'partial';
                } elseif ($rental && $rental->rental_status === 'terminated') {
                    $status = 'overdue';
                }
                
                return [
                    'id' => $payment->payment_id,
                    'reference' => $referenceNumber,
                    'vendor_name' => $vendor ? $vendor->first_name . ' ' . $vendor->last_name : 'Unknown Vendor',
                    'amount' => (float) $payment->amount,
                    'status' => $status,
                    'date' => $payment->created_at ? $payment->created_at->format('M j, Y') : 'Unknown Date',
                    'payment_type' => 'Monthly Rental',
                ];
            });

        return inertia('Revenue-clerk-collector/dashboard', [
            'stats' => [
                'totalRevenue' => $totalRevenue,
                'paidPayments' => $paidPayments,
                'partialPayments' => $partialPayments,
                'overduePayments' => $overduePayments,
            ],
            'recentTransactions' => $recentTransactions,
        ]);
    }
}
