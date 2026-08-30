<?php

namespace App\Http\Controllers\RevenueClerkCollectorController\Dashboard;

use App\Enums\RentalPaymentStatus;
use App\Http\Controllers\Controller;
use App\Models\RentalBill;
use App\Models\RentalPayment;

class DashboardController extends Controller
{
    public function index(GetOverdueVendorController $getOverdueVendors)
    {
        $paymentStats = RentalPayment::query()
            ->where('status', '!=', RentalPaymentStatus::VOIDED)
            ->selectRaw('
                COALESCE(SUM(amount), 0) as total_revenue,
                COUNT(CASE WHEN payment_date IS NOT NULL THEN 1 END) as paid_payments,
                COUNT(CASE WHEN payment_date IS NULL THEN 1 END) as partial_payments
            ')
            ->first();

        $overduePayments = RentalBill::where('status', 'overdue')->count();

        return inertia('Revenue-clerk-collector/Dashboard', [
            'stats' => [
                'totalRevenue' => (float) ($paymentStats->total_revenue ?? 0),
                'paidPayments' => (int) ($paymentStats->paid_payments ?? 0),
                'partialPayments' => (int) ($paymentStats->partial_payments ?? 0),
                'overduePayments' => $overduePayments,
            ],
            'pendingCollection' => fn () => $getOverdueVendors(),
        ]);
    }
}
