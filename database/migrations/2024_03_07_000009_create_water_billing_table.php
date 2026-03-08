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
        Schema::create('water_billing', function (Blueprint $table) {
            $table->id('water_bill_id');
            $table->foreignId('rental_id')->constrained('stall_rentals', 'rental_id')->onDelete('cascade');
            $table->foreignId('stall_id')->constrained('stalls', 'stall_id')->onDelete('cascade');
            $table->decimal('previous_reading', 8, 2)->default(0);
            $table->decimal('present_reading', 8, 2)->default(0);
            $table->decimal('usage', 8, 2)->default(0);
            $table->decimal('rate', 8, 2)->default(109.46); // Water rate per unit
            $table->decimal('total_billing', 12, 2)->default(0);
            $table->date('billing_period_start');
            $table->date('billing_period_end');
            $table->date('payment_date')->nullable();
            $table->enum('status', ['pending', 'paid', 'overdue', 'cancelled'])->default('pending');
            $table->string('payment_method')->nullable();
            $table->foreignId('recorded_by')->nullable()->constrained('users', 'user_id');
            $table->timestamps();
            
            // Indexes for performance
            $table->index(['rental_id', 'status']);
            $table->index(['billing_period_start', 'billing_period_end']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('water_billing');
    }
};
