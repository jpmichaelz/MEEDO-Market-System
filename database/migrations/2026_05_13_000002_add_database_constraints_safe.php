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
        // Helper function to safely add check constraint
        $safeAddConstraint = function ($table, $constraintName, $sql) {
            if (! Schema::hasTable($table)) {
                return;
            }

            // Check if constraint already exists
            $exists = DB::select('
                SELECT COUNT(*) as count 
                FROM information_schema.check_constraints 
                WHERE constraint_schema = DATABASE() 
                AND constraint_name = ?
            ', [$constraintName]);

            if ($exists[0]->count == 0) {
                DB::statement($sql);
            }
        };

        // Update column types first
        if (Schema::hasTable('vendors')) {
            Schema::table('vendors', function (Blueprint $table) {
                $table->decimal('annual_gross_income', 12, 2)->nullable()->change();
                $table->enum('sex', ['male', 'female'])->nullable()->change();
                $table->enum('approval_status', ['pending', 'approved', 'rejected'])->default('pending')->change();
                $table->enum('account_status', ['active', 'inactive', 'suspended'])->default('active')->change();
            });
        }

        // Add check constraints safely (MySQL 8.0+)
        if (DB::connection()->getDriverName() === 'mysql') {
            $safeAddConstraint(
                'vendors',
                'chk_annual_income',
                'ALTER TABLE vendors ADD CONSTRAINT chk_annual_income CHECK (annual_gross_income IS NULL OR annual_gross_income >= 0)'
            );
            $safeAddConstraint(
                'vendors',
                'chk_contact_number',
                'ALTER TABLE vendors ADD CONSTRAINT chk_contact_number CHECK (LENGTH(contact_number) >= 10)'
            );
        }

        if (Schema::hasTable('stalls')) {
            Schema::table('stalls', function (Blueprint $table) {
                $table->decimal('rental_rate', 12, 2)->default(0.00)->change();
                $table->enum('status', ['available', 'occupied', 'maintenance', 'reserved'])->default('available')->change();
            });
        }

        if (DB::connection()->getDriverName() === 'mysql') {
            $safeAddConstraint(
                'stalls',
                'chk_rental_rate',
                'ALTER TABLE stalls ADD CONSTRAINT chk_rental_rate CHECK (rental_rate >= 0)'
            );
            $safeAddConstraint(
                'stalls',
                'chk_stall_number_length',
                'ALTER TABLE stalls ADD CONSTRAINT chk_stall_number_length CHECK (LENGTH(stall_number) > 0)'
            );
        }

        if (Schema::hasTable('stall_rentals')) {
            Schema::table('stall_rentals', function (Blueprint $table) {
                $table->decimal('monthly_rent', 12, 2)->default(0.00)->change();
                $table->decimal('total_amount', 12, 2)->change();
                $table->enum('rental_status', ['active', 'expired', 'terminated', 'pending'])->default('pending')->change();
                $table->enum('payment_status', ['unpaid', 'partial', 'paid'])->default('unpaid')->change();
            });
        }

        if (DB::connection()->getDriverName() === 'mysql') {
            $safeAddConstraint(
                'stall_rentals',
                'chk_monthly_rent',
                'ALTER TABLE stall_rentals ADD CONSTRAINT chk_monthly_rent CHECK (monthly_rent >= 0)'
            );
            $safeAddConstraint(
                'stall_rentals',
                'chk_total_amount',
                'ALTER TABLE stall_rentals ADD CONSTRAINT chk_total_amount CHECK (total_amount >= 0)'
            );
            $safeAddConstraint(
                'stall_rentals',
                'chk_rental_dates',
                'ALTER TABLE stall_rentals ADD CONSTRAINT chk_rental_dates CHECK (end_date >= start_date)'
            );
        }

        if (Schema::hasTable('rental_payments')) {
            Schema::table('rental_payments', function (Blueprint $table) {
                $table->decimal('amount', 12, 2)->change();
            });
        }

        if (DB::connection()->getDriverName() === 'mysql') {
            $safeAddConstraint(
                'rental_payments',
                'chk_payment_amount',
                'ALTER TABLE rental_payments ADD CONSTRAINT chk_payment_amount CHECK (amount > 0)'
            );
        }

        if (Schema::hasTable('users')) {
            Schema::table('users', function (Blueprint $table) {
                $table->enum('role', ['vendor', 'market_supervisor', 'head', 'accountant_officer', 'revenue_clerk_collector'])->default('vendor')->change();
            });
        }

        if (DB::connection()->getDriverName() === 'mysql') {
            $safeAddConstraint(
                'users',
                'chk_username_length',
                'ALTER TABLE users ADD CONSTRAINT chk_username_length CHECK (LENGTH(username) >= 3)'
            );
        }

        if (Schema::hasTable('letter_of_intent')) {
            Schema::table('letter_of_intent', function (Blueprint $table) {
                $table->enum('approval_status', ['pending', 'approved', 'rejected', 'cancelled'])->default('pending')->change();
                $table->integer('file_size')->change();
            });
        }

        if (DB::connection()->getDriverName() === 'mysql') {
            $safeAddConstraint(
                'letter_of_intent',
                'chk_file_size',
                'ALTER TABLE letter_of_intent ADD CONSTRAINT chk_file_size CHECK (file_size > 0)'
            );
            $safeAddConstraint(
                'letter_of_intent',
                'chk_review_date',
                'ALTER TABLE letter_of_intent ADD CONSTRAINT chk_review_date CHECK (review_date IS NULL OR review_date >= created_at)'
            );
        }

        if (Schema::hasTable('rental_applications')) {
            Schema::table('rental_applications', function (Blueprint $table) {
                $table->enum('application_status', ['draft', 'under_review', 'approved', 'pending', 'rejected'])->default('draft')->change();
            });
        }

        if (DB::connection()->getDriverName() === 'mysql') {
            $safeAddConstraint(
                'rental_applications',
                'chk_review_date',
                'ALTER TABLE rental_applications ADD CONSTRAINT chk_review_date CHECK (reviewed_at IS NULL OR reviewed_at >= submitted_at)'
            );
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Helper function to safely drop check constraint
        $safeDropConstraint = function ($table, $constraintName) {
            // Check if constraint exists
            $exists = DB::select('
                SELECT COUNT(*) as count 
                FROM information_schema.check_constraints 
                WHERE constraint_schema = DATABASE() 
                AND constraint_name = ?
            ', [$constraintName]);

            if ($exists[0]->count > 0) {
                DB::statement("ALTER TABLE $table DROP CHECK $constraintName");
            }
        };

        // Drop check constraints safely
        if (DB::connection()->getDriverName() === 'mysql') {
            $safeDropConstraint('vendors', 'chk_annual_income');
            $safeDropConstraint('vendors', 'chk_contact_number');

            $safeDropConstraint('stalls', 'chk_rental_rate');
            $safeDropConstraint('stalls', 'chk_stall_number_length');

            $safeDropConstraint('stall_rentals', 'chk_monthly_rent');
            $safeDropConstraint('stall_rentals', 'chk_total_amount');
            $safeDropConstraint('stall_rentals', 'chk_rental_dates');

            $safeDropConstraint('rental_payments', 'chk_payment_amount');

            $safeDropConstraint('users', 'chk_username_length');

            $safeDropConstraint('letter_of_intent', 'chk_file_size');
            $safeDropConstraint('letter_of_intent', 'chk_review_date');

            $safeDropConstraint('rental_applications', 'chk_review_date');
        }
    }
};
