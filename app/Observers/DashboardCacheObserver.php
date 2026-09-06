<?php

namespace App\Observers;

use App\Services\Analytics\MarketAnalyticsService;
use App\Services\Cache\DashboardCacheService;
use Illuminate\Support\Facades\App;

class DashboardCacheObserver
{
    public function saved($model): void
    {
        App::make(DashboardCacheService::class)->clear();
        App::make(MarketAnalyticsService::class)->clearCache();
    }

    public function deleted($model): void
    {
        App::make(DashboardCacheService::class)->clear();
        App::make(MarketAnalyticsService::class)->clearCache();
    }
}
