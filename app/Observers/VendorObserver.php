<?php

namespace App\Observers;

use App\Models\Vendor;
use App\Services\NavigationBadgeService;

class VendorObserver
{
    /**
     * Handle the Vendor "saved" event.
     */
    public function saved(Vendor $vendor): void
    {
        $this->clearBadgeCache();
    }

    /**
     * Handle the Vendor "deleted" event.
     */
    public function deleted(Vendor $vendor): void
    {
        $this->clearBadgeCache();
    }

    /**
     * Handle the Vendor "restored" event.
     */
    public function restored(Vendor $vendor): void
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
            'head',
        ]);
    }
}
