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
        Schema::create('stall_maintenance_tickets', function (Blueprint $table) {
            $table->id('ticket_id');
            $table->string('ticket_number', 50)->unique();
            $table->unsignedBigInteger('stall_id');
            $table->unsignedBigInteger('vendor_id');
            $table->string('issue_type', 50); // electrical, plumbing, roof_leak, structural, pest_control, cleanliness, other
            $table->string('title', 255);
            $table->text('description');
            $table->string('photo_path')->nullable();
            $table->enum('priority', ['low', 'medium', 'high', 'urgent'])->default('medium');
            $table->enum('status', ['pending', 'in_progress', 'resolved', 'cancelled'])->default('pending');
            $table->unsignedBigInteger('assigned_staff_id')->nullable();
            $table->text('resolution_notes')->nullable();
            $table->timestamp('resolved_at')->nullable();
            $table->timestamps();

            $table->foreign('stall_id')->references('stall_id')->on('stalls')->onDelete('cascade');
            $table->foreign('vendor_id')->references('vendor_id')->on('vendors')->onDelete('cascade');
            $table->foreign('assigned_staff_id')->references('staff_id')->on('staff')->onDelete('set null');

            $table->index('status');
            $table->index('priority');
            $table->index('issue_type');
            $table->index(['vendor_id', 'status']);
            $table->index(['stall_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('stall_maintenance_tickets');
    }
};
