<?php

namespace App\Http\Controllers\Vendor;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use App\Models\User;

class DashboardController extends Controller
{
    //
    public function index()
    {
        $user = User::with(['vendor.stallRentals.stall'])->find(Auth::id());
        
        // Get active rental if exists
        $activeRental = null;
        if ($user && $user->vendor) {
            $activeRental = $user->vendor->stallRentals()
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
            }
        }
        
        return Inertia::render('Vendor/Dashboard', [
            'auth' => [
                'user' => $user
            ]
        ]);
    }
}
