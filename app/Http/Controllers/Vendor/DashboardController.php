<?php

namespace App\Http\Controllers\Vendor;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class DashboardController extends Controller
{
    //
    public function index()
    {
        $user = User::with(['vendor.stallRentals.stall'])->find(Auth::id());
        $vendor = $user?->vendor;
        $activeRental = null;
        $billingSummary = [
            'current_balance' => 0,
            'overdue_bills_count' => 0,
            'total_paid' => 0,
        ];

        // Get active rental if exists
        if ($user && $vendor) {
            $activeRental = $vendor->stallRentals()
                ->with('stall')
                ->where('rental_status', 'active')
                ->where('end_date', '>=', now())
                ->first();

            // Transform active rental for frontend
            if ($activeRental) {
                $user->vendor->active_rental = [
                    'rental_id' => $activeRental->rental_id,
                    'stall_number' => $activeRental->stall->stall_number ?? 'Unknown',
                    'rental_status' => $activeRental->rental_status,
                    'monthly_rent' => $activeRental->monthly_rent,
                    'payment_status' => $activeRental->payment_status ?? 'unpaid',
                    'end_date' => $activeRental->end_date->toDateString(),
                ];

                // Get billing summary
                $billingSummary['current_balance'] = (float) $activeRental->current_balance;
                $billingSummary['overdue_bills_count'] = $activeRental->getOverdueBills()->count();
            }

            // Get total paid
            $billingSummary['total_paid'] = (float) $vendor->stallRentals->flatMap->rentalPayments->sum('amount');
        }

        return Inertia::render('Vendor/Dashboard', [
            'auth' => [
                'user' => $user,
            ],
            'billing_summary' => Inertia::defer(fn () => $billingSummary),
        ]);
    }
}
