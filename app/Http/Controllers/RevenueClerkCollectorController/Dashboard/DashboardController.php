<?php

namespace App\Http\Controllers\RevenueClerkCollectorController\Dashboard;

use App\Enums\RentalPaymentStatus;
use App\Enums\RentBillStatus;
use App\Http\Controllers\Controller;
use App\Models\RentalBill;
use App\Models\RentalPayment;

class DashboardController extends Controller
{
    public function index(GetOverdueVendorController $getOverdueVendors)
    {
        $totalRevenue = (float) RentalPayment::query()
            ->where('status', '!=', RentalPaymentStatus::VOIDED)
            ->sum('amount');

        $paidPayments = RentalBill::where('status', RentBillStatus::PAID->value)->count();

        $partialPayments = RentalBill::where('status', RentBillStatus::PARTIAL->value)
            ->orWhere(function ($q) {
                $q->whereColumn('amount_paid', '<', 'amount_due')
                    ->where('amount_paid', '>', 0);
            })->count();

        $overduePayments = RentalBill::where('status', RentBillStatus::OVERDUE->value)->count();

        return inertia('Revenue-clerk-collector/Dashboard', [
            'stats' => [
                'totalRevenue' => $totalRevenue,
                'paidPayments' => $paidPayments,
                'partialPayments' => $partialPayments,
                'overduePayments' => $overduePayments,
            ],
            'pendingCollection' => fn () => $getOverdueVendors(),
        ]);
    }
}
