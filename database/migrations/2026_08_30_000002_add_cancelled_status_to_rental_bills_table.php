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
        $driver = Schema::getConnection()->getDriverName();

        if ($driver === 'mysql') {
            DB::statement("ALTER TABLE rental_bills MODIFY COLUMN status ENUM('pending', 'overdue', 'paid', 'partial', 'cancelled') DEFAULT 'pending'");
        } else {
            Schema::table('rental_bills', function (Blueprint $table) {
                $table->string('status')->default('pending')->change();
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        $driver = Schema::getConnection()->getDriverName();

        if ($driver === 'mysql') {
            DB::statement("ALTER TABLE rental_bills MODIFY COLUMN status ENUM('pending', 'overdue', 'paid', 'partial') DEFAULT 'pending'");
        } else {
            Schema::table('rental_bills', function (Blueprint $table) {
                $table->string('status')->default('pending')->change();
            });
        }
    }
};
