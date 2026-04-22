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
        Schema::table('stalls', function (Blueprint $table) {
            // Add establishment_id foreign key
            $table->unsignedBigInteger('establishment_id')->after('section_id')->nullable();
            
            // Add foreign key constraint
            $table->foreign('establishment_id')
                  ->references('id')
                  ->on('establishments')
                  ->onDelete('set null');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('stalls', function (Blueprint $table) {
            // Drop foreign key first
            $table->dropForeign(['establishment_id']);
            // Drop the column
            $table->dropColumn('establishment_id');
        });
    }
};
