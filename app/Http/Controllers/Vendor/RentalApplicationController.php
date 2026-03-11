<?php

namespace App\Http\Controllers\Vendor;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use App\Http\Controllers\Vendor\RentalApplication\Services\VendorProfileService;
use App\Http\Controllers\Vendor\RentalApplication\Services\StallManagementService;
use App\Http\Controllers\Vendor\RentalApplication\Services\ApplicationProcessorService;
use App\Http\Requests\StoreRentalApplicationRequest;

class RentalApplicationController extends Controller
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
     * Display rental application form with vendor data and available stalls.
     */
    public function index()
    {
        $vendor = $this->vendorProfileService->getAuthenticatedVendor();
        $vendorData = $this->vendorProfileService->formatVendorData($vendor);
        $stalls = $this->stallManagementService->getAvailableStalls();

        return Inertia::render('Vendor/RentalApplicationForm/RentalApplicationForm', [
            'vendorData' => $vendorData,
            'stalls' => $stalls,
        ]);
    }

    /**
     * Handle submission of rental application.
     */
    public function store(StoreRentalApplicationRequest $request)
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
