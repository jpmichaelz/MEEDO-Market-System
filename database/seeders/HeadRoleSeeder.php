<?php

namespace Database\Seeders;

use App\Models\Staff;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class HeadRoleSeeder extends Seeder
{
    /**
     * Seed the head role users and their staff records.
     */
    public function run(): void
    {
        // Create Head Role User
        $headUser = User::firstOrCreate([
            'username' => 'head_admin',
        ], [
            'password' => Hash::make('password123'),
            'role' => 'head',
        ]);

        // Create corresponding staff record for Head User
        Staff::firstOrCreate([
            'user_id' => $headUser->user_id,
        ], [
            'first_name' => 'Juan',
            'last_name' => 'Dela Cruz',
            'contact_number' => '09123456789',
            'email' => 'juan.delacruz@meedo.gov',
            'position' => 'Market Head Administrator',
            'employment_status' => 'active',
        ]);

        $this->command->info('✅ Head role user created successfully!');
        $this->command->info('📋 Login credentials:');
        $this->command->info('   Username: head_admin, Password: password123');
    }
}
