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
        Schema::create('stalls', function (Blueprint $table) {
            $table->id('stall_id');
            $table->foreignId('section_id')->constrained('sections', 'section_id')->onDelete('cascade');
            $table->string('stall_number', 200)->unique();
            $table->decimal('rental_rate', 12, 2)->default(0);
            $table->enum('status', ['available', 'occupied', 'maintenance', 'reserved'])->default('available');
            $table->string('water_meter_id', 50)->nullable(); // Water meter identifier
            $table->timestamps();
            
            // Indexes
            $table->index(['status']);
            $table->index(['section_id']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('stalls');
    }
};
