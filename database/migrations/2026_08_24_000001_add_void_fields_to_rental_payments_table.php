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
        Schema::table('rental_payments', function (Blueprint $table) {
            $table->enum('status', ['active', 'completed', 'voided'])
                ->default('active')
                ->after('notes');
            $table->timestamp('voided_at')->nullable()->after('status');
            $table->text('void_reason')->nullable()->after('voided_at');
            $table->unsignedBigInteger('voided_by')->nullable()->after('void_reason');

            $table->foreign('voided_by')->references('user_id')->on('users')->onDelete('set null');
            $table->index('status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('rental_payments', function (Blueprint $table) {
            $table->dropForeign(['voided_by']);
            $table->dropIndex(['status']);
            $table->dropColumn(['status', 'voided_at', 'void_reason', 'voided_by']);
        });
    }
};
