<?php

namespace App\Http\Controllers\MarketSupervisor\VendorManagement;

use App\Http\Controllers\Controller;
use App\Models\Vendor;
use Illuminate\Http\Request;
use Inertia\Inertia;

class VendorRentBillController extends Controller
{
    /**
     * Display all rent bills and payment history for a specific vendor.
     */
    public function index(Request $request, $vendorId)
    {
        $vendor = Vendor::with([
            'activeRental.stall',
            'stallRentals.stall.section',
            'stallRentals.rentalBills',
            'stallRentals.rentalPayments.recordedBy',
        ])->findOrFail($vendorId);

        // Calculate summary
        $activeRental = $vendor->stallRentals->firstWhere('rental_status', 'active');
        $summary = [
            'current_balance' => $activeRental ? (float) $activeRental->current_balance : 0,
            'overdue_bills_count' => $activeRental ? $activeRental->getOverdueBills()->count() : 0,
            'total_paid' => (float) $vendor->stallRentals->flatMap->rentalPayments->sum('amount'),
        ];

        return Inertia::render('Market-Supervisor/Manage-vendors/VendorRentBills', [
            'vendor' => $vendor,
            'summary' => $summary,
            'active_rental' => $activeRental,
        ]);
    }
}
