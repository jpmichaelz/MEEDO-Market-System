<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        if (! Schema::hasTable('stalls')) {
            return;
        }

        if (DB::connection()->getDriverName() === 'mysql') {
            // Safely drop global stalls_stall_number_unique index if it exists in MySQL
            $hasIndex = DB::select("
                SELECT COUNT(*) as count 
                FROM information_schema.statistics 
                WHERE table_schema = DATABASE() 
                AND table_name = 'stalls' 
                AND index_name = 'stalls_stall_number_unique'
            ");

            if (! empty($hasIndex) && $hasIndex[0]->count > 0) {
                Schema::table('stalls', function (Blueprint $table) {
                    $table->dropUnique('stalls_stall_number_unique');
                });
            }

            // Add composite index for establishment_id + section_id + stall_number
            $hasComposite = DB::select("
                SELECT COUNT(*) as count 
                FROM information_schema.statistics 
                WHERE table_schema = DATABASE() 
                AND table_name = 'stalls' 
                AND index_name = 'stalls_est_sec_stall_num_unique'
            ");

            if (empty($hasComposite) || $hasComposite[0]->count == 0) {
                Schema::table('stalls', function (Blueprint $table) {
                    $table->unique(['establishment_id', 'section_id', 'stall_number'], 'stalls_est_sec_stall_num_unique');
                });
            }
        } else {
            // For SQLite and other drivers during testing
            try {
                Schema::table('stalls', function (Blueprint $table) {
                    $table->dropUnique('stalls_stall_number_unique');
                });
            } catch (Throwable) {
                // Ignore if unique index was not present
            }

            try {
                Schema::table('stalls', function (Blueprint $table) {
                    $table->unique(['establishment_id', 'section_id', 'stall_number'], 'stalls_est_sec_stall_num_unique');
                });
            } catch (Throwable) {
                // Ignore if already added
            }
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (! Schema::hasTable('stalls')) {
            return;
        }

        try {
            Schema::table('stalls', function (Blueprint $table) {
                $table->dropUnique('stalls_est_sec_stall_num_unique');
                $table->unique('stall_number', 'stalls_stall_number_unique');
            });
        } catch (Throwable) {
            // Ignore if index structure differs
        }
    }
};
