<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Stall;
use App\Models\Establishment;
use Illuminate\Support\Facades\DB;

class UpdateStallEstablishmentIdsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Get all establishments
        $establishments = Establishment::all()->keyBy('name');
        
        // Update existing stalls to have proper establishment_id based on their establishment enum value
        Stall::chunk(100, function ($stalls) use ($establishments) {
            foreach ($stalls as $stall) {
                if ($stall->establishment && isset($establishments[$stall->establishment])) {
                    $stall->update([
                        'establishment_id' => $establishments[$stall->establishment]->id
                    ]);
                }   
            }
        });
        
        $this->command->info('Updated stall establishment_id values based on establishment enum field.');
    }
}
