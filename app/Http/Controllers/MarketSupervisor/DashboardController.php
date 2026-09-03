<?php

namespace App\Http\Controllers\MarketSupervisor;

use App\Http\Controllers\Controller;
use App\Models\RentalApplication;
use App\Models\StallRental;
use App\Models\Vendor;
use App\Services\Cache\DashboardCacheService;
use Illuminate\Support\Collection;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index(DashboardCacheService $dashboardCache)
    {
        return Inertia::render('Market-Supervisor/Dashboard', [
            'stats' => fn () => $dashboardCache->getStats(),
            'pendingApplications' => fn () => $this->getPendingApplications(),
        ]);
    }

    /**
     * Get consolidated pending rental, LOI, and contract termination applications.
     */
    private function getPendingApplications(): Collection
    {
        // Get stall IDs that have multiple active/pending applications (Stall Conflict)
        $conflictingStallCounts = RentalApplication::whereIn('application_status', ['pending', 'submitted', 'under_review'])
            ->selectRaw('stall_id, COUNT(application_id) as total')
            ->groupBy('stall_id')
            ->havingRaw('COUNT(application_id) > 1')
            ->pluck('total', 'stall_id')
            ->toArray();

        // Get pending rental applications (limit 6)
        $pendingApplications = RentalApplication::with(['vendor', 'stall.establishment'])
            ->whereIn('application_status', ['pending', 'submitted', 'under_review'])
            ->orderBy('submitted_at', 'desc')
            ->limit(6)
            ->get()
            ->map(function ($application) use ($conflictingStallCounts) {
                $competingCount = $conflictingStallCounts[$application->stall_id] ?? 1;

                return [
                    'application_id' => $application->application_id,
                    'application_type' => 'rental',
                    'application_status' => $application->application_status,
                    'submitted_at' => $application->submitted_at ? $application->submitted_at->format('M d, Y') : 'N/A',
                    'raw_submitted_at' => $application->submitted_at,
                    'vendor_name' => $application->vendor ? ($application->vendor->first_name.' '.$application->vendor->last_name) : 'N/A',
                    'stall_number' => $application->stall?->stall_number ?? 'N/A',
                    'stall_establishment' => $application->stall?->establishment?->name ?? 'N/A',
                    'has_conflict' => $competingCount > 1,
                    'competing_count' => $competingCount,
                ];
            });

        // Get vendors with pending LOI status (limit 4)
        $pendingLois = Vendor::with(['letterOfIntent'])
            ->whereHas('letterOfIntent', function ($query) {
                $query->whereNull('reviewed_by')
                    ->whereNull('review_date');
            })
            ->orderBy('created_at', 'desc')
            ->limit(4)
            ->get()
            ->map(function ($vendor) {
                return [
                    'application_id' => $vendor->vendor_id,
                    'application_type' => 'loi',
                    'application_status' => 'pending',
                    'submitted_at' => $vendor->created_at ? $vendor->created_at->format('M d, Y') : 'N/A',
                    'raw_submitted_at' => $vendor->created_at,
                    'vendor_name' => $vendor->first_name.' '.$vendor->last_name,
                    'stall_number' => 'N/A',
                    'stall_establishment' => 'Letter of Intent',
                    'has_conflict' => false,
                    'competing_count' => 1,
                ];
            });

        // Get pending contract termination requests (limit 4)
        $pendingTerminations = StallRental::with(['vendor.user', 'stall.establishment'])
            ->where('termination_request_status', 'pending')
            ->orderBy('termination_requested_at', 'desc')
            ->limit(4)
            ->get()
            ->map(function (StallRental $rental) {
                $vendorName = trim(($rental->vendor?->first_name ?? '').' '.($rental->vendor?->last_name ?? ''))
                    ?: ($rental->vendor?->user?->name ?? 'Vendor');

                $submittedDate = $rental->termination_requested_at ?? $rental->updated_at;

                return [
                    'application_id' => $rental->rental_id,
                    'application_type' => 'contract_termination',
                    'application_status' => 'pending',
                    'submitted_at' => $submittedDate ? $submittedDate->format('M d, Y') : 'N/A',
                    'raw_submitted_at' => $submittedDate,
                    'vendor_name' => $vendorName,
                    'stall_number' => $rental->stall?->stall_number ?? 'N/A',
                    'stall_establishment' => $rental->stall?->establishment?->name ?? 'N/A',
                    'has_conflict' => false,
                    'competing_count' => 1,
                    'termination_reason' => $rental->termination_reason ?? 'voluntary',
                ];
            });

        return $pendingApplications
            ->concat($pendingLois)
            ->concat($pendingTerminations)
            ->sortByDesc('raw_submitted_at')
            ->values();
    }
}
