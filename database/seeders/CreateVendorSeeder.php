<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Vendor;
use Illuminate\Support\Facades\Hash;

class CreateVendorSeeder extends Seeder
{
    public function run(): void
    {
        // Create specific test vendors with predictable data
        $testVendors = [
            [
                'username' => 'test_vendor_1',
                'email' => 'juan.vendor@test.com',
                'first_name' => 'Juan',
                'last_name' => 'Dela Cruz',
                'contact_number' => '09123456789',
            ],
            [
                'username' => 'test_vendor_2',
                'email' => 'maria.vendor@test.com',
                'first_name' => 'Maria',
                'last_name' => 'Santos',
                'contact_number' => '09234567890',
            ],
            [
                'username' => 'test_vendor_3',
                'email' => 'roberto.vendor@test.com',
                'first_name' => 'Roberto',
                'last_name' => 'Reyes',
                'contact_number' => '09345678901',
            ],
        ];

        foreach ($testVendors as $vendorData) {
            Vendor::factory()->withUserData([
                'username' => $vendorData['username'],
                'password' => Hash::make('password123'),
                'email_verified_at' => now(),
            ])->create([
                'email' => $vendorData['email'],
                'first_name' => $vendorData['first_name'],
                'last_name' => $vendorData['last_name'],
                'contact_number' => $vendorData['contact_number'],
                'approval_status' => 'pending', // Set to pending so they need approval
            ]);
        }

        $this->command->info('Vendor test users created successfully!');
        $this->command->info('Login credentials: username / password123');
        $this->command->info('Created 3 vendor users with pending approval status');
    }
}
