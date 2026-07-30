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

        // Get pending rental applications (limit 4)
        $pendingApplications = RentalApplication::with(['vendor', 'stall.establishment'])
            ->whereIn('application_status', ['pending', 'submitted', 'under_review'])
            ->orderBy('submitted_at', 'desc')
            ->limit(4)
            ->get()
            ->map(function ($application) {
                return [
                    'application_id' => $application->application_id,
                    'application_type' => 'rental',
                    'application_status' => $application->application_status,
                    'submitted_at' => $application->submitted_at->format('M d, Y'),
                    'vendor_name' => $application->vendor->first_name.' '.$application->vendor->last_name,
                    'stall_number' => $application->stall->stall_number,
                    'stall_establishment' => $application->stall->establishment->name ?? 'N/A',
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
