<?php

namespace App\Http\Controllers\Vendor\MyStall;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Vendor;
use App\Models\StallRental;
use Illuminate\Support\Facades\Auth;


class MyStallController extends Controller
{
    //
    public function index(){

        $user = Auth::user();
        
        \Log::info('MyStallController called', [
            'authenticated' => $user ? true : false,
            'user_id' => $user?->user_id,
        ]);

        $vendor = Vendor::where('user_id', $user->user_id)->first();
        
        \Log::info('Vendor lookup result', [
            'vendor_found' => $vendor ? true : false,
            'vendor_id' => $vendor?->vendor_id,
        ]);

        $stallsData = [];

        if ($vendor) {

            $allRentals = $vendor->stallRentals()
                ->with('stall.section')
                ->get();
                
            \Log::info('All rentals lookup', [
                'total_rentals' => $allRentals->count(),
            ]);

            foreach ($allRentals as $rental) {
                if ($rental && $rental->stall) {
                    $stall = $rental->stall;
                    $stallsData[] = [
                        'stall_id' => $stall->stall_id,
                        'stall_number' => $stall->stall_number,
                        'establishment' => $stall->establishment,
                        'location' => $stall->section ? $stall->section->section_name : null,
                        'rental_rate' => $stall->rental_rate,
                        'status' => $stall->status,
                        'rental_status' => $rental->rental_status,
                        'start_date' => $rental->start_date->format('M d, Y'),
                        'end_date' => $rental->end_date->format('M d, Y'),
                        'is_active' => $rental->rental_status === 'active' && $rental->end_date >= now(),
                    ];
                }
            }
            
            \Log::info('Stalls data prepared', [
                'total_stalls' => count($stallsData),
            ]);
        }

        return Inertia::render('Vendor/Stall/MyStall', [
            'stalls' => $stallsData
        ]);
    }
}
