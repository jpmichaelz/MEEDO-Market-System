<?php

namespace App\Observers;

use App\Models\RentalBill;
use App\Services\NavigationBadgeService;

class RentalBillObserver
{
    /**
     * Handle the RentalBill "saved" event.
     */
    public function saved(RentalBill $rentalBill): void
    {
        $this->clearBadgeCache();
    }

    /**
     * Handle the RentalBill "deleted" event.
     */
    public function deleted(RentalBill $rentalBill): void
    {
        $this->clearBadgeCache();
    }

    /**
     * Handle the RentalBill "restored" event.
     */
    public function restored(RentalBill $rentalBill): void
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
            'revenue_clerk_collector',
            'rcc',
        ]);
    }
}
