<?php

namespace Database\Seeders;

use App\Models\Staff;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     * 
     * Creates users for all roles defined in the migration schema:
     * - head: Head administrators
     * - market_supervisor: Market supervisors 
     * - revenue_clerk_collector: Revenue clerks
     * - accountant_officer: Accountants
     * - vendor: Vendors (created in VendorSeeder)
     * 
     * Each user gets a corresponding staff record with proper relationships.
     */
    public function run(): void
    {
        // Head Administrators
        $head = [
            'username' => 'head_admin',
            'first_name' => 'Juan',
            'last_name' => 'Dela Cruz',
            'email' => 'juan.delacruz@meedo.gov',
            'position' => 'Market Head Administrator',
        ];

        $user = User::firstOrCreate([
            'username' => $head['username'],
            'role' => 'head',
        ], [
            'password' => Hash::make('password123'),
            'email_verified_at' => now(),
        ]);

        Staff::firstOrCreate(['user_id' => $user->user_id], [
            'first_name' => $head['first_name'],
            'last_name' => $head['last_name'],
            'email' => $head['email'],
            'contact_number' => $this->generatePhoneNumber(),
            'position' => $head['position'],
            'employment_status' => 'active',
        ]);

        
        $this->command->info('✅ Created users and staff records:');
        $this->command->info('   - 1 Head Administrator');
    }

    /**
     * Generate a realistic Philippine phone number.
     */
    private function generatePhoneNumber(): string
    {
        return '09' . rand(100000000, 999999999);
    }
}
