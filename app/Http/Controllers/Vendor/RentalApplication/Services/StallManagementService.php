<?php

namespace App\Http\Controllers\Vendor\RentalApplication\Services;

use App\Models\Stall;

class StallManagementService
{
    /**
     * Get all stalls with current status for rental application.
     */
    public function getAvailableStalls(): array
    {
        $stalls = Stall::with([
            'establishment',
            'section',
            'stallRentals' => function ($query) {
                $query->where('rental_status', 'pending')->latest('start_date');
            },
        ])->get()
            ->map(function ($stall) {
                $pendingRental = $stall->status === 'reserved'
                    ? $stall->stallRentals->first()
                    : null;
                $depositDueAt = $pendingRental?->security_deposit_due_at;
                $daysLeft = $depositDueAt ? max(0, (int) now()->diffInDays($depositDueAt, false)) : null;

                return [
                    'id' => $stall->stall_id,
                    'name' => $stall->stall_number,
                    'status' => $stall->status,
                    'stall_number' => $stall->stall_number,
                    'establishment' => $stall->establishment?->name,
                    'rental_rate' => $stall->rental_rate,
                    'svg_cell_id' => $stall->svg_cell_id,
                    'available' => $stall->status === 'available',
                    'section_id' => $stall->section_id,
                    'section_name' => $stall->section?->section_name,
                    'deposit_expiry_days' => $daysLeft,
                ];
            })
            ->toArray();

        return $stalls;
    }

    /**
     * Get stall rent price.
     */
    public function getStallRent(string $stallId): float
    {
        $stallNumber = 'GYM-'.$stallId;
        $stall = Stall::where('stall_number', $stallNumber)->first();

        return $stall ? (float) $stall->rental_rate : 0;
    }

    /**
     * Reserve a stall for rental application.
     */
    public function reserveStall(string $stallId): bool
    {
        $stallNumber = 'GYM-'.$stallId;
        $stall = Stall::where('stall_number', $stallNumber)->first();
        if ($stall && $stall->status === 'available') {
            $stall->update(['status' => 'reserved']);

            return true;
        }

        return false;
    }

    /**
     * Check real-time stall availability with race condition protection.
     */
    public function checkRealTimeAvailability(string $stallId): array
    {
        try {
            // Try multiple methods to find the stall
            $stall = Stall::find($stallId);

            if (! $stall) {
                $stallNumber = 'GYM-'.$stallId;
                $stall = Stall::where('stall_number', $stallNumber)->first();
            }

            if (! $stall) {
                $stall = Stall::where('stall_number', $stallId)->first();
            }

            if (! $stall) {
                return [
                    'available' => false,
                    'status' => 'not_found',
                    'message' => 'Stall not found',
                    'stall' => null,
                ];
            }

            // Use database lock to prevent race conditions
            $lockedStall = Stall::with('establishment')->lockForUpdate()->find($stall->stall_id);

            $isAvailable = $lockedStall->status === 'available';

            return [
                'available' => $isAvailable,
                'status' => $lockedStall->status,
                'message' => $isAvailable
                    ? 'Stall is available for renting'
                    : 'This stall is not available for renting. Status: '.$lockedStall->status,
                'stall' => [
                    'id' => $lockedStall->stall_id,
                    'stall_number' => $lockedStall->stall_number,
                    'status' => $lockedStall->status,
                    'rental_rate' => $lockedStall->rental_rate,
                    'establishment' => $lockedStall->establishment?->name,
                ],
            ];

        } catch (\Exception $e) {
            return [
                'available' => false,
                'status' => 'error',
                'message' => 'Error checking stall availability: '.$e->getMessage(),
                'stall' => null,
            ];
        }
    }

    /**
     * Get all stalls with current status for real-time updates.
     */
    public function getAllStallsWithStatus(): array
    {
        return Stall::with('establishment')->get()
            ->map(function ($stall) {
                return [
                    'id' => $stall->stall_id,
                    'name' => $stall->stall_number,
                    'stall_number' => $stall->stall_number,
                    'status' => $stall->status,
                    'establishment' => $stall->establishment?->name,
                    'rental_rate' => $stall->rental_rate,
                    'available' => $stall->status === 'available',
                ];
            })
            ->toArray();
    }
}
