<?php

namespace App\Observers;

use App\Models\RentalBill;
use App\Services\Cache\ReferenceDataCacheService;
use App\Services\NavigationBadgeService;

class RentalBillObserver
{
    /**
     * Handle the RentalBill "saved" event.
     */
    public function saved(RentalBill $rentalBill): void
    {
        $this->clearBadgeCache();
        app(ReferenceDataCacheService::class)->clearStallMapping();
    }

    /**
     * Handle the RentalBill "deleted" event.
     */
    public function deleted(RentalBill $rentalBill): void
    {
        $this->clearBadgeCache();
        app(ReferenceDataCacheService::class)->clearStallMapping();
    }

    /**
     * Handle the RentalBill "restored" event.
     */
    public function restored(RentalBill $rentalBill): void
    {
        $this->clearBadgeCache();
        app(ReferenceDataCacheService::class)->clearStallMapping();
    }

    /**
     * Clear cached navigation badges for relevant roles.
     */
    protected function clearBadgeCache(): void
    {
        app(NavigationBadgeService::class)->clearCacheForRoles([
            'market_supervisor',
            'supervisor',
            'revenue_clerk_collector',
            'rcc',
        ]);
    }
}
