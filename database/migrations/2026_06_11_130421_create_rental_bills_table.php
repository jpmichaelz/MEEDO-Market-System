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
        Schema::create('rental_bills', function (Blueprint $table) {
            $table->id('bill_id');
            $table->unsignedBigInteger('rental_id');
            $table->string('bill_number')->unique();
            $table->date('billing_month');
            $table->date('due_date');
            $table->decimal('amount_due', 12, 2);
            $table->decimal('amount_paid', 12, 2)->default(0);
            $table->enum('status', ['pending', 'overdue', 'paid', 'partial', 'cancelled'])->default('pending');
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->foreign('rental_id')->references('rental_id')->on('stall_rentals')->onDelete('cascade');
            $table->index('rental_id');
            $table->index('billing_month');
            $table->index('status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('rental_bills');
    }
};
