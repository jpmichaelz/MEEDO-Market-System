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
        Schema::create('stall_rentals', function (Blueprint $table) {
            $table->id('rental_id');
            $table->foreignId('vendor_id')->constrained('vendors', 'vendor_id')->onDelete('cascade');
            $table->foreignId('stall_id')->constrained('stalls', 'stall_id')->onDelete('cascade');
            $table->foreignId('loi_id')->constrained('letter_of_intent', 'loi_id')->onDelete('cascade');
            $table->date('start_date');
            $table->date('end_date');
            $table->enum('rental_status', ['active', 'expired', 'terminated', 'pending'])->default('pending');
            $table->decimal('monthly_rent', 12, 2)->default(0);
            $table->text('notes')->nullable();
            $table->timestamps();
            
            // Indexes for performance
            $table->index(['vendor_id', 'rental_status']);
            $table->index(['stall_id', 'rental_status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('stall_rentals');
    }
};
