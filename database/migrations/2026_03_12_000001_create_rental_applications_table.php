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
        Schema::create('rental_applications', function (Blueprint $table) {
            $table->id('application_id');
            $table->unsignedBigInteger('vendor_id');
            $table->unsignedBigInteger('stall_id');
            $table->enum('application_status', ['draft', 'submitted', 'under_review', 'approved', 'rejected'])->default('submitted');
            $table->timestamp('submitted_at')->useCurrent();
            $table->timestamp('reviewed_at')->nullable();
            $table->unsignedBigInteger('reviewed_by')->nullable();
            $table->text('rejection_reason')->nullable();
            $table->text('notes')->nullable();
            
            $table->foreign('vendor_id')->references('vendor_id')->on('vendors');
            $table->foreign('stall_id')->references('stall_id')->on('stalls');
            $table->foreign('reviewed_by')->references('user_id')->on('users');
            
            $table->index(['vendor_id', 'application_status']);
            $table->index(['stall_id', 'application_status']);
            $table->index(['reviewed_by']);
            
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('rental_applications');
    }
};
