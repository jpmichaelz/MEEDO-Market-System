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
                'section_name' => 'Eatery',
                'description' => 'Prepared food, meal services, and dining stalls',
            ],
            [
                'section_name' => 'Cafeteria',
                'description' => 'Beverages, refreshments, quick bites, and cafe services',
            ],
            [
                'section_name' => 'Tobacco',
                'description' => 'Tobacco products, cigars, cigarettes, and related retail',
            ],
            [
                'section_name' => 'Grocery',
                'description' => 'Packaged goods, canned items, condiments, and household groceries',
            ],
            [
                'section_name' => 'Fancy',
                'description' => 'Accessories, gift items, novelties, cosmetics, and fashion goods',
            ],
            [
                'section_name' => 'Dry Goods',
                'description' => 'Textiles, dry goods, grains, and general supplies',
            ],
            [
                'section_name' => 'Grinding',
                'description' => 'Grain milling, coconut grating, coffee and spice grinding services',
            ],
            [
                'section_name' => 'Fruit',
                'description' => 'Fresh fruits and seasonal agricultural produce',
            ],
            [
                'section_name' => 'Vegetable',
                'description' => 'Fresh vegetables, root crops, herbs, and leafy greens',
            ],
            [
                'section_name' => 'Salted Fish',
                'description' => 'Dried, salted fish (bulad/daing), and processed seafood',
            ],
            [
                'section_name' => 'Meat',
                'description' => 'Fresh meat, pork, beef, poultry, and processed meats',
            ],
            [
                'section_name' => 'Fish',
                'description' => 'Fresh fish and live/fresh seafood products',
            ],
        ];

        foreach ($sections as $section) {
            DB::table('sections')->updateOrInsert(
                ['section_name' => $section['section_name']],
                [
                    'description' => $section['description'],
                    'updated_at' => now(),
                    'created_at' => now(),
                ]
            );
        }

        $this->command->info('✅ Seeded '.count($sections).' market sections');
    }
}
