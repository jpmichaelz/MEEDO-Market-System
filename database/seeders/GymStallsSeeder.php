<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class GymStallsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // First, create a Gymnasium section
        $gymSection = [
            'section_name' => 'Public Gymnasium',
            'description' => 'Public gymnasium rental stalls',
            'created_at' => now(),
            'updated_at' => now(),
        ];

        // Insert the gym section and get its ID
        $sectionId = DB::table('sections')->insertGetId($gymSection);

        // Create Public Gymnasium stalls (A1-H8)
        $gymStalls = [];
        $rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

        foreach ($rows as $row) {
            for ($col = 1; $col <= 8; $col++) {
                $gymStalls[] = [
                    'section_id' => $sectionId,
                    'stall_number' => $row . $col,
                    'rental_rate' => 1000.00, // Standard gym stall rate
                    'status' => 'available', // All gym stalls start as available
                    'water_meter_id' => null, // Gym stalls don't have water meters
                    'establishment' => 'public_gymnasium',
                    'created_at' => now(),
                    'updated_at' => now(),
                ];
            }
        }

        // Insert all gym stalls
        DB::table('stalls')->insert($gymStalls);

        $this->command->info('✅ Created Public Gymnasium section');
        $this->command->info('✅ Created ' . count($gymStalls) . ' Public Gymnasium stalls');
    }
}
