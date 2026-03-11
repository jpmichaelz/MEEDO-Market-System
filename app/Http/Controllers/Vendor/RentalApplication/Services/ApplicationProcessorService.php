<?php

namespace App\Http\Controllers\Vendor\RentalApplication\Services;

use App\Models\StallRental;
use App\Models\Vendor;
use App\Models\User;
use App\Notifications\NewVendorAlert;
use Carbon\Carbon;

class ApplicationProcessorService
{
    /**
     * Create a new stall rental application.
     */
    public function createApplication(Vendor $vendor, string $stallId, float $monthlyRent): StallRental
    {
        // Generate the expected stall number from the frontend stall ID
        $stallNumber = 'GYM-' . $stallId;
        
        // Check if stall already exists by stall_number (since we control this field)
        $stall = \App\Models\Stall::where('stall_number', $stallNumber)->first();
        
        if (!$stall) {
            // Get or create a dummy section for gym stalls
            $gymSection = \App\Models\Section::where('section_name', 'Gym Section')->first();
            if (!$gymSection) {
                $gymSection = \App\Models\Section::create([
                    'section_name' => 'Gym Section',
                    'description' => 'Placeholder section for gym stalls',
                ]);
            }
            
            // Create new gym stall record - let database assign stall_id
            $stall = \App\Models\Stall::create([
                'section_id' => $gymSection->section_id,
                'stall_number' => $stallNumber, // Use the generated stall number
                'rental_rate' => $monthlyRent,
                'status' => 'reserved',
                'water_meter_id' => null,
                'establishment' => 'public_gymnasium',
            ]);
        } else {
            // Update existing stall to reserved
            $stall->update(['status' => 'reserved']);
        }
        
        return StallRental::create([
            'vendor_id' => $vendor->vendor_id,
            'stall_id' => $stall->stall_id,
            'start_date' => Carbon::now()->addDay(),
            'end_date' => Carbon::now()->addMonth(),
            'rental_status' => 'pending',
            'monthly_rent' => $monthlyRent,
            'notes' => 'Application submitted via rental form',
        ]);
    }

    /**
     * Notify market supervisor about new application.
     */
    public function notifyMarketSupervisor(Vendor $vendor, StallRental $application): void
    {
        $marketSupervisor = User::where('role', 'market_supervisor')->first();
        if ($marketSupervisor) {
            $marketSupervisor->notify(new NewVendorAlert($vendor, $application));
        }
    }
}
