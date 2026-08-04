<?php

namespace App\Http\Controllers\Vendor\RentalApplication\Services;

use App\Models\RentalApplication;
use App\Models\Section;
use App\Models\Stall;
use App\Models\User;
use App\Models\Vendor;
use App\Notifications\ApplicationSubmittedNotification;
use App\Services\NotificationService;
use Carbon\Carbon;

class ApplicationProcessorService
{
    /**
     * Create a new stall rental application.
     */
    public function createApplication(Vendor $vendor, string $stallId, float $monthlyRent): RentalApplication
    {
        // Generate the expected stall number from the frontend stall ID
        $stallNumber = 'GYM-'.$stallId;

        // Check if stall already exists by stall_number (since we control this field)
        $stall = Stall::where('stall_number', $stallNumber)->first();

        if (! $stall) {
            // Get or create a dummy section for gym stalls
            $gymSection = Section::where('section_name', 'Gym Section')->first();
            if (! $gymSection) {
                $gymSection = Section::create([
                    'section_name' => 'Gym Section',
                    'description' => 'Placeholder section for gym stalls',
                ]);
            }

            // Create new gym stall record - let database assign stall_id
            $stall = Stall::create([
                'section_id' => $gymSection->section_id,
                'stall_number' => $stallNumber, // Use the generated stall number
                'rental_rate' => $monthlyRent,
                'status' => 'reserved',
                'establishment' => 'public_gymnasium',
            ]);
        } else {
            // Update existing stall to reserved
            $stall->update(['status' => 'reserved']);
        }

        return RentalApplication::create([
            'vendor_id' => $vendor->vendor_id,
            'stall_id' => $stall->stall_id,
            'application_status' => 'pending',
            'submitted_at' => Carbon::now(),
            'notes' => 'Application submitted via rental form',
        ]);
    }

    /**
     * Notify market supervisor about new application.
     */
    public function notifyMarketSupervisor(Vendor $vendor, RentalApplication $application): void
    {
        $supervisors = User::where('role', 'market_supervisor')->get();
        if ($supervisors->isNotEmpty()) {
            $vendorName = $vendor->full_name;
            $stallNumber = $application->stall?->stall_number ?? 'Stall';

            app(NotificationService::class)->send(
                new ApplicationSubmittedNotification($vendorName, $stallNumber),
                $supervisors
            );
        }
    }
}
