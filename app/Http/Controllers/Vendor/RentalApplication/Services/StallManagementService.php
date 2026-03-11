<?php

namespace App\Http\Controllers\Vendor\RentalApplication\Services;

use App\Models\Stall;

class StallManagementService
{
    /**
     * Get available stalls for rental application.
     */
    public function getAvailableStalls(): array
    {
        return Stall::where('status', 'available')
            ->get()
            ->map(function ($stall) {
                return [
                    'id' => $stall->stall_id,
                    'name' => $stall->stall_number,
                    'status' => $stall->status,
                ];
            })
            ->toArray();
    }

    /**
     * Get stall rent price.
     */
    public function getStallRent(string $stallId): float
    {
        $stall = Stall::find($stallId);
        return $stall ? $stall->monthly_rent : 0;
    }

    /**
     * Reserve a stall for rental application.
     */
    public function reserveStall(string $stallId): bool
    {
        $stall = Stall::find($stallId);
        if ($stall && $stall->status === 'available') {
            $stall->update(['status' => 'reserved']);
            return true;
        }
        return false;
    }
}
