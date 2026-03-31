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
            $table->unsignedBigInteger('section_id');
            $table->string('stall_number', 200);
            $table->decimal('rental_rate', 12, 2)->default('0.00');
            $table->enum('status', ['available', 'occupied', 'maintenance', 'reserved'])->default('available');
            $table->string('water_meter_id', 50)->nullable();
            $table->enum('establishment', ['public_market', 'public_gymnasium', 'lambago_cafe', 'bus_terminal']);
            $table->timestamps();

            $table->foreign('section_id')->references('section_id')->on('sections')->onDelete('cascade');
            $table->unique('stall_number');
            $table->index('status');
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
