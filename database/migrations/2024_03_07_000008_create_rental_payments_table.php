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
        Schema::create('rental_payments', function (Blueprint $table) {
            $table->id('payment_id');
            $table->foreignId('rental_id')->constrained('stall_rentals', 'rental_id')->onDelete('cascade');
            $table->decimal('amount_due', 12, 2);
            $table->decimal('amount_paid', 12, 2)->default(0);
            $table->date('due_date');
            $table->date('payment_date')->nullable();
            $table->enum('payment_status', ['pending', 'completed', 'overdue'])->default('pending');
            $table->string('payment_method')->nullable(); // GCash, Bank Transfer, Cash, etc.
            $table->foreignId('recorded_by')->nullable()->constrained('users', 'user_id');
            $table->timestamps();
            
            // Indexes for performance
            $table->index(['rental_id', 'payment_status']);
            $table->index(['due_date', 'payment_status']);
            $table->index(['payment_date']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('rental_payments');
    }
};
