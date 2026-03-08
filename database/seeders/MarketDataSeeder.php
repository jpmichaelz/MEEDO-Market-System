<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class MarketDataSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Disable foreign key checks temporarily
        DB::statement('SET FOREIGN_KEY_CHECKS=0;');
        
        // Clear existing data
        DB::table('water_billing')->truncate();
        DB::table('rental_payments')->truncate();
        DB::table('stall_rentals')->truncate();
        DB::table('stalls')->truncate();
        DB::table('sections')->truncate();
        
        // Re-enable foreign key checks
        DB::statement('SET FOREIGN_KEY_CHECKS=1;');

        // 1. Create Market Sections
        $sections = [
            ['section_name' => 'Meat Section', 'description' => 'Fresh meat and poultry products'],
            ['section_name' => 'Fish Section', 'description' => 'Fresh and processed seafood'],
            ['section_name' => 'Dried Fish Section', 'description' => 'Dried and salted fish products'],
            ['section_name' => 'Grocery Section', 'description' => 'Grocery items and household products'],
            ['section_name' => 'Vegetable Section', 'description' => 'Fresh vegetables and produce'],
            ['section_name' => 'Fruit Section', 'description' => 'Fresh fruits and seasonal produce'],
        ];

        foreach ($sections as $section) {
            DB::table('sections')->insert($section + [
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        // 2. Create Stalls (400+ stalls across sections)
        $sectionIds = DB::table('sections')->pluck('section_id');
        $stallCounter = 1;
        
        foreach ($sectionIds as $sectionId) {
            $stallsPerSection = $sectionId == 1 ? 80 : 60; // Meat section has more stalls
            
            for ($i = 1; $i <= $stallsPerSection; $i++) {
                DB::table('stalls')->insert([
                    'section_id' => $sectionId,
                    'stall_number' => $this->generateStallNumber($sectionId, $i),
                    'rental_rate' => $this->getRentalRate($sectionId),
                    'status' => $i <= 40 ? 'occupied' : 'available', // First 40 stalls are occupied
                    'water_meter_id' => 'WM-' . str_pad($stallCounter, 4, '0', STR_PAD_LEFT),
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
                $stallCounter++;
            }
        }

        $this->command->info('✅ Created ' . DB::table('sections')->count() . ' sections');
        $this->command->info('✅ Created ' . DB::table('stalls')->count() . ' stalls');
    }

    private function generateStallNumber($sectionId, $stallNum): string
    {
        $sectionPrefixes = [
            1 => 'MEAT',   // Meat Section
            2 => 'FISH',   // Fish Section  
            3 => 'DRY',    // Dried Fish Section
            4 => 'GROC',   // Grocery Section
            5 => 'VEG',    // Vegetable Section
            6 => 'FRUIT',  // Fruit Section
        ];
        
        $prefix = $sectionPrefixes[$sectionId] ?? 'STALL';
        return $prefix . '-' . str_pad($stallNum, 3, '0', STR_PAD_LEFT);
    }

    private function getRentalRate($sectionId): float
    {
        $rates = [
            1 => 2500.00, // Meat Section - higher rate
            2 => 2000.00, // Fish Section
            3 => 1800.00, // Dried Fish Section
            4 => 3000.00, // Grocery Section - highest rate
            5 => 1500.00, // Vegetable Section
            6 => 1600.00, // Fruit Section
        ];
        
        return $rates[$sectionId] ?? 2000.00;
    }
}
