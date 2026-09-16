<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\Staff;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class MarketSupervisorSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $supervisors = [
            [
                'username' => 'maria_santos',
                'first_name' => 'Maria',
                'last_name' => 'Santos',
                'email' => 'maria.santos@meedo.gov',
                'contact_number' => '09171234567',
            ],
            [
                'username' => 'roberto_reyes',
                'first_name' => 'Roberto',
                'last_name' => 'Reyes',
                'email' => 'roberto.reyes@meedo.gov',
                'contact_number' => '09181234568',
            ],
            [
                'username' => 'linda_garcia',
                'first_name' => 'Linda',
                'last_name' => 'Garcia',
                'email' => 'linda.garcia@meedo.gov',
                'contact_number' => '09191234569',
            ],
        ];

        foreach ($supervisors as $supervisor) {
            $user = User::firstOrCreate([
                'username' => $supervisor['username'],
            ], [
                'role' => UserRole::SUPERVISOR,
                'password' => Hash::make('password123'),
                'email_verified_at' => now(),
            ]);

            Staff::firstOrCreate(['user_id' => $user->user_id], [
                'first_name' => $supervisor['first_name'],
                'last_name' => $supervisor['last_name'],
                'email' => $supervisor['email'],
                'contact_number' => $supervisor['contact_number'],
                'position' => 'Market Supervisor',
                'employment_status' => 'active',
            ]);
        }

        $this->command->info('✅ Market Supervisors seeded successfully ('.count($supervisors).' supervisors)');
    }
}
