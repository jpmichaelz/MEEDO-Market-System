<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Staff;
use App\Enums\UserRole;

class CreateStaffForSupervisorsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Get all staff users who don't have staff records
        $staffUsersWithoutStaff = User::whereIn('role', [UserRole::SUPERVISOR, UserRole::REVENUE_CLERK_COLLECTOR])
            ->whereDoesntHave('staff')
            ->get();

        foreach ($staffUsersWithoutStaff as $user) {
            // Determine position based on role
            $position = match($user->role) {
                UserRole::SUPERVISOR => 'Market Supervisor',
                UserRole::REVENUE_CLERK_COLLECTOR => 'Revenue Clerk Collector',
                default => 'Staff',
            };

            // Create staff record
            Staff::create([
                'user_id' => $user->user_id,
                'first_name' => $user->name ?? 'Unknown', // Fallback to name field if available
                'last_name' => '', // Will need to be updated manually
                'contact_number' => '', // Will need to be updated manually
                'position' => $position,
                'employment_status' => 'active',
            ]);
        }

        $this->command->info('Created staff records for ' . $staffUsersWithoutStaff->count() . ' staff users.');
    }
}
