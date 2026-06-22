<?php

namespace App\Http\Controllers\RevenueClerkCollectorController\Dashboard;

use App\Http\Controllers\Controller;
use App\Models\RentalBill;

class GetOverdueVendorController extends Controller
{
    /**
     * @return array<int, array<string, mixed>>
     */
    public function __invoke(): array
    {
        return RentalBill::query()
            ->with(['rental.vendor', 'rental.stall'])
            ->where('status', 'overdue')
            ->orderBy('due_date')
            ->limit(10)
            ->get()
            ->map(function (RentalBill $bill) {
                $rental = $bill->rental;
                $vendor = $rental?->vendor;

                return [
                    'id' => $bill->bill_id,
                    'rental_id' => $bill->rental_id,
                    'reference' => $bill->bill_number,
                    'vendor_name' => $vendor
                        ? trim($vendor->first_name.' '.$vendor->last_name)
                        : 'Unknown Vendor',
                    'amount' => (float) $bill->calculateRemainingBalance(),
                    'status' => 'overdue',
                    'date' => $bill->due_date?->format('M j, Y') ?? 'Unknown Date',
                    'payment_type' => 'Monthly Rental',
                    'stall_number' => $rental?->stall?->stall_number,
                ];
            })
            ->values()
            ->all();
    }
}
