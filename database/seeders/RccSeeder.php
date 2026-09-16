<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\Staff;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class RccSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $clerks = [
            [
                'username' => 'john_doe',
                'first_name' => 'John',
                'last_name' => 'Doe',
                'email' => 'john.doe@meedo.gov',
                'contact_number' => '09201234570',
            ],
            [
                'username' => 'jane_smith',
                'first_name' => 'Jane',
                'last_name' => 'Smith',
                'email' => 'jane.smith@meedo.gov',
                'contact_number' => '09211234571',
            ],
        ];

        foreach ($clerks as $clerk) {
            $user = User::firstOrCreate([
                'username' => $clerk['username'],
            ], [
                'role' => UserRole::REVENUE_CLERK_COLLECTOR,
                'password' => Hash::make('password123'),
                'email_verified_at' => now(),
            ]);

            Staff::firstOrCreate(['user_id' => $user->user_id], [
                'first_name' => $clerk['first_name'],
                'last_name' => $clerk['last_name'],
                'email' => $clerk['email'],
                'contact_number' => $clerk['contact_number'],
                'position' => 'Revenue Clerk Collector',
                'employment_status' => 'active',
            ]);
        }

        $this->command->info('✅ Revenue Clerk Collectors seeded successfully ('.count($clerks).' clerks)');
    }
}
