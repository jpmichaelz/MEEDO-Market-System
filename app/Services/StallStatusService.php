<?php

namespace App\Services;

use App\Models\Stall;
use App\Models\RentalApplication;
use App\Models\StallRental;
use Illuminate\Support\Facades\DB;

class StallStatusService
{
    /**
     * Get the correct status for a stall based on its current data
     */
    public static function getCorrectStatus(Stall $stall): string
    {
        // Check if there's an active rental (highest priority)
        $hasActiveRental = StallRental::where('stall_id', $stall->stall_id)
            ->where('rental_status', 'active')
            ->where('end_date', '>=', now())
            ->exists();

        if ($hasActiveRental) {
            return 'occupied';
        }

        // Check if there's an approved application
        $hasApprovedApplication = RentalApplication::where('stall_id', $stall->stall_id)
            ->where('application_status', 'approved')
            ->exists();

        if ($hasApprovedApplication) {
            return 'occupied';
        }

        // Check if there's a pending/under_review application
        $hasPendingApplication = RentalApplication::where('stall_id', $stall->stall_id)
            ->whereIn('application_status', ['pending', 'under_review'])
            ->exists();

        if ($hasPendingApplication) {
            return 'reserved';
        }

        // Check if under maintenance
        if ($stall->status === 'maintenance') {
            return 'maintenance';
        }

        return 'available';
    }

    /**
     * Update stall status based on current data
     */
    public static function updateStallStatus(Stall $stall): bool
    {
        $correctStatus = self::getCorrectStatus($stall);
        
        if ($stall->status !== $correctStatus) {
            $stall->update(['status' => $correctStatus]);
            return true;
        }
        
        return false;
    }

    /**
     * Get stalls with corrected statuses (for display purposes)
     */
    public static function getStallsWithCorrectStatus()
    {
        return Stall::all()->map(function ($stall) {
            $correctStatus = self::getCorrectStatus($stall);
            $stall->correct_status = $correctStatus;
            $stall->status_is_correct = $stall->status === $correctStatus;
            return $stall;
        });
    }
}
