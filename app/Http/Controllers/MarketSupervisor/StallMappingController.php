<?php

namespace App\Http\Controllers\MarketSupervisor;

use App\Http\Controllers\Controller;
use App\Models\Stall;
use App\Models\RentalApplication;
use App\Models\Vendor;
use Illuminate\Http\Request;
use Inertia\Inertia;

class StallMappingController extends Controller
{
    public function index()
    {
        // Get all stalls from public_gymnasium establishment with rental info
        $stalls = Stall::where('establishment', 'public_gymnasium')
            ->with(['rentalApplications.vendor'])
            ->get()
            ->map(function ($stall) {
                // Determine stall status based on rental application information
                $status = 'available';
                $vendor = null;
                
                // Check for rental applications for this stall
                $rentalApplication = $stall->rentalApplications->first();
                if ($rentalApplication) {
                    if ($rentalApplication->application_status === 'approved') {
                        $status = 'occupied';
                        $vendor = $rentalApplication->vendor ? $rentalApplication->vendor->first_name . ' ' . $rentalApplication->vendor->last_name : 'Unknown Vendor';
                    } elseif ($rentalApplication->application_status === 'pending') {
                        $status = 'reserved';
                        $vendor = $rentalApplication->vendor ? $rentalApplication->vendor->first_name . ' ' . $rentalApplication->vendor->last_name : 'Unknown Vendor';
                    }
                } elseif ($stall->status === 'maintenance') {
                    $status = 'maintenance';
                }

                return [
                    'id' => $stall->stall_id,
                    'stall_number' => $stall->stall_number,
                    'status' => $status,
                    'vendor' => $vendor,
                    'rental_rate' => $stall->rental_rate,
                    'establishment' => $stall->establishment,
                    // Map stall_number to gym_id format for SVG compatibility
                    'gym_id' => 'gym_' . ltrim(str_replace('GYM-', '', $stall->stall_number), '0'),
                ];
            });

        return Inertia::render('Market-Supervisor/Mapping/StallMaps', [
            'stalls' => $stalls,
        ]);
    }

    public function getOccupiedStalls()
    {
        // API endpoint to get occupied stalls
        $occupiedStalls = Stall::where('establishment', 'public_gymnasium')
            ->with(['rentalApplications.vendor'])
            ->get()
            ->filter(function ($stall) {
                // Check for approved rental applications
                $rentalApplication = $stall->rentalApplications->first();
                return $rentalApplication && $rentalApplication->application_status === 'approved';
            })
            ->map(function ($stall) {
                $rentalApplication = $stall->rentalApplications->first();
                return [
                    'id' => $stall->stall_id,
                    'stall_number' => $stall->stall_number,
                    'gym_id' => 'gym_' . ltrim(str_replace('GYM-', '', $stall->stall_number), '0'),
                    'vendor' => $rentalApplication && $rentalApplication->vendor ? $rentalApplication->vendor->first_name . ' ' . $rentalApplication->vendor->last_name : null,
                ];
            })
            ->values(); // Reset array keys

        return response()->json($occupiedStalls);
    }
}
