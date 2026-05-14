<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class SectionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * Creates realistic market sections with proper descriptions.
     * Each section is designed to accommodate different types of vendors
     * and has appropriate rental rate categories.
     */
    public function run(): void
    {
        $sections = [
            [
                'section_name' => 'Meat Section',
                'description' => 'Fresh meat, poultry, and processed meat products',
            ],
            [
                'section_name' => 'Fish Section',
                'description' => 'Fresh and processed seafood products',
            ],
            [
                'section_name' => 'Vegetable Section',
                'description' => 'Fresh vegetables, fruits, and agricultural produce',
            ],
            [
                'section_name' => 'Dry Goods Section',
                'description' => 'Dry goods, spices, grains, and cooking ingredients',
            ],
            [
                'section_name' => 'Food Court',
                'description' => 'Prepared food, beverages, and dining services',
            ],
            [
                'section_name' => 'General Merchandise',
                'description' => 'Household items, clothing, and general supplies',
            ],
        ];

        foreach ($sections as $section) {
            DB::table('sections')->insert($section + [
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        $this->command->info('✅ Created ' . count($sections) . ' market sections');
    }
}
