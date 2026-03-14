<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Staff;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class HeadRoleSeeder extends Seeder
{
    /**
     * Seed the head role users and their staff records.
     */
    public function run(): void
    {
        // Create Head Role User 1
        $headUser1 = User::create([
            'username' => 'head_admin',
            'password' => Hash::make('password123'),
            'role' => 'head',
        ]);

        // Create corresponding staff record for Head User 1
        Staff::create([
            'user_id' => $headUser1->user_id,
            'first_name' => 'Juan',
            'last_name' => 'Dela Cruz',
            'contact_number' => '09123456789',
            'email' => 'juan.delacruz@meedo.gov',
            'position' => 'Market Head Administrator',
            'employment_status' => 'active',
        ]);

        // Create Head Role User 2
        $headUser2 = User::create([
            'username' => 'head_supervisor',
            'password' => Hash::make('password123'),
            'role' => 'head',
        ]);

        // Create corresponding staff record for Head User 2
        Staff::create([
            'user_id' => $headUser2->user_id,
            'first_name' => 'Maria',
            'last_name' => 'Santos',
            'contact_number' => '09987654321',
            'email' => 'maria.santos@meedo.gov',
            'position' => 'Head of Market Operations',
            'employment_status' => 'active',
        ]);

        $this->command->info('Head role users and staff records created successfully!');
        $this->command->info('Login credentials:');
        $this->command->info('Username: head_admin, Password: password123');
        $this->command->info('Username: head_supervisor, Password: password123');
    }
}
