<?php

namespace App\Http\Controllers\MarketSupervisor;

use App\Http\Controllers\Controller;
use App\Models\RentalApplication;
use App\Models\Vendor;
use App\Services\Cache\DashboardCacheService;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index(DashboardCacheService $dashboardCache)
    {
        // Get cached dashboard stats
        $stats = $dashboardCache->getStats();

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
                    'submitted_at' => $application->submitted_at->format('M d, Y'),
                    'vendor_name' => $application->vendor->first_name.' '.$application->vendor->last_name,
                    'stall_number' => $application->stall->stall_number,
                    'stall_establishment' => $application->stall->establishment->name ?? 'N/A',
                    'has_conflict' => $competingCount > 1,
                    'competing_count' => $competingCount,
                ];
            });

        // Get vendors with pending LOI status (limit 4)
        $pendingLois = Vendor::with(['user', 'letterOfIntent'])
            ->whereHas('letterOfIntent', function ($query) {
                $query->whereNull('reviewed_by')  // LOI hasn't been reviewed yet
                    ->whereNull('review_date');  // Also ensure review_date is null
            })
            ->orderBy('created_at', 'desc')
            ->limit(4)
            ->get()
            ->map(function ($vendor) {
                return [
                    'application_id' => $vendor->vendor_id,
                    'application_type' => 'loi',
                    'application_status' => 'pending',
                    'submitted_at' => $vendor->created_at->format('M d, Y'),
                    'vendor_name' => $vendor->first_name.' '.$vendor->last_name,
                    'stall_number' => 'N/A',
                    'stall_establishment' => 'Letter of Intent',
                    'has_conflict' => false,
                    'competing_count' => 1,
                ];
            });

        // Combine both rental and LOI applications
        $allPendingApplications = $pendingApplications->concat($pendingLois)
            ->sortByDesc('submitted_at')
            ->values();

        // Send to frontend (React) using Inertia v2 Defer
        return Inertia::render('Market-Supervisor/Dashboard', [
            'stats' => Inertia::defer(fn () => $stats),
            'pendingApplications' => Inertia::defer(fn () => $allPendingApplications),
        ]);
    }
}
