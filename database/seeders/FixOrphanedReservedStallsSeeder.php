<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class FixOrphanedReservedStallsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Update stalls that are marked as reserved but have no rental applications
        $updated = DB::table('stalls')
            ->where('status', 'reserved')
            ->whereNotIn('stall_id', function ($query) {
                $query->select('stall_id')
                    ->from('rental_applications');
            })
            ->update(['status' => 'available']);

        $this->command->info("Updated {$updated} orphaned reserved stalls to 'available' status.");
    }
}
