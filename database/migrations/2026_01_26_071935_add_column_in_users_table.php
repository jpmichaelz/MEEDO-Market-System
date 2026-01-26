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
    Schema::table('users', function (Blueprint $table) {

        $table->string('role')->default('vendor');
        $table->string('status')->default('active');

        $table->string('contact_number')->nullable();
        $table->string('address')->nullable();

        $table->integer('age')->nullable();
        $table->string('sex')->nullable();
        $table->string('civil_status')->nullable();
        $table->string('occupation')->nullable();

        $table->decimal('annual_gross_income', 12, 2)->nullable();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'role',
                'status',
                'contact_number',
                'address',
                'age',
                'sex',
                'civil_status',
                'occupation',
                'annual_gross_income',
            ]);
        });
    }
};
