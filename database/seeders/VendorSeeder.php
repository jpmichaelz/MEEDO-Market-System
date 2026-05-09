<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Vendor;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class VendorSeeder extends Seeder
{
    /**
     * Run the database seeds.
     * 
     * Creates realistic vendor records with complete data integrity.
     * Each vendor has:
     * - User account with vendor role
     * - Complete personal and business information
     * - Assigned supervisor for oversight
     * - Proper approval workflow status
     */
    public function run(): void
    {
        // Get available supervisors
        $supervisors = DB::table('staff')
            ->join('users', 'staff.user_id', '=', 'users.user_id')
            ->where('users.role', 'market_supervisor')
            ->where('staff.employment_status', 'active')
            ->get();

        if ($supervisors->isEmpty()) {
            $this->command->error('❌ No active market supervisors found. Run UserSeeder first!');
            return;
        }

        $vendors = [
            [
                'username' => 'juan_dela_cruz',
                'first_name' => 'Juan',
                'last_name' => 'Dela Cruz',
                'email' => 'juan.delacruz@email.com',
                'address' => 'Barangay 1, Balingasag, Misamis Oriental',
                'birthdate' => '1985-05-15',
                'sex' => 'male',
                'residence' => 'Balingasag, Misamis Oriental',
                'civil_status' => 'married',
                'occupation' => 'Business Owner',
                'annual_gross_income' => 150000.00,
                'contact_number' => '09123456789',
            ],
            [
                'username' => 'maria_santos_vendor',
                'first_name' => 'Maria',
                'last_name' => 'Santos',
                'email' => 'maria.santos@email.com',
                'address' => 'Barangay 2, Balingasag, Misamis Oriental',
                'birthdate' => '1990-08-22',
                'sex' => 'female',
                'residence' => 'Balingasag, Misamis Oriental',
                'civil_status' => 'single',
                'occupation' => 'Merchant',
                'annual_gross_income' => 120000.00,
                'contact_number' => '09234567890',
            ],
            [
                'username' => 'roberto_reyes_vendor',
                'first_name' => 'Roberto',
                'last_name' => 'Reyes',
                'email' => 'roberto.reyes@email.com',
                'address' => 'Barangay 3, Balingasag, Misamis Oriental',
                'birthdate' => '1982-12-10',
                'sex' => 'male',
                'residence' => 'Balingasag, Misamis Oriental',
                'civil_status' => 'married',
                'occupation' => 'Fish Vendor',
                'annual_gross_income' => 95000.00,
                'contact_number' => '09345678901',
            ],
            [
                'username' => 'linda_garcia_vendor',
                'first_name' => 'Linda',
                'last_name' => 'Garcia',
                'email' => 'linda.garcia@email.com',
                'address' => 'Barangay 4, Balingasag, Misamis Oriental',
                'birthdate' => '1988-03-18',
                'sex' => 'female',
                'residence' => 'Balingasag, Misamis Oriental',
                'civil_status' => 'widowed',
                'occupation' => 'Vegetable Seller',
                'annual_gross_income' => 85000.00,
                'contact_number' => '09456789012',
            ],
            [
                'username' => 'carlos_mendoza_vendor',
                'first_name' => 'Carlos',
                'last_name' => 'Mendoza',
                'email' => 'carlos.mendoza@email.com',
                'address' => 'Barangay 5, Balingasag, Misamis Oriental',
                'birthdate' => '1992-07-25',
                'sex' => 'male',
                'residence' => 'Balingasag, Misamis Oriental',
                'civil_status' => 'single',
                'occupation' => 'Gym Instructor',
                'annual_gross_income' => 110000.00,
                'contact_number' => '09567890123',
            ],
            [
                'username' => 'elena_castro_vendor',
                'first_name' => 'Elena',
                'last_name' => 'Castro',
                'email' => 'elena.castro@email.com',
                'address' => 'Barangay 6, Balingasag, Misamis Oriental',
                'birthdate' => '1987-11-30',
                'sex' => 'female',
                'residence' => 'Balingasag, Misamis Oriental',
                'civil_status' => 'married',
                'occupation' => 'Food Stall Owner',
                'annual_gross_income' => 135000.00,
                'contact_number' => '09678901234',
            ],
            [
                'username' => 'david_wilson_vendor',
                'first_name' => 'David',
                'last_name' => 'Wilson',
                'email' => 'david.wilson@email.com',
                'address' => 'Barangay 7, Balingasag, Misamis Oriental',
                'birthdate' => '1984-09-12',
                'sex' => 'male',
                'residence' => 'Balingasag, Misamis Oriental',
                'civil_status' => 'married',
                'occupation' => 'Dry Goods Seller',
                'annual_gross_income' => 100000.00,
                'contact_number' => '09789012345',
            ],
            [
                'username' => 'sarah_jones_vendor',
                'first_name' => 'Sarah',
                'last_name' => 'Jones',
                'email' => 'sarah.jones@email.com',
                'address' => 'Barangay 8, Balingasag, Misamis Oriental',
                'birthdate' => '1991-04-08',
                'sex' => 'female',
                'residence' => 'Balingasag, Misamis Oriental',
                'civil_status' => 'single',
                'occupation' => 'General Merchandise',
                'annual_gross_income' => 125000.00,
                'contact_number' => '09890123456',
            ],
        ];

        foreach ($vendors as $index => $vendorData) {
            // Create User account
            $user = User::firstOrCreate([
                'username' => $vendorData['username'],
                'role' => 'vendor',
            ], [
                'password' => Hash::make('password123'),
                'email_verified_at' => now(),
            ]);

            // Assign supervisor in round-robin fashion
            $supervisor = $supervisors[$index % $supervisors->count()];

            // Create Vendor record
            Vendor::firstOrCreate(['user_id' => $user->user_id], [
                'email' => $vendorData['email'],
                'first_name' => $vendorData['first_name'],
                'last_name' => $vendorData['last_name'],
                'supervisor_id' => $supervisor->user_id,
                'address' => $vendorData['address'],
                'birthdate' => $vendorData['birthdate'],
                'sex' => $vendorData['sex'],
                'residence' => $vendorData['residence'],
                'civil_status' => $vendorData['civil_status'],
                'occupation' => $vendorData['occupation'],
                'annual_gross_income' => $vendorData['annual_gross_income'],
                'contact_number' => $vendorData['contact_number'],
                'account_status' => 'active',
                'approval_status' => 'approved',
            ]);
        }

        $this->command->info('✅ Created '.count($vendors).' vendors with complete data');
        $this->command->info('   - All vendors have active accounts');
        $this->command->info('   - Each vendor assigned to a market supervisor');
        $this->command->info('   - Complete personal and business information');
    }
}
