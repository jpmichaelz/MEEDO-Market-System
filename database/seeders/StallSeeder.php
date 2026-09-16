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
        $sections = DB::table('sections')
            ->whereIn('section_name', [
                'Eatery',
                'Cafeteria',
                'Tobacco',
                'Grocery',
                'Fancy',
                'Dry Goods',
                'Grinding',
                'Fruit',
                'Vegetable',
                'Salted Fish',
                'Meat',
                'Fish',
                // Keep backward compatibility if old names exist
                'Meat Section',
                'Fish Section',
                'Vegetable Section',
                'Dry Goods Section',
                'Food Court',
                'General Merchandise',
            ])
            ->get();

        $establishments = DB::table('establishments')->get();

        $establishmentMap = [];
        foreach ($establishments as $establishment) {
            $establishmentMap[$establishment->name] = $establishment->id;
        }

        $stallData = [];

        // Public Market stalls (distributed across sections: 20 per section = 120 stalls)
        foreach ($sections as $section) {
            for ($i = 1; $i <= 20; $i++) {
                $stallData[] = [
                    'section_id' => $section->section_id,
                    'establishment_id' => $establishmentMap['public_market'] ?? null,
                    'stall_number' => $this->generateStallNumber($section->section_name, $i),
                    'rental_rate' => $this->getRentalRate($section->section_name),
                    'status' => 'available',
                    'svg_cell_id' => 'market_'.$section->section_id.'_'.$i,
                ];
            }
        }

        // Public Gymnasium stalls (40 stalls)
        if (isset($establishmentMap['public_gymnasium'])) {
            for ($i = 1; $i <= 40; $i++) {
                $stallData[] = [
                    'section_id' => null, // Gymnasium doesn't use sections
                    'establishment_id' => $establishmentMap['public_gymnasium'],
                    'stall_number' => 'GYM-'.str_pad($i, 3, '0', STR_PAD_LEFT),
                    'rental_rate' => 1200.00,
                    'status' => 'available',
                    'svg_cell_id' => 'gym_'.$i,
                ];
            }
        }

        // Bus Terminal stalls (30 stalls)
        if (isset($establishmentMap['bus_terminal'])) {
            for ($i = 1; $i <= 30; $i++) {
                $stallData[] = [
                    'section_id' => null,
                    'establishment_id' => $establishmentMap['bus_terminal'],
                    'stall_number' => 'BT-'.str_pad($i, 3, '0', STR_PAD_LEFT),
                    'rental_rate' => 800.00,
                    'status' => 'available',
                    'svg_cell_id' => 'terminal_'.$i,
                ];
            }
        }

        // Lambago Cafe Barangay 6 stalls (15 stalls)
        if (isset($establishmentMap['lambago_cafe_barangay_6'])) {
            for ($i = 1; $i <= 15; $i++) {
                $stallData[] = [
                    'section_id' => null,
                    'establishment_id' => $establishmentMap['lambago_cafe_barangay_6'],
                    'stall_number' => 'LC6-'.str_pad($i, 2, '0', STR_PAD_LEFT),
                    'rental_rate' => 600.00,
                    'status' => 'available',
                    'svg_cell_id' => 'cafe6_'.$i,
                ];
            }
        }

        // Lambago Cafe Barangay 3 stalls (15 stalls)
        if (isset($establishmentMap['lambago_cafe_barangay_3'])) {
            for ($i = 1; $i <= 15; $i++) {
                $stallData[] = [
                    'section_id' => null,
                    'establishment_id' => $establishmentMap['lambago_cafe_barangay_3'],
                    'stall_number' => 'LC3-'.str_pad($i, 2, '0', STR_PAD_LEFT),
                    'rental_rate' => 600.00,
                    'status' => 'available',
                    'svg_cell_id' => 'cafe3_'.$i,
                ];
            }
        }

        // Seed stalls idempotently without truncating
        foreach ($stallData as $stall) {
            DB::table('stalls')->updateOrInsert(
                [
                    'establishment_id' => $stall['establishment_id'],
                    'section_id' => $stall['section_id'],
                    'stall_number' => $stall['stall_number'],
                ],
                [
                    'rental_rate' => $stall['rental_rate'],
                    'svg_cell_id' => $stall['svg_cell_id'],
                    'updated_at' => now(),
                    'created_at' => now(),
                ]
            );
        }

        $this->command->info('✅ Created/Updated '.count($stallData).' available stalls across all establishments');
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
            'Eatery' => 'EAT',
            'Cafeteria' => 'CAF',
            'Tobacco' => 'TOB',
            'Grocery' => 'GROC',
            'Fancy' => 'FNCY',
            'Dry Goods' => 'DRY',
            'Grinding' => 'GRND',
            'Fruit' => 'FRT',
            'Vegetable' => 'VEG',
            'Salted Fish' => 'SFISH',
            'Meat' => 'MEAT',
            'Fish' => 'FISH',
            // Backward compatibility
            'Meat Section' => 'MEAT',
            'Fish Section' => 'FISH',
            'Vegetable Section' => 'VEG',
            'Dry Goods Section' => 'DRY',
            'Food Court' => 'FC',
            'General Merchandise' => 'GM',
        ];

        $prefix = $prefixes[$sectionName] ?? 'STL';

        return $prefix.'-'.str_pad($number, 3, '0', STR_PAD_LEFT);
    }

    /**
     * Get rental rate based on section.
     */
    private function getRentalRate(string $sectionName): float
    {
        $rates = [
            'Eatery' => 2500.00,
            'Cafeteria' => 2000.00,
            'Tobacco' => 1800.00,
            'Grocery' => 2200.00,
            'Fancy' => 1500.00,
            'Dry Goods' => 1800.00,
            'Grinding' => 1500.00,
            'Fruit' => 1600.00,
            'Vegetable' => 1500.00,
            'Salted Fish' => 1800.00,
            'Meat' => 2500.00,
            'Fish' => 2000.00,
            // Backward compatibility
            'Meat Section' => 2500.00,
            'Fish Section' => 2000.00,
            'Vegetable Section' => 1500.00,
            'Dry Goods Section' => 1800.00,
            'Food Court' => 3000.00,
            'General Merchandise' => 2200.00,
        ];

        return $rates[$sectionName] ?? 2000.00;
    }
}
