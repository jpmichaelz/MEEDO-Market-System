<?php

namespace App\Http\Controllers\RevenueClerkCollectorController\Dashboard;

use App\Http\Controllers\Controller;
use App\Models\RentalBill;
use App\Models\RentalPayment;

class DashboardController extends Controller
{
    public function index(GetOverdueVendorController $getOverdueVendors)
    {
        $totalRevenue = RentalPayment::sum('amount');
        $paidPayments = RentalPayment::whereNotNull('payment_date')->count();
        $partialPayments = RentalPayment::whereNull('payment_date')->count();
        $overduePayments = RentalBill::where('status', 'overdue')->count();

        return inertia('Revenue-clerk-collector/Dashboard', [
            'stats' => [
                'totalRevenue' => $totalRevenue,
                'paidPayments' => $paidPayments,
                'partialPayments' => $partialPayments,
                'overduePayments' => $overduePayments,
            ],
            'pendingCollection' => $getOverdueVendors(),
        ]);
    }
}
