<?php

namespace App\Http\Controllers\Head;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Services\Cache\DashboardCacheService;

class DashboardController extends Controller
{
    public function index(DashboardCacheService $dashboardCache) {
        // Get cached dashboard stats
        $stats = $dashboardCache->getStats();

        // Send to frontend (React)
        return Inertia::render('Head/Dashboard', [
            'stats' => $stats
        ]);
    }
}
