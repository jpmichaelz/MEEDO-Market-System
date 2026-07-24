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
        Schema::table('stall_rentals', function (Blueprint $table) {
            $table->timestamp('terminated_at')->nullable()->after('last_bill_generated_date');
            $table->enum('termination_reason', ['voluntary', 'non_payment', 'violation', 'business_closure', 'other'])->nullable()->after('terminated_at');
            $table->text('termination_notes')->nullable()->after('termination_reason');
            $table->unsignedBigInteger('terminated_by')->nullable()->after('termination_notes');
            
            $table->timestamp('termination_requested_at')->nullable()->after('terminated_by');
            $table->unsignedBigInteger('termination_requested_by')->nullable()->after('termination_requested_at');
            $table->enum('termination_request_status', ['none', 'pending', 'approved', 'rejected'])->default('none')->after('termination_requested_by');
            $table->text('termination_request_rejection_reason')->nullable()->after('termination_request_status');
            
            $table->boolean('balance_override')->default(false)->after('termination_request_rejection_reason');
            $table->text('balance_override_notes')->nullable()->after('balance_override');

            $table->foreign('terminated_by')->references('user_id')->on('users')->onDelete('set null');
            $table->foreign('termination_requested_by')->references('user_id')->on('users')->onDelete('set null');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('stall_rentals', function (Blueprint $table) {
            $table->dropForeign(['terminated_by']);
            $table->dropForeign(['termination_requested_by']);

            $table->dropColumn([
                'terminated_at',
                'termination_reason',
                'termination_notes',
                'terminated_by',
                'termination_requested_at',
                'termination_requested_by',
                'termination_request_status',
                'termination_request_rejection_reason',
                'balance_override',
                'balance_override_notes',
            ]);
        });
    }
};
