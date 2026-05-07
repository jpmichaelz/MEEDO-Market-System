<?php

namespace App\Observers;

use App\Models\RentalApplication;
use App\Models\Stall;

class RentalApplicationObserver
{
    /**
     * Handle the RentalApplication "created" event.
     */
    public function created(RentalApplication $rentalApplication): void
    {
        // When a rental application is created, mark the stall as reserved
        if ($rentalApplication->stall) {
            $rentalApplication->stall->update(['status' => 'reserved']);
        }
    }

    /**
     * Handle the RentalApplication "updated" event.
     */
    public function updated(RentalApplication $rentalApplication): void
    {
        // Handle status changes
        if ($rentalApplication->isDirty('application_status') && $rentalApplication->stall) {
            $status = $rentalApplication->application_status;
            
            match ($status) {
                'approved' => $rentalApplication->stall->update(['status' => 'occupied']),
                'rejected' => $rentalApplication->stall->update(['status' => 'available']),
                default => null,
            };
        }
    }

    /**
     * Handle the RentalApplication "deleted" event.
     */
    public function deleted(RentalApplication $rentalApplication): void
    {
        // When a rental application is deleted, mark the stall as available
        if ($rentalApplication->stall) {
            $rentalApplication->stall->update(['status' => 'available']);
        }
    }

    /**
     * Handle the RentalApplication "restored" event.
     */
    public function restored(RentalApplication $rentalApplication): void
    {
        // When a rental application is restored, mark the stall as reserved again
        if ($rentalApplication->stall) {
            $rentalApplication->stall->update(['status' => 'reserved']);
        }
    }

    /**
     * Handle the RentalApplication "force deleted" event.
     */
    public function forceDeleted(RentalApplication $rentalApplication): void
    {
        // When a rental application is force deleted, mark the stall as available
        if ($rentalApplication->stall) {
            $rentalApplication->stall->update(['status' => 'available']);
        }
    }
}
