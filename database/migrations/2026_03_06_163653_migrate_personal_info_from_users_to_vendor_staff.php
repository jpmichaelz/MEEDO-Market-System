<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Migrate data for vendors
        DB::statement('
            UPDATE vendors v
            JOIN users u ON v.user_id = u.user_id
            SET v.first_name = u.first_name,
                v.last_name = u.last_name,
                v.contact_number = u.contact_number
            WHERE u.role = "vendor"
        ');

        // Migrate data for staff (market_supervisor, head, accountant_officer, revenue_clerk_collector)
        DB::statement('
            UPDATE staff s
            JOIN users u ON s.user_id = u.user_id
            SET s.first_name = u.first_name,
                s.last_name = u.last_name,
                s.contact_number = u.contact_number
            WHERE u.role IN ("market_supervisor", "head", "accountant_officer", "revenue_clerk_collector")
        ');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Set personal info back to null in vendors and staff tables
        DB::statement('UPDATE vendors SET first_name = NULL, last_name = NULL, contact_number = NULL');
        DB::statement('UPDATE staff SET first_name = NULL, last_name = NULL, contact_number = NULL');
    }
};
