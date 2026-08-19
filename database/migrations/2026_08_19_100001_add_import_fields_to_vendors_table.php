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
        Schema::table('vendors', function (Blueprint $table) {
            $table->enum('record_source', ['digital', 'walk_in_digital', 'imported_manual', 'imported_legacy'])
                ->default('digital')
                ->after('approval_status');
            $table->date('loi_required_by')->nullable()->after('record_source');
            $table->timestamp('imported_at')->nullable()->after('loi_required_by');
            $table->unsignedBigInteger('imported_by')->nullable()->after('imported_at');

            $table->foreign('imported_by')->references('user_id')->on('users')->onDelete('set null');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('vendors', function (Blueprint $table) {
            $table->dropForeign(['imported_by']);
            $table->dropColumn(['record_source', 'loi_required_by', 'imported_at', 'imported_by']);
        });
    }
};
