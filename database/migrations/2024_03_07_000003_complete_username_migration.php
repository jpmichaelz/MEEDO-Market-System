<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Generate unique usernames for users that don't have one
        $users = DB::table('users')->whereNull('username')->orWhere('username', '')->get();
        foreach ($users as $user) {
            if ($user->email) {
                $baseUsername = substr($user->email, 0, strpos($user->email, '@'));
                $username = $baseUsername;
                $counter = 1;
                
                // Ensure username is unique
                while (DB::table('users')->where('username', $username)->where('user_id', '!=', $user->user_id)->exists()) {
                    $username = $baseUsername . $counter;
                    $counter++;
                }
                
                DB::table('users')
                    ->where('user_id', $user->user_id)
                    ->update(['username' => $username]);
            } else {
                // Generate username for users without email
                $username = 'user_' . $user->user_id;
                DB::table('users')
                    ->where('user_id', $user->user_id)
                    ->update(['username' => $username]);
            }
        }

        // Add email column to vendors table if it doesn't exist
        if (!Schema::hasColumn('vendors', 'email')) {
            Schema::table('vendors', function (Blueprint $table) {
                $table->string('email')->after('user_id');
            });
        }

        // Migrate email data from users to appropriate tables based on role
        DB::statement('
            UPDATE staff s 
            JOIN users u ON s.user_id = u.user_id 
            SET s.email = u.email 
            WHERE u.role IN ("market_supervisor", "head", "accountant_officer", "revenue_clerk_collector") 
            AND u.email IS NOT NULL
        ');

        DB::statement('
            UPDATE vendors v 
            JOIN users u ON v.user_id = u.user_id 
            SET v.email = u.email 
            WHERE u.role = "vendor" 
            AND u.email IS NOT NULL
        ');

        // Remove email from users table
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('email');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Add back email column to users table
        Schema::table('users', function (Blueprint $table) {
            $table->string('email')->unique()->after('username');
        });

        // Migrate email back from staff and vendor tables to users
        DB::statement('
            UPDATE users u 
            LEFT JOIN staff s ON u.user_id = s.user_id 
            LEFT JOIN vendors v ON u.user_id = v.user_id 
            SET u.email = COALESCE(s.email, v.email)
        ');

        Schema::table('vendors', function (Blueprint $table) {
            $table->dropColumn('email');
        });
    }
};
