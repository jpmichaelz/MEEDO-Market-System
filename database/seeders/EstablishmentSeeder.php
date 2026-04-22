<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class EstablishmentSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $establishments = [
            ['name' => 'public_market'],
            ['name' => 'public_gymnasium'],
            ['name' => 'bus_terminal'],
            ['name' => 'lambago_cafe_barangay_6'],
            ['name' => 'lambago_cafe_barangay_3'],
        ];

        DB::table('establishments')->insert($establishments);
    }
}
