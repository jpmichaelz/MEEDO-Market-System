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

        $table->string('contact_number')->nullable()->after('email')->change();
        $table->integer('age')->nullable()->after('contact_number')->change();
        $table->string('sex')->nullable()->after('age')->change();
        $table->string('civil_status')->nullable()->after('sex')->change();
        $table->string('occupation')->nullable()->after('civil_status')->change();
        $table->decimal('annual_gross_income', 12, 2)->nullable()->after('occupation')->change();
        $table->string('address')->nullable()->after('annual_gross_income')->change();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        //
    }
};
