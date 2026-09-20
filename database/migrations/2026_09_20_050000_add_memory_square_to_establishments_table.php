<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 1. Expand the establishment enum to include memory_square (MySQL/MariaDB only, SQLite handles enums as text)
        if (in_array(DB::getDriverName(), ['mysql', 'mariadb'])) {
            DB::statement("ALTER TABLE establishments MODIFY COLUMN name ENUM(
                'public_market',
                'public_gymnasium',
                'bus_terminal',
                'lambago_cafe_barangay_6',
                'lambago_cafe_barangay_3',
                'memory_square'
            ) NOT NULL");
        }

        // 2. Ensure the establishment record exists
        DB::table('establishments')->updateOrInsert(
            ['name' => 'memory_square'],
            [
                'created_at' => now(),
                'updated_at' => now(),
            ]
        );
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Remove memory_square record if no stalls depend on it
        $establishment = DB::table('establishments')->where('name', 'memory_square')->first();
        if ($establishment) {
            $stallsCount = DB::table('stalls')->where('establishment_id', $establishment->id)->count();
            if ($stallsCount === 0) {
                DB::table('establishments')->where('id', $establishment->id)->delete();
            }
        }

        if (in_array(DB::getDriverName(), ['mysql', 'mariadb'])) {
            DB::statement("ALTER TABLE establishments MODIFY COLUMN name ENUM(
                'public_market',
                'public_gymnasium',
                'bus_terminal',
                'lambago_cafe_barangay_6',
                'lambago_cafe_barangay_3'
            ) NOT NULL");
        }
    }
};
