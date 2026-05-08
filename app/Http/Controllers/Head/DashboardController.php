<?php

namespace App\Http\Controllers\Head;

use App\Http\Controllers\Controller;
use App\Services\Cache\DashboardCacheService;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index(DashboardCacheService $dashboardCache)
    {
        // Get cached dashboard stats
        $stats = $dashboardCache->getStats();

        // Send to frontend (React)
        return Inertia::render('Head/Dashboard', [
            'stats' => $stats,
        ]);
    }
}
