<?php

namespace App\Http\Controllers\Vendor\RentalApplication;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use App\Models\Stall;
use App\Models\RentalApplication;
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

    /**S vendor data and available stalls.
     */
    public function __invoke()
    {
        $vendor = $this->vendorProfileService->getAuthenticatedVendor();
        
        // Debug: Log vendor info
        \Log::info('Authenticated Vendor:', [
            'vendor' => $vendor ? $vendor->toArray() : null,
            'vendor_id' => $vendor?->vendor_id,
            'auth_user' => Auth::user()?->toArray(),
            'auth_user_id' => Auth::id()
        ]);
        
        $vendorData = $this->vendorProfileService->formatVendorData($vendor);
        $stalls = $this->stallManagementService->getAvailableStalls();

        // Fetch rental applications for this vendor with eager loading
        $applications = collect();
        if ($vendor) {
            $applications = RentalApplication::with(['stall:stall_id,stall_number,establishment,rental_rate', 'vendor:vendor_id,first_name,last_name'])
                ->where('vendor_id', $vendor->vendor_id)
                ->orderBy('submitted_at', 'desc')
                ->get();
                
            // Debug: Console output all application statuses
            $debugData = [
                'vendor_id' => $vendor->vendor_id,
                'total_count' => $applications->count(),
                'statuses' => $applications->pluck('application_status')->unique()->toArray(),
                'applications' => $applications->map(fn($app) => [
                    'id' => $app->application_id,
                    'status' => $app->application_status,
                    'submitted_at' => $app->submitted_at
                ])->toArray()
            ];
            
            // Log to Laravel file instead of console
            \Log::info('Rental Applications Retrieved:', $debugData);
            
            $applications = $applications->map(fn ($application) => [
                    'id' => (string) $application->application_id,
                    'applicationNumber' => 'APP-' . str_pad($application->application_id, 6, '0', STR_PAD_LEFT),
                    'stallId' => (string) $application->stall_id,
                    'stallNumber' => $application->stall?->stall_number ?? 'Unknown',
                    'stallLocation' => $application->stall?->establishment ? ucfirst(str_replace('_', ' ', $application->stall->establishment)) : 'Unknown',
                    'applicationDate' => $application->submitted_at->format('M d, Y'),
                    'status' => $application->application_status,
                    'monthlyRent' => (float) ($application->stall?->rental_rate ?? 0),
                    'submittedBy' => $application->vendor?->first_name . ' ' . $application->vendor?->last_name ?? 'Unknown',
                    'reviewedBy' => $application->reviewed_by,
                    'reviewDate' => $application->reviewed_at?->format('M d, Y'),
                    'notes' => $application->notes,
                ]);
        }

        return Inertia::render('Vendor/RentalApplicationForm/RentalApplicationHistory', [
            'vendorData' => $vendorData,
            'stalls' => $stalls,
            'applications' => $applications,
        ]);
    }
}
