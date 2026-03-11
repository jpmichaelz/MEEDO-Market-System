<?php

namespace App\Http\Controllers\Vendor\RentalApplication;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use App\Models\Stall;
use App\Models\Vendor;
use Carbon\Carbon;
use App\Http\Controllers\Vendor\RentalApplication\Services\VendorProfileService;
use App\Http\Controllers\Vendor\RentalApplication\Services\StallManagementService;

class ShowRentalApplicationController extends Controller
{
    private VendorProfileService $vendorProfileService;
    private StallManagementService $stallManagementService;

    public function __construct(VendorProfileService $vendorProfileService, StallManagementService $stallManagementService)
    {
        $this->vendorProfileService = $vendorProfileService;
        $this->stallManagementService = $stallManagementService;
    }

    /**
     * Display the rental application form with vendor data and available stalls.
     */
    public function __invoke()
    {
        $vendor = $this->vendorProfileService->getAuthenticatedVendor();
        $vendorData = $this->vendorProfileService->formatVendorData($vendor);
        $stalls = $this->stallManagementService->getAvailableStalls();

        return Inertia::render('Vendor/RentalApplicationForm/RentalApplicationHistory', [
            'vendorData' => $vendorData,
            'stalls' => $stalls,
        ]);
    }
}
