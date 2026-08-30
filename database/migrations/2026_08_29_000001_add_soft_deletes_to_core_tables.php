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
        if (Schema::hasTable('users') && ! Schema::hasColumn('users', 'deleted_at')) {
            Schema::table('users', function (Blueprint $table) {
                $table->softDeletes();
            });
        }

        if (Schema::hasTable('vendors') && ! Schema::hasColumn('vendors', 'deleted_at')) {
            Schema::table('vendors', function (Blueprint $table) {
                $table->softDeletes();
            });
        }

        if (Schema::hasTable('staff') && ! Schema::hasColumn('staff', 'deleted_at')) {
            Schema::table('staff', function (Blueprint $table) {
                $table->softDeletes();
            });
        }

        if (Schema::hasTable('stall_rentals') && ! Schema::hasColumn('stall_rentals', 'deleted_at')) {
            Schema::table('stall_rentals', function (Blueprint $table) {
                $table->softDeletes();
            });
        }

        if (Schema::hasTable('rental_bills') && ! Schema::hasColumn('rental_bills', 'deleted_at')) {
            Schema::table('rental_bills', function (Blueprint $table) {
                $table->softDeletes();
            });
        }

        if (Schema::hasTable('rental_payments') && ! Schema::hasColumn('rental_payments', 'deleted_at')) {
            Schema::table('rental_payments', function (Blueprint $table) {
                $table->softDeletes();
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (Schema::hasTable('rental_payments') && Schema::hasColumn('rental_payments', 'deleted_at')) {
            Schema::table('rental_payments', function (Blueprint $table) {
                $table->dropSoftDeletes();
            });
        }

        if (Schema::hasTable('rental_bills') && Schema::hasColumn('rental_bills', 'deleted_at')) {
            Schema::table('rental_bills', function (Blueprint $table) {
                $table->dropSoftDeletes();
            });
        }

        if (Schema::hasTable('stall_rentals') && Schema::hasColumn('stall_rentals', 'deleted_at')) {
            Schema::table('stall_rentals', function (Blueprint $table) {
                $table->dropSoftDeletes();
            });
        }

        if (Schema::hasTable('staff') && Schema::hasColumn('staff', 'deleted_at')) {
            Schema::table('staff', function (Blueprint $table) {
                $table->dropSoftDeletes();
            });
        }

        if (Schema::hasTable('vendors') && Schema::hasColumn('vendors', 'deleted_at')) {
            Schema::table('vendors', function (Blueprint $table) {
                $table->dropSoftDeletes();
            });
        }

        if (Schema::hasTable('users') && Schema::hasColumn('users', 'deleted_at')) {
            Schema::table('users', function (Blueprint $table) {
                $table->dropSoftDeletes();
            });
        }
    }
};
