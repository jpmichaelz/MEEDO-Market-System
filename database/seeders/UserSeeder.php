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

        // Market Supervisors
        $supervisors = [
            ['username' => 'maria_santos', 'first_name' => 'Maria', 'last_name' => 'Santos', 'email' => 'maria.santos@meedo.gov'],
            ['username' => 'roberto_reyes', 'first_name' => 'Roberto', 'last_name' => 'Reyes', 'email' => 'roberto.reyes@meedo.gov'],
            ['username' => 'linda_garcia', 'first_name' => 'Linda', 'last_name' => 'Garcia', 'email' => 'linda.garcia@meedo.gov'],
        ];

        foreach ($supervisors as $supervisor) {
            $user = User::firstOrCreate([
                'username' => $supervisor['username'],
                'role' => 'market_supervisor',
            ], [
                'password' => Hash::make('password123'),
                'email_verified_at' => now(),
            ]);

            Staff::firstOrCreate(['user_id' => $user->user_id], [
                'first_name' => $supervisor['first_name'],
                'last_name' => $supervisor['last_name'],
                'email' => $supervisor['email'],
                'contact_number' => $this->generatePhoneNumber(),
                'position' => 'Market Supervisor',
                'employment_status' => 'active',
            ]);
        }

        // Revenue Clerk Collectors
        $clerks = [
            ['username' => 'john_doe', 'first_name' => 'John', 'last_name' => 'Doe', 'email' => 'john.doe@meedo.gov'],
            ['username' => 'jane_smith', 'first_name' => 'Jane', 'last_name' => 'Smith', 'email' => 'jane.smith@meedo.gov'],
        ];

        foreach ($clerks as $clerk) {
            $user = User::firstOrCreate([
                'username' => $clerk['username'],
                'role' => 'revenue_clerk_collector',
            ], [
                'password' => Hash::make('password123'),
                'email_verified_at' => now(),
            ]);

            Staff::firstOrCreate(['user_id' => $user->user_id], [
                'first_name' => $clerk['first_name'],
                'last_name' => $clerk['last_name'],
                'email' => $clerk['email'],
                'contact_number' => $this->generatePhoneNumber(),
                'position' => 'Revenue Clerk Collector',
                'employment_status' => 'active',
            ]);
        }

        $this->command->info('✅ Created users and staff records:');
        $this->command->info('   - 1 Head Administrator');
        $this->command->info('   - 3 Market Supervisors');
        $this->command->info('   - 2 Revenue Clerk Collectors');
    }

    /**
     * Generate a realistic Philippine phone number.
     */
    private function generatePhoneNumber(): string
    {
        return '09'.rand(100000000, 999999999);
    }
}
