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
        Schema::create('staff', function (Blueprint $table) {
        $table->id('staff_id'); // Matches your ERD Primary Key
        
        // Link to users (Personal info like first_name/last_name is already in users)
        $table->foreignId('user_id')
              ->constrained('users', 'user_id')
              ->onDelete('cascade');

        $table->string('position'); 
        $table->string('employment_status')->default('active');
        $table->timestamps();
    });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('staff');
    }
};
