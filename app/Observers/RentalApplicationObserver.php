<?php

namespace App\Observers;

use App\Models\RentalApplication;
use App\Services\Cache\ReferenceDataCacheService;
use App\Services\NavigationBadgeService;

class RentalApplicationObserver
{
    /**
     * Handle the RentalApplication "saved" event.
     */
    public function saved(RentalApplication $rentalApplication): void
    {
        $this->clearBadgeCache();
        app(ReferenceDataCacheService::class)->clearStallMapping();
    }

    /**
     * Handle the RentalApplication "deleted" event.
     */
    public function deleted(RentalApplication $rentalApplication): void
    {
        $this->clearBadgeCache();
        app(ReferenceDataCacheService::class)->clearStallMapping();
    }

    /**
     * Handle the RentalApplication "restored" event.
     */
    public function restored(RentalApplication $rentalApplication): void
    {
        $this->clearBadgeCache();
    }

    /**
     * Clear cached navigation badges for relevant roles.
     */
    protected function clearBadgeCache(): void
    {
        app(NavigationBadgeService::class)->clearCacheForRoles([
            'market_supervisor',
            'supervisor',
        ]);
    }
}
