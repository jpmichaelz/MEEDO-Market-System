<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class StallSeeder extends Seeder
{
    /**
     * Run the database seeds.
     * 
     * Creates realistic stalls across different sections and establishments.
     * Each establishment has appropriate stall types and rental rates.
     * 
     * Distribution:
     * - Public Market: 120 stalls (20 per section)
     * - Public Gymnasium: 40 stalls
     * - Bus Terminal: 30 stalls
     * - Lambago Cafe Barangay 6: 15 stalls
     * - Lambago Cafe Barangay 3: 15 stalls
     */
    public function run(): void
    {
        $sections = DB::table('sections')->get();
        $establishments = DB::table('establishments')->get();
        
        $establishmentMap = [];
        foreach ($establishments as $establishment) {
            $establishmentMap[$establishment->name] = $establishment->id;
        }

        $stallData = [];

        // Public Market stalls (distributed across sections)
        foreach ($sections as $section) {
            for ($i = 1; $i <= 20; $i++) {
                $stallData[] = [
                    'section_id' => $section->section_id,
                    'establishment_id' => $establishmentMap['public_market'],
                    'stall_number' => $this->generateStallNumber($section->section_name, $i),
                    'rental_rate' => $this->getRentalRate($section->section_name),
                    'status' => $this->getStallStatus($i),
                    'establishment' => 'public_market',
                    'svg_cell_id' => 'market_'.$section->section_id.'_'.$i,
                ];
            }
        }

        // Public Gymnasium stalls
        for ($i = 1; $i <= 40; $i++) {
            $stallData[] = [
                'section_id' => null, // Gymnasium doesn't use sections
                'establishment_id' => $establishmentMap['public_gymnasium'],
                'stall_number' => 'GYM-' . str_pad($i, 3, '0', STR_PAD_LEFT),
                'rental_rate' => 1200.00,
                'status' => $this->getStallStatus($i),
                'establishment' => 'public_gymnasium',
                'svg_cell_id' => 'gym_'.$i,
            ];
        }

        // Bus Terminal stalls
        for ($i = 1; $i <= 30; $i++) {
            $stallData[] = [
                'section_id' => null,
                'establishment_id' => $establishmentMap['bus_terminal'],
                'stall_number' => 'BT-' . str_pad($i, 3, '0', STR_PAD_LEFT),
                'rental_rate' => 800.00,
                'status' => $this->getStallStatus($i),
                'establishment' => 'bus_terminal',
                'svg_cell_id' => 'terminal_'.$i,
            ];
        }

        // Lambago Cafe Barangay 6 stalls
        for ($i = 1; $i <= 15; $i++) {
            $stallData[] = [
                'section_id' => null,
                'establishment_id' => $establishmentMap['lambago_cafe_barangay_6'],
                'stall_number' => 'LC6-' . str_pad($i, 2, '0', STR_PAD_LEFT),
                'rental_rate' => 600.00,
                'status' => $this->getStallStatus($i, 15),
                'establishment' => 'lambago_cafe_barangay_6',
                'svg_cell_id' => 'cafe6_'.$i,
            ];
        }

        // Lambago Cafe Barangay 3 stalls
        for ($i = 1; $i <= 15; $i++) {
            $stallData[] = [
                'section_id' => null,
                'establishment_id' => $establishmentMap['lambago_cafe_barangay_3'],
                'stall_number' => 'LC3-' . str_pad($i, 2, '0', STR_PAD_LEFT),
                'rental_rate' => 600.00,
                'status' => $this->getStallStatus($i, 15),
                'establishment' => 'lambago_cafe_barangay_3',
                'svg_cell_id' => 'cafe3_'.$i,
            ];
        }

        // Insert all stalls
        foreach ($stallData as $stall) {
            DB::table('stalls')->insert($stall + [
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        $this->command->info('✅ Created '.count($stallData).' stalls across all establishments');
        $this->command->info('   - Public Market: 120 stalls');
        $this->command->info('   - Public Gymnasium: 40 stalls');
        $this->command->info('   - Bus Terminal: 30 stalls');
        $this->command->info('   - Lambago Cafe Barangay 6: 15 stalls');
        $this->command->info('   - Lambago Cafe Barangay 3: 15 stalls');
    }

    /**
     * Generate stall number based on section.
     */
    private function generateStallNumber(string $sectionName, int $number): string
    {
        $prefixes = [
            'Meat Section' => 'MEAT',
            'Fish Section' => 'FISH',
            'Vegetable Section' => 'VEG',
            'Dry Goods Section' => 'DRY',
            'Food Court' => 'FC',
            'General Merchandise' => 'GM',
        ];

        $prefix = $prefixes[$sectionName] ?? 'STL';
        return $prefix . '-' . str_pad($number, 3, '0', STR_PAD_LEFT);
    }

    /**
     * Get rental rate based on section.
     */
    private function getRentalRate(string $sectionName): float
    {
        $rates = [
            'Meat Section' => 2500.00,
            'Fish Section' => 2000.00,
            'Vegetable Section' => 1500.00,
            'Dry Goods Section' => 1800.00,
            'Food Court' => 3000.00,
            'General Merchandise' => 2200.00,
        ];

        return $rates[$sectionName] ?? 2000.00;
    }

    /**
     * Get stall status with realistic distribution.
     * 60% available, 30% occupied, 5% maintenance, 5% reserved
     */
    private function getStallStatus(int $position, int $total = 20): string
    {
        $percentage = ($position / $total) * 100;
        
        if ($percentage <= 60) {
            return 'available';
        } elseif ($percentage <= 90) {
            return 'occupied';
        } elseif ($percentage <= 95) {
            return 'maintenance';
        } else {
            return 'reserved';
        }
    }
}
