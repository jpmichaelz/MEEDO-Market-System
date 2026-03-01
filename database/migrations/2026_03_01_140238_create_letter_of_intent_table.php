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
        Schema::create('letter_of_intent', function (Blueprint $table) {
            $table->id('loi_id');
            
            // Link to Vendor
            $table->foreignId('vendor_id')
                ->constrained('vendors', 'vendor_id')
                ->onDelete('cascade');

            // File Details for Inertia File Uploads
            $table->string('file_path');
            $table->string('file_name');
            $table->integer('file_size');
            
            // Workflow Status
            $table->enum('approval_status', ['pending', 'approved', 'rejected'])->default('pending');

            // Link to Staff (The Reviewer)
            $table->foreignId('reviewed_by')
                ->nullable()
                ->constrained('staff', 'staff_id')
                ->onDelete('set null');

            $table->timestamp('review_date')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('letter_of_intent');
    }
};
