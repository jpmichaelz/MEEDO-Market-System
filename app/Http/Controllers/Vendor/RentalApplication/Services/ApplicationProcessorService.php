<?php

namespace App\Http\Controllers\Vendor\RentalApplication\Services;

use App\Models\RentalApplication;
use App\Models\Vendor;
use App\Models\User;
use App\Notifications\NewVendorAlert;
use Carbon\Carbon;

class ApplicationProcessorService
{
    /**
     * Create a new rental application.
     */
    public function createApplication(Vendor $vendor, string $stallId, float $monthlyRent): RentalApplication
    {
        return RentalApplication::create([
            'vendor_id' => $vendor->vendor_id,
            'stall_id' => $stallId,
            'application_date' => Carbon::now(),
            'status' => 'pending',
            'monthly_rent' => $monthlyRent,
        ]);
    }

    /**
     * Notify market supervisor about new application.
     */
    public function notifyMarketSupervisor(Vendor $vendor, RentalApplication $application): void
    {
        $marketSupervisor = User::where('role', 'market_supervisor')->first();
        if ($marketSupervisor) {
            $marketSupervisor->notify(new NewVendorAlert($vendor, $application));
        }
    }
}
