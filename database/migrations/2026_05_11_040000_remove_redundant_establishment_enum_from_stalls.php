<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('stalls', function (Blueprint $table) {
            // Drop the unique index that uses the column first
            $table->dropUnique('stalls_svg_cell_establishment_unique');

            // Remove the redundant establishment enum column
            $table->dropColumn('establishment');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('stalls', function (Blueprint $table) {
            // Restore the establishment enum column for rollback
            $table->enum('establishment', [
                'public_market',
                'public_gymnasium',
                'bus_terminal',
                'lambago_cafe',
                'lambago_cafe_barangay_6',
                'lambago_cafe_barangay_3',
            ])->default('public_market')->after('section_id');
        });
    }
};
