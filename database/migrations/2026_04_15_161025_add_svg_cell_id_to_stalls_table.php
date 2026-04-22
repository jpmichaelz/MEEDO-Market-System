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
            $table->string('svg_cell_id', 255)->nullable()->after('establishment');
            $table->unique(['svg_cell_id', 'establishment'], 'stalls_svg_cell_establishment_unique');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('stalls', function (Blueprint $table) {
            $table->dropUnique('stalls_svg_cell_establishment_unique');
            $table->dropColumn('svg_cell_id');
        });
    }
};
