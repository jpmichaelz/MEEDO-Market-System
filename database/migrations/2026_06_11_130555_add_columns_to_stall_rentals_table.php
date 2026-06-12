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
            $table->date('occupancy_start_date')->after('stall_id');
            $table->unsignedBigInteger('application_id')->nullable()->after('occupancy_start_date');
            $table->decimal('current_balance', 12, 2)->default(0)->after('total_amount');
            $table->date('last_bill_generated_date')->nullable()->after('current_balance');
            
            $table->foreign('application_id')->references('application_id')->on('rental_applications')->onDelete('set null');
            $table->foreign('stall_id')->references('stall_id')->on('stalls')->onDelete('cascade');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('stall_rentals', function (Blueprint $table) {
            $table->dropForeign(['application_id']);
            $table->dropForeign(['stall_id']);
            $table->dropColumn([
                'occupancy_start_date',
                'application_id',
                'current_balance',
                'last_bill_generated_date'
            ]);
        });
    }
};
