<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use App\Models\Section;

class GymnasiumStallsFixedSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Find or create the Gymnasium section
        $section = DB::table('sections')->where('section_name', 'Public Gymnasium')->first();
        
        if (!$section) {
            $sectionId = DB::table('sections')->insertGetId([
                'section_name' => 'Public Gymnasium',
                'description' => 'Public gymnasium rental stalls',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        } else {
            $sectionId = $section->section_id;
        }

        // Create stalls GYM-1 to GYM-100 to cover the map range
        $stalls = [];
        for ($i = 1; $i <= 30; $i++) {
            $stallNumber = 'GYM-' . $i;
            
            // Check if exists
            $exists = DB::table('stalls')->where('stall_number', $stallNumber)->exists();
            
            if (!$exists) {
                $stalls[] = [
                    'section_id' => $sectionId,+
                    'stall_number' => $stallNumber,
                    'rental_rate' => 1200.00,
                    'status' => 'available',
                    'establishment' => 'public_gymnasium',
                    'created_at' => now(),
                    'updated_at' => now(),
                ];
            }
        }

        if (!empty($stalls)) {
            DB::table('stalls')->insert($stalls);
            $this->command->info('✅ Created ' . count($stalls) . ' Gymnasium stalls (GYM-1 to GYM-100)');
        } else {
            $this->command->info('ℹ️ Gymnasium stalls already exist.');
        }
    }
}
