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
        // We need to modify the enum column to include revenue_clerk_collector
        // MySQL doesn't support adding values to enum directly, so we need to
        // modify the column with the complete enum definition
        DB::statement("ALTER TABLE users MODIFY COLUMN role ENUM('vendor','market_supervisor','head','accountant_officer','revenue_clerk_collector') NOT NULL DEFAULT 'vendor'");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Remove revenue_clerk_collector from the enum
        DB::statement("ALTER TABLE users MODIFY COLUMN role ENUM('vendor','market_supervisor','head','accountant_officer') NOT NULL DEFAULT 'vendor'");
    }
};
