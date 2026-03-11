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
                    'stall_number' => $stall->stall_number,
                    'establishment' => $stall->establishment,
                    'rental_rate' => $stall->rental_rate,
                ];
            })
            ->toArray();
    }

    /**
     * Get stall rent price.
     */
    public function getStallRent(string $stallId): float
    {
        $stallNumber = 'GYM-' . $stallId;
        $stall = Stall::where('stall_number', $stallNumber)->first();
        return $stall ? (float) $stall->rental_rate : 0;
    }

    /**
     * Reserve a stall for rental application.
     */
    public function reserveStall(string $stallId): bool
    {
        $stallNumber = 'GYM-' . $stallId;
        $stall = Stall::where('stall_number', $stallNumber)->first();
        if ($stall && $stall->status === 'available') {
            $stall->update(['status' => 'reserved']);
            return true;
        }
        return false;
    }
}
