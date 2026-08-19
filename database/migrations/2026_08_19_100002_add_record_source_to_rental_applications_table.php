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
        Schema::table('rental_applications', function (Blueprint $table) {
            $table->enum('record_source', ['digital', 'walk_in_digital', 'imported_manual', 'imported_legacy'])
                ->default('digital')
                ->after('application_status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('rental_applications', function (Blueprint $table) {
            $table->dropColumn('record_source');
        });
    }
};
