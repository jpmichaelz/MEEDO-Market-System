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
        Schema::table('stall_rentals', function (Blueprint $table) {
            $table->string('termination_reason', 50)->nullable()->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('stall_rentals', function (Blueprint $table) {
            $table->enum('termination_reason', ['voluntary', 'non_payment', 'violation', 'business_closure', 'other'])->nullable()->change();
        });
    }
};
