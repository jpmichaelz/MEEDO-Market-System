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
        if (Schema::hasTable('rental_payments') && ! Schema::hasIndex('rental_payments', 'idx_rental_payments_status_amount')) {
            Schema::table('rental_payments', function (Blueprint $table) {
                $table->index(['status', 'amount'], 'idx_rental_payments_status_amount');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (Schema::hasTable('rental_payments') && Schema::hasIndex('rental_payments', 'idx_rental_payments_status_amount')) {
            Schema::table('rental_payments', function (Blueprint $table) {
                $table->dropIndex('idx_rental_payments_status_amount');
            });
        }
    }
};
