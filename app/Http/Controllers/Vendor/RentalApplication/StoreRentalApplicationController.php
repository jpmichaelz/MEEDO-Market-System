<?php

namespace App\Http\Controllers\Vendor\RentalApplication;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Auth;
use App\Http\Requests\StoreRentalApplicationRequest;
use App\Http\Controllers\Vendor\RentalApplication\Services\VendorProfileService;
use App\Http\Controllers\Vendor\RentalApplication\Services\StallManagementService;
use App\Http\Controllers\Vendor\RentalApplication\Services\ApplicationProcessorService;

class StoreRentalApplicationController extends Controller
{
    private VendorProfileService $vendorProfileService;
    private StallManagementService $stallManagementService;
    private ApplicationProcessorService $applicationProcessorService;

    public function __construct(
        VendorProfileService $vendorProfileService,
        StallManagementService $stallManagementService,
        ApplicationProcessorService $applicationProcessorService
    ) {
        $this->vendorProfileService = $vendorProfileService;
        $this->stallManagementService = $stallManagementService;
        $this->applicationProcessorService = $applicationProcessorService;
    }

    /**
     * Handle submission of rental application.
     */
    public function __invoke(StoreRentalApplicationRequest $request)
    {
        $vendor = $this->vendorProfileService->getAuthenticatedVendor();

        if (!$vendor) {
            return redirect()->back()->with('error', 'Unable to submit application. Please try again.');
        }

        // Update vendor information from application data
        $this->vendorProfileService->updateVendorFromApplication($vendor, $request->validated());

        // Reserve the selected stall
        $stallId = $request->validated()['selectedStall'];
        $stallReserved = $this->stallManagementService->reserveStall($stallId);

        if (!$stallReserved) {
            return redirect()->back()->with('error', 'Selected stall is no longer available.');
        }

        // Create rental application
        $monthlyRent = $this->stallManagementService->getStallRent($stallId);
        $rentalApplication = $this->applicationProcessorService->createApplication(
            $vendor,
            $stallId,
            $monthlyRent
        );

        // Notify market supervisor
        $this->applicationProcessorService->notifyMarketSupervisor($vendor, $rentalApplication);

        return redirect()->route('vendor.dashboard')->with('success', 'Rental application submitted successfully!');
    }
}
