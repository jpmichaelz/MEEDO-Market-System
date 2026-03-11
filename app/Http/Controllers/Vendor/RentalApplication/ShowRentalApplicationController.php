<?php

namespace App\Http\Controllers\Vendor\RentalApplication;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use App\Models\Stall;
use App\Models\StallRental;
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

        // Fetch rental applications for this vendor
        $applications = StallRental::where('vendor_id', $vendor->vendor_id)
            ->with(['stall', 'vendor'])
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($rental) {
                return [
                    'id' => (string) $rental->rental_id,
                    'applicationNumber' => 'APP-' . str_pad($rental->rental_id, 6, '0', STR_PAD_LEFT),
                    'stallId' => (string) $rental->stall_id,
                    'stallNumber' => $rental->stall ? $rental->stall->stall_number : 'Unknown',
                    'stallLocation' => $rental->stall ? ucfirst(str_replace('_', ' ', $rental->stall->establishment)) : 'Unknown',
                    'applicationDate' => Carbon::parse($rental->created_at)->format('M d, Y'),
                    'status' => $rental->rental_status,
                    'monthlyRent' => (float) $rental->monthly_rent,
                    'submittedBy' => $rental->vendor ? $rental->vendor->first_name . ' ' . $rental->vendor->last_name : 'Unknown',
                    'reviewedBy' => null, // Can be added later when review system is implemented
                    'reviewDate' => null,
                    'notes' => $rental->notes,
                ];
            });

        return Inertia::render('Vendor/RentalApplicationForm/RentalApplicationHistory', [
            'vendorData' => $vendorData,
            'stalls' => $stalls,
            'applications' => $applications,
        ]);
    }
}
