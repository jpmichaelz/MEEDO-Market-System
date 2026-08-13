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
            $table->date('intended_start_date')->nullable()->after('end_date');
            $table->timestamp('security_deposit_due_at')->nullable()->after('intended_start_date');
            $table->date('occupancy_start_date')->nullable()->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('stall_rentals', function (Blueprint $table) {
            $table->dropColumn(['intended_start_date', 'security_deposit_due_at']);
            $table->date('occupancy_start_date')->nullable(false)->change();
        });
    }
};
