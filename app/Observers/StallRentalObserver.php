<?php

namespace App\Observers;

use App\Models\MaintenanceTicket;
use App\Models\Stall;
use App\Models\StallRental;
use App\Services\Cache\ReferenceDataCacheService;

class StallRentalObserver
{
    /**
     * Handle the StallRental "created" event.
     */
    public function created(StallRental $stallRental): void
    {
        if ($stallRental->rental_status === 'active' && $stallRental->stall) {
            $stallRental->stall->update(['status' => 'occupied']);
        }
    }

    /**
     * Handle the StallRental "updated" event.
     */
    public function updated(StallRental $stallRental): void
    {
        if ($stallRental->isDirty('rental_status') && $stallRental->stall) {
            if ($stallRental->rental_status === 'active') {
                $stallRental->stall->update(['status' => 'occupied']);
            } else {
                $this->checkAndMarkStallAvailable($stallRental->stall);
            }
        }
    }

    /**
     * Handle the StallRental "deleted" event.
     */
    public function deleted(StallRental $stallRental): void
    {
        if ($stallRental->stall) {
            $this->checkAndMarkStallAvailable($stallRental->stall);
        }
    }

    /**
     * Handle the StallRental "restored" event.
     */
    public function restored(StallRental $stallRental): void
    {
        if ($stallRental->rental_status === 'active' && $stallRental->stall) {
            $stallRental->stall->update(['status' => 'occupied']);
        }
    }

    /**
     * Check if a stall should be marked as available (no active rentals and no open maintenance tickets).
     */
    protected function checkAndMarkStallAvailable(Stall $stall): void
    {
        // Guard: If stall has open maintenance tickets or is marked as maintenance, do not reset to available
        $hasOpenMaintenance = MaintenanceTicket::where('stall_id', $stall->stall_id)
            ->whereIn('status', ['pending', 'in_progress'])
            ->exists();

        if ($hasOpenMaintenance || $stall->status === 'maintenance') {
            if ($stall->status !== 'maintenance') {
                $stall->update(['status' => 'maintenance']);
            }
            app(ReferenceDataCacheService::class)->clearStallMapping();

            return;
        }

        $hasActiveRental = StallRental::where('stall_id', $stall->stall_id)
            ->where('rental_status', 'active')
            ->where('end_date', '>=', now())
            ->exists();

        if (! $hasActiveRental) {
            $stall->update(['status' => 'available']);
        }

        app(ReferenceDataCacheService::class)->clearStallMapping();
    }
}
