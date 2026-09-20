<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class EstablishmentSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * Creates establishment records matching the migration schema enum values.
     * These are the exact values defined in the establishments table migration.
     */
    public function run(): void
    {
        $establishments = [
            ['name' => 'public_market'],
            ['name' => 'public_gymnasium'],
            ['name' => 'bus_terminal'],
            ['name' => 'lambago_cafe_barangay_6'],
            ['name' => 'lambago_cafe_barangay_3'],
            ['name' => 'memory_square'],
        ];

        foreach ($establishments as $establishment) {
            DB::table('establishments')->updateOrInsert(
                ['name' => $establishment['name']],
                [
                    'created_at' => now(),
                    'updated_at' => now(),
                ]
            );
        }

        $this->command->info('✅ Seeded '.count($establishments).' establishments');
    }
}
