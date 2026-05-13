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
        // Helper function to safely add index
        $safeAddIndex = function ($table, $columns, $indexName) {
            if (Schema::hasTable($table) && !Schema::hasIndex($table, $indexName)) {
                Schema::table($table, function (Blueprint $table) use ($columns, $indexName) {
                    $table->index($columns, $indexName);
                });
            }
        };

        // Add missing indexes for vendors table
        $safeAddIndex('vendors', ['approval_status', 'account_status'], 'idx_vendor_status');
        $safeAddIndex('vendors', ['supervisor_id', 'approval_status'], 'idx_supervisor_approval');
        $safeAddIndex('vendors', ['user_id'], 'idx_vendor_user_id');

        // Add missing indexes for stalls table
        $safeAddIndex('stalls', ['establishment_id', 'status'], 'idx_establishment_status');
        $safeAddIndex('stalls', ['section_id', 'status'], 'idx_section_status');
        $safeAddIndex('stalls', ['svg_cell_id', 'establishment_id'], 'idx_svg_establishment');
        $safeAddIndex('stalls', ['status', 'rental_rate'], 'idx_status_rate');

        // Add missing indexes for rental_applications table
        $safeAddIndex('rental_applications', ['vendor_id', 'application_status'], 'idx_vendor_application_status');
        $safeAddIndex('rental_applications', ['stall_id', 'application_status'], 'idx_stall_application_status');
        $safeAddIndex('rental_applications', ['application_status', 'submitted_at'], 'idx_status_submitted');
        $safeAddIndex('rental_applications', ['reviewed_by', 'application_status'], 'idx_reviewer_status');

        // Add missing indexes for stall_rentals table
        $safeAddIndex('stall_rentals', ['vendor_id', 'rental_status'], 'idx_vendor_rental_status');
        $safeAddIndex('stall_rentals', ['stall_id', 'rental_status'], 'idx_stall_rental_status');
        $safeAddIndex('stall_rentals', ['rental_status', 'start_date'], 'idx_status_start_date');
        $safeAddIndex('stall_rentals', ['end_date'], 'idx_end_date');
        $safeAddIndex('stall_rentals', ['payment_status'], 'idx_payment_status');

        // Add missing indexes for rental_payments table (only existing columns)
        $safeAddIndex('rental_payments', ['rental_id', 'payment_date'], 'idx_rental_payment_date');
        $safeAddIndex('rental_payments', ['payment_date'], 'idx_payment_date');
        $safeAddIndex('rental_payments', ['recorded_by'], 'idx_recorded_by');

        // Add missing indexes for letter_of_intent table
        $safeAddIndex('letter_of_intent', ['vendor_id', 'approval_status'], 'idx_vendor_loi_status');
        $safeAddIndex('letter_of_intent', ['approval_status', 'created_at'], 'idx_loi_status_created');

        // Add missing indexes for activity_logs table
        $safeAddIndex('activity_logs', ['user_id', 'created_at'], 'idx_user_activity');
        $safeAddIndex('activity_logs', ['subject_type', 'subject_id'], 'idx_subject');
        $safeAddIndex('activity_logs', ['action', 'created_at'], 'idx_action_created');
        $safeAddIndex('activity_logs', ['created_at'], 'idx_activity_created');

        // Add missing indexes for users table
        $safeAddIndex('users', ['role', 'created_at'], 'idx_role_created');
        $safeAddIndex('users', ['email_verified_at'], 'idx_email_verified');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Helper function to safely drop index
        $safeDropIndex = function ($table, $indexName) {
            if (Schema::hasIndex($table, $indexName)) {
                Schema::table($table, function (Blueprint $table) use ($indexName) {
                    $table->dropIndex($indexName);
                });
            }
        };

        // Drop indexes from vendors table
        $safeDropIndex('vendors', 'idx_vendor_status');
        $safeDropIndex('vendors', 'idx_supervisor_approval');
        $safeDropIndex('vendors', 'idx_vendor_user_id');

        // Drop indexes from stalls table
        $safeDropIndex('stalls', 'idx_establishment_status');
        $safeDropIndex('stalls', 'idx_section_status');
        $safeDropIndex('stalls', 'idx_svg_establishment');
        $safeDropIndex('stalls', 'idx_status_rate');

        // Drop indexes from rental_applications table
        $safeDropIndex('rental_applications', 'idx_vendor_application_status');
        $safeDropIndex('rental_applications', 'idx_stall_application_status');
        $safeDropIndex('rental_applications', 'idx_status_submitted');
        $safeDropIndex('rental_applications', 'idx_reviewer_status');

        // Drop indexes from stall_rentals table
        $safeDropIndex('stall_rentals', 'idx_vendor_rental_status');
        $safeDropIndex('stall_rentals', 'idx_stall_rental_status');
        $safeDropIndex('stall_rentals', 'idx_status_start_date');
        $safeDropIndex('stall_rentals', 'idx_end_date');
        $safeDropIndex('stall_rentals', 'idx_payment_status');

        // Drop indexes from rental_payments table
        $safeDropIndex('rental_payments', 'idx_rental_payment_date');
        $safeDropIndex('rental_payments', 'idx_payment_date');
        $safeDropIndex('rental_payments', 'idx_recorded_by');

        // Drop indexes from letter_of_intent table
        $safeDropIndex('letter_of_intent', 'idx_vendor_loi_status');
        $safeDropIndex('letter_of_intent', 'idx_loi_status_created');

        // Drop indexes from activity_logs table
        $safeDropIndex('activity_logs', 'idx_user_activity');
        $safeDropIndex('activity_logs', 'idx_subject');
        $safeDropIndex('activity_logs', 'idx_action_created');
        $safeDropIndex('activity_logs', 'idx_activity_created');

        // Drop indexes from users table
        $safeDropIndex('users', 'idx_role_created');
        $safeDropIndex('users', 'idx_email_verified');
    }
};
