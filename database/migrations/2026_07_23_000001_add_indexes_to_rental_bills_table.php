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
        $safeAddIndex = function ($table, $columns, $indexName) {
            if (Schema::hasTable($table) && ! Schema::hasIndex($table, $indexName)) {
                Schema::table($table, function (Blueprint $table) use ($columns, $indexName) {
                    $table->index($columns, $indexName);
                });
            }
        };

        $safeAddIndex('rental_bills', ['rental_id', 'status'], 'idx_rental_bills_rental_status');
        $safeAddIndex('rental_bills', ['due_date', 'status'], 'idx_rental_bills_due_status');
        $safeAddIndex('rental_bills', ['billing_month'], 'idx_rental_bills_billing_month');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        $safeDropIndex = function ($table, $indexName) {
            if (Schema::hasTable($table) && Schema::hasIndex($table, $indexName)) {
                Schema::table($table, function (Blueprint $table) use ($indexName) {
                    $table->dropIndex($indexName);
                });
            }
        };

        $safeDropIndex('rental_bills', 'idx_rental_bills_rental_status');
        $safeDropIndex('rental_bills', 'idx_rental_bills_due_status');
        $safeDropIndex('rental_bills', 'idx_rental_bills_billing_month');
    }
};
