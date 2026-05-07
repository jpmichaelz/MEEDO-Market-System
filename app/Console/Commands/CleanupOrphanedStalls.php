<?php

namespace App\Console\Commands;

use App\Models\Stall;
use App\Models\RentalApplication;
use App\Models\StallRental;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class CleanupOrphanedStalls extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'stalls:cleanup-orphaned';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Clean up orphaned stalls and fix inconsistent stall statuses';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $this->info('Starting stall cleanup...');

        $fixedCount = 0;

        // Fix stalls marked as reserved but have no rental applications
        $reservedWithoutApplications = Stall::where('status', 'reserved')
            ->whereNotIn('stall_id', function ($query) {
                $query->select('stall_id')->from('rental_applications');
            })
            ->get();

        foreach ($reservedWithoutApplications as $stall) {
            $stall->update(['status' => 'available']);
            $this->line("Updated stall {$stall->stall_number} (ID: {$stall->stall_id}) from reserved to available");
            $fixedCount++;
        }

        // Fix stalls marked as occupied but have no active rentals
        $occupiedWithoutRentals = Stall::where('status', 'occupied')
            ->whereNotIn('stall_id', function ($query) {
                $query->select('stall_id')
                    ->from('stall_rentals')
                    ->where('rental_status', 'active')
                    ->where('end_date', '>=', now());
            })
            ->get();

        foreach ($occupiedWithoutRentals as $stall) {
            // Check if there's an approved application (should be occupied)
            $hasApprovedApplication = RentalApplication::where('stall_id', $stall->stall_id)
                ->where('application_status', 'approved')
                ->exists();

            if ($hasApprovedApplication) {
                $this->line("Stall {$stall->stall_number} (ID: {$stall->stall_id}) has approved app but no active rental - keeping as occupied");
            } else {
                $stall->update(['status' => 'available']);
                $this->line("Updated stall {$stall->stall_number} (ID: {$stall->stall_id}) from occupied to available");
                $fixedCount++;
            }
        }

        // Fix stalls with active rentals but not marked as occupied
        $activeRentalsNotOccupied = DB::table('stall_rentals')
            ->join('stalls', 'stall_rentals.stall_id', '=', 'stalls.stall_id')
            ->where('stall_rentals.rental_status', 'active')
            ->where('stall_rentals.end_date', '>=', now())
            ->where('stalls.status', '!=', 'occupied')
            ->get(['stalls.stall_id', 'stalls.stall_number', 'stalls.status']);

        foreach ($activeRentalsNotOccupied as $stall) {
            Stall::find($stall->stall_id)->update(['status' => 'occupied']);
            $this->line("Updated stall {$stall->stall_number} (ID: {$stall->stall_id}) from {$stall->status} to occupied (has active rental)");
            $fixedCount++;
        }

        // Fix stalls with pending applications but not marked as reserved
        $pendingAppsNotReserved = DB::table('rental_applications')
            ->join('stalls', 'rental_applications.stall_id', '=', 'stalls.stall_id')
            ->whereIn('rental_applications.application_status', ['pending', 'under_review'])
            ->where('stalls.status', '!=', 'reserved')
            ->where('stalls.status', '!=', 'occupied') // Don't override occupied stalls
            ->get(['stalls.stall_id', 'stalls.stall_number', 'stalls.status']);

        foreach ($pendingAppsNotReserved as $stall) {
            Stall::find($stall->stall_id)->update(['status' => 'reserved']);
            $this->line("Updated stall {$stall->stall_number} (ID: {$stall->stall_id}) from {$stall->status} to reserved (has pending application)");
            $fixedCount++;
        }

        $this->info("Stall cleanup completed. Fixed {$fixedCount} stalls.");
        return 0;
    }
}
