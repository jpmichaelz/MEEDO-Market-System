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
            $table->unsignedBigInteger('vendor_id');
            $table->string('file_path');
            $table->string('file_name');
            $table->integer('file_size');
            $table->unsignedBigInteger('reviewed_by')->nullable();
            $table->timestamp('review_date')->nullable();
            $table->timestamps();

            $table->foreign('vendor_id')->references('vendor_id')->on('vendors')->onDelete('cascade');
            $table->foreign('reviewed_by')->references('staff_id')->on('staff')->onDelete('set null');
            $table->index('vendor_id');
            $table->index('reviewed_by');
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
