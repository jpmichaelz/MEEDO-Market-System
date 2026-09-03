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
        Schema::create('payment_allocations', function (Blueprint $table) {
            $table->id('allocation_id');
            $table->unsignedBigInteger('payment_id');
            $table->unsignedBigInteger('bill_id')->nullable();
            $table->string('charge_type', 32)->default('monthly_rent'); // monthly_rent, security_deposit, penalty, other
            $table->decimal('amount_applied', 12, 2);
            $table->string('billing_period_label', 64)->nullable(); // e.g. "Jun 2026", "Security Deposit"
            $table->string('allocation_status', 32)->default('full'); // full, partial
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->foreign('payment_id')->references('payment_id')->on('rental_payments')->onDelete('cascade');
            $table->foreign('bill_id')->references('bill_id')->on('rental_bills')->onDelete('set null');

            $table->index('payment_id');
            $table->index('bill_id');
            $table->index('charge_type');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('payment_allocations');
    }
};
