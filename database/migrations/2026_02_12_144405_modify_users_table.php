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
        Schema::table('users', function (Blueprint $table) {
            // Rename id to user_id
            $table->renameColumn('id', 'user_id');

            // Split "name" into first_name and last_name
            // If you already have a "name" column, you might want to migrate its values first via SQL
            if (Schema::hasColumn('users', 'name')) {
                $table->string('first_name')->nullable();
                $table->string('last_name')->nullable();
            }

            // Change email to be unique (if not already)
            $table->string('email')->unique()->change();

            // Remove columns you don't need
            if (Schema::hasColumn('users', 'name')) {
                $table->dropColumn('name');
            }
            $table->dropColumn([
                'email_verified_at',
                'two_factor_secret',
                'two_factor_recovery_codes',
                'two_factor_confirmed_at',
                'remember_token'
            ]);

            // Modify role column
            $table->enum('role', ['head', 'market_supervisor', 'revenue_clerk_collector'])->default('vendor')->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
       Schema::table('users', function (Blueprint $table) {
            $table->renameColumn('user_id', 'id');
            $table->string('name')->nullable();
            $table->dropColumn(['first_name', 'last_name']);
            $table->dropUnique(['email']);
            $table->timestamp('email_verified_at')->nullable();
            $table->text('two_factor_secret')->nullable();
            $table->text('two_factor_recovery_codes')->nullable();
            $table->timestamp('two_factor_confirmed_at')->nullable();
            $table->string('remember_token', 100)->nullable();
            $table->enum('role', ['vendor'])->default('vendor')->change();
        });
    }
};
