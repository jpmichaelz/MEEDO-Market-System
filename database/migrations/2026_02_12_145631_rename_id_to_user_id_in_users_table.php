<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void {
        Schema::table('users', function (Blueprint $table) {
            // Rename id to user_id
            $table->renameColumn('id', 'user_id');

            // Add first_name and last_name if name exists
            if (Schema::hasColumn('users', 'name')) {
                $table->string('first_name')->nullable();
                $table->string('last_name')->nullable();
                $table->dropColumn('name'); // then drop name
            }
        });
    }

    public function down(): void {
        Schema::table('users', function (Blueprint $table) {
            $table->renameColumn('user_id', 'id');
            $table->string('name')->nullable();
            $table->dropColumn(['first_name', 'last_name']);
        });
    }
};