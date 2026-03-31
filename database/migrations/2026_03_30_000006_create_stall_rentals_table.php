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
            $table->unsignedBigInteger('vendor_id');
            $table->unsignedBigInteger('stall_id');
            $table->date('start_date');
            $table->date('end_date');
            $table->enum('rental_status', ['active', 'expired', 'terminated', 'pending'])->default('pending');
            $table->decimal('monthly_rent', 12, 2)->default('0.00');
            $table->text('notes')->nullable();
            $table->decimal('total_amount', 12, 2);
            $table->enum('payment_status', ['unpaid', 'partial', 'paid'])->default('unpaid');
            $table->timestamps();

            $table->foreign('vendor_id')->references('vendor_id')->on('vendors')->onDelete('cascade');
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
