<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\Staff;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class HeadSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $head = [
            'username' => 'head_admin',
            'first_name' => 'Juan',
            'last_name' => 'Dela Cruz',
            'email' => 'juan.delacruz@meedo.gov',
            'contact_number' => '09123456789',
            'position' => 'Market Head Administrator',
        ];

        $user = User::firstOrCreate([
            'username' => $head['username'],
        ], [
            'role' => UserRole::HEAD,
            'password' => Hash::make('Password123!'),
            'email_verified_at' => now(),
        ]);

        Staff::firstOrCreate(['user_id' => $user->user_id], [
            'first_name' => $head['first_name'],
            'last_name' => $head['last_name'],
            'email' => $head['email'],
            'contact_number' => $head['contact_number'],
            'position' => $head['position'],
            'employment_status' => 'active',
        ]);

        $this->command->info('✅ Head administrator seeded successfully (head_admin / Password123!)');
    }
}
