<?php

namespace App\Http\Controllers\Vendor\RentalApplication;

use App\Http\Controllers\Controller;
use App\Http\Controllers\Vendor\RentalApplication\Services\StallManagementService;
use App\Http\Controllers\Vendor\RentalApplication\Services\VendorProfileService;
use App\Models\RentalApplication;
use App\Models\Vendor;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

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
     * Show vendor data and available stalls.
     */
    public function __invoke()
    {
        $vendor = $this->vendorProfileService->getAuthenticatedVendor();

        $vendorData = $this->vendorProfileService->formatVendorData($vendor);
        $stalls = $this->stallManagementService->getAvailableStalls();

        // Fetch rental applications for this vendor with eager loading
        $applications = collect();
        if ($vendor) {
            $applications = RentalApplication::with(['stall:stall_id,stall_number,establishment_id,rental_rate', 'stall.establishment:id,name', 'vendor:vendor_id,first_name,last_name'])
                ->where('vendor_id', $vendor->vendor_id)
                ->orderBy('submitted_at', 'desc')
                ->get()
                ->map(fn ($application) => [
                    'id' => (string) $application->application_id,
                    'applicationNumber' => 'APP-'.str_pad($application->application_id, 6, '0', STR_PAD_LEFT),
                    'stallId' => (string) $application->stall_id,
                    'stallNumber' => $application->stall?->stall_number ?? 'Unknown',
                    'stallLocation' => $application->stall?->establishment?->name ? ucfirst(str_replace('_', ' ', $application->stall->establishment->name)) : 'Unknown',
                    'applicationDate' => $application->submitted_at->format('M d, Y'),
                    'status' => $application->application_status,
                    'monthlyRent' => (float) ($application->stall?->rental_rate ?? 0),
                    'submittedBy' => $application->vendor ? ($application->vendor->first_name.' '.$application->vendor->last_name) : 'Unknown',
                    'reviewedBy' => $application->reviewed_by,
                    'reviewDate' => $application->reviewed_at?->format('M d, Y'),
                    'rejection_reason' => $application->rejection_reason,
                    'notes' => $application->notes,
                ]);
        }

        return Inertia::render('Vendor/RentalApplicationForm/index', [
            'vendorData' => $vendorData,
            'stalls' => $stalls,
            'applications' => $applications,
        ]);
    }
}
