<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Vendor;
use App\Models\Staff;
use App\Models\Section;
use App\Models\Stall;
use App\Models\StallRental;
use App\Models\RentalApplication;
use App\Models\RentalPayment;
use App\Models\LetterOfIntent;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class ComprehensiveTestDataSeeder extends Seeder
{
    public function run(): void
    {
        // Use raw SQL to check if sections table exists
        try {
            $sectionsExist = \DB::select("SHOW TABLES LIKE 'sections'");
            if (empty($sectionsExist)) {
                $this->command->error('Sections table not found. Please ensure the database is properly set up.');
                return;
            }
        } catch (\Exception $e) {
            $this->command->error('Database connection error: ' . $e->getMessage());
            return;
        }

        // Check if sections exist, if not create them
        if (Section::count() === 0) {
            $sections = [
                ['section_name' => 'Meat Section', 'description' => 'Fresh meat and poultry products'],
                ['section_name' => 'Fish Section', 'description' => 'Fresh and processed seafood'],
                ['section_name' => 'Vegetable Section', 'description' => 'Fresh vegetables and produce'],
                ['section_name' => 'Gymnasium', 'description' => 'Public Gymnasium Stalls'],
            ];

            foreach ($sections as $section) {
                Section::create($section);
            }
        }

        // Create Market Supervisors (only if they don't exist)
        $supervisors = [
            ['username' => 'maria_santos', 'first_name' => 'Maria', 'last_name' => 'Santos', 'email' => 'maria.santos@meedo.gov'],
            ['username' => 'roberto_reyes', 'first_name' => 'Roberto', 'last_name' => 'Reyes', 'email' => 'roberto.reyes@meedo.gov'],
            ['username' => 'linda_garcia', 'first_name' => 'Linda', 'last_name' => 'Garcia', 'email' => 'linda.garcia@meedo.gov'],
            ['username' => 'carlos_mendoza', 'first_name' => 'Carlos', 'last_name' => 'Mendoza', 'email' => 'carlos.mendoza@meedo.gov'],
            ['username' => 'elena_castro', 'first_name' => 'Elena', 'last_name' => 'Castro', 'email' => 'elena.castro@meedo.gov'],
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
                'contact_number' => '09' . rand(100000000, 999999999),
                'position' => 'Market Supervisor',
                'employment_status' => 'active',
            ]);
        }

        // Create Revenue Clerk Collectors (only if they don't exist)
        $clerks = [
            ['username' => 'john_doe', 'first_name' => 'John', 'last_name' => 'Doe', 'email' => 'john.doe@meedo.gov'],
            ['username' => 'jane_smith', 'first_name' => 'Jane', 'last_name' => 'Smith', 'email' => 'jane.smith@meedo.gov'],
            ['username' => 'michael_brown', 'first_name' => 'Michael', 'last_name' => 'Brown', 'email' => 'michael.brown@meedo.gov'],
            ['username' => 'sarah_jones', 'first_name' => 'Sarah', 'last_name' => 'Jones', 'email' => 'sarah.jones@meedo.gov'],
            ['username' => 'david_wilson', 'first_name' => 'David', 'last_name' => 'Wilson', 'email' => 'david.wilson@meedo.gov'],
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
                'contact_number' => '09' . rand(100000000, 999999999),
                'position' => 'Revenue Clerk Collector',
                'employment_status' => 'active',
            ]);
        }

        // Create Stalls (only if needed)
        if (Stall::count() < 10) {
            $stallData = [
                ['section_name' => 'Meat Section', 'stall_number' => 'M-001', 'rental_rate' => 1500.00, 'status' => 'available'],
                ['section_name' => 'Meat Section', 'stall_number' => 'M-002', 'rental_rate' => 1500.00, 'status' => 'available'],
                ['section_name' => 'Fish Section', 'stall_number' => 'F-001', 'rental_rate' => 1200.00, 'status' => 'available'],
                ['section_name' => 'Fish Section', 'stall_number' => 'F-002', 'rental_rate' => 1200.00, 'status' => 'available'],
                ['section_name' => 'Vegetable Section', 'stall_number' => 'V-001', 'rental_rate' => 800.00, 'status' => 'available'],
                ['section_name' => 'Vegetable Section', 'stall_number' => 'V-002', 'rental_rate' => 800.00, 'status' => 'available'],
                ['section_name' => 'Gymnasium', 'stall_number' => 'GYM-001', 'rental_rate' => 1200.00, 'status' => 'available'],
                ['section_name' => 'Gymnasium', 'stall_number' => 'GYM-002', 'rental_rate' => 1200.00, 'status' => 'available'],
                ['section_name' => 'Gymnasium', 'stall_number' => 'GYM-003', 'rental_rate' => 1200.00, 'status' => 'available'],
                ['section_name' => 'Gymnasium', 'stall_number' => 'GYM-004', 'rental_rate' => 1200.00, 'status' => 'available'],
            ];

            foreach ($stallData as $stall) {
                $section = Section::where('section_name', $stall['section_name'])->first();
                if ($section && !Stall::where('stall_number', $stall['stall_number'])->exists()) {
                    Stall::create([
                        'section_id' => $section->section_id,
                        'stall_number' => $stall['stall_number'],
                        'rental_rate' => $stall['rental_rate'],
                        'status' => $stall['status'],
                        'establishment' => $stall['section_name'] === 'Gymnasium' ? 'public_gymnasium' : 'public_market',
                    ]);
                }
            }
        }

        // Create Vendors with complete data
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
        ];

        foreach ($vendors as $vendorData) {
            // Create User
            $user = User::firstOrCreate([
                'username' => $vendorData['username'],
                'role' => 'vendor',
            ], [
                'password' => Hash::make('password123'),
                'email_verified_at' => now(),
            ]);

            // Get a random supervisor
            $supervisor = Staff::where('position', 'Market Supervisor')->inRandomOrder()->first();

            // Create Vendor
            $vendor = Vendor::firstOrCreate(['user_id' => $user->user_id], [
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

            // Create Letter of Intent
            $this->createLetterOfIntent($vendor);

            // Create Rental Applications
            $this->createRentalApplications($vendor);

            // Create Stall Rentals and Payments
            $this->createStallRentalsAndPayments($vendor);
        }

        $this->command->info('Comprehensive test data created successfully!');
        $this->command->info('Login credentials: username / password123');
        $this->command->info('Created:');
        $this->command->info('- 5 Market Supervisors');
        $this->command->info('- 5 Revenue Clerk Collectors');
        $this->command->info('- 5 Vendors with complete data');
        $this->command->info('- Letters of Intent for each vendor');
        $this->command->info('- Rental applications and stall rentals');
        $this->command->info('- Payment records');
    }

    private function createLetterOfIntent(Vendor $vendor): void
    {
        LetterOfIntent::firstOrCreate(['vendor_id' => $vendor->vendor_id], [
            'file_path' => 'letter-of-intent/sample_' . $vendor->vendor_id . '.pdf',
            'file_name' => 'letter_of_intent_' . $vendor->vendor_id . '.pdf',
            'file_size' => rand(50000, 500000),
            'reviewed_by' => Staff::where('position', 'Market Supervisor')->inRandomOrder()->first()->staff_id,
            'review_date' => now()->subDays(rand(1, 30)),
        ]);
    }

    private function createRentalApplications(Vendor $vendor): void
    {
        $stalls = Stall::where('status', 'available')->inRandomOrder()->limit(2)->get();
        
        foreach ($stalls as $stall) {
            RentalApplication::firstOrCreate([
                'vendor_id' => $vendor->vendor_id,
                'stall_id' => $stall->stall_id,
            ], [
                'application_status' => 'approved',
                'submitted_at' => now()->subDays(rand(5, 20)),
                'reviewed_at' => now()->subDays(rand(1, 15)),
                'reviewed_by' => Staff::where('position', 'Market Supervisor')->inRandomOrder()->first()->user_id,
                'notes' => json_encode([
                    'name' => $vendor->first_name . ' ' . $vendor->last_name,
                    'address' => $vendor->address,
                    'birthdate' => $vendor->birthdate,
                    'sex' => $vendor->sex,
                    'residence' => $vendor->residence,
                    'civilStatus' => $vendor->civil_status,
                    'occupation' => $vendor->occupation,
                    'annualGrossIncome' => $vendor->annual_gross_income,
                    'contact_number' => $vendor->contact_number,
                    'submitted_by' => $vendor->user->username,
                    'submitted_at' => now()->subDays(rand(5, 20))->format('Y-m-d H:i:s'),
                ]),
            ]);

            // Update stall status
            $stall->update(['status' => 'reserved']);
        }
    }

    private function createStallRentalsAndPayments(Vendor $vendor): void
    {
        $applications = RentalApplication::where('vendor_id', $vendor->vendor_id)
            ->where('application_status', 'approved')
            ->get();

        foreach ($applications as $application) {
            $stall = $application->stall;
            
            // Create Stall Rental
            $rental = StallRental::firstOrCreate([
                'vendor_id' => $vendor->vendor_id,
                'stall_id' => $stall->stall_id,
            ], [
                'start_date' => now()->subDays(rand(10, 60)),
                'end_date' => now()->addDays(rand(30, 90)),
                'rental_status' => 'active',
                'monthly_rent' => $stall->rental_rate,
                'total_amount' => $stall->rental_rate * 1.2, // With utilities
                'payment_status' => 'paid',
                'notes' => 'Monthly rental with water and electricity included',
            ]);

            // Update stall status
            $stall->update(['status' => 'occupied']);

            // Create Payments
            $this->createPayments($rental);
        }
    }

    private function createPayments(StallRental $rental): void
    {
        $paymentMethods = ['cash', 'bank_transfer', 'gcash', 'paymaya'];
        
        // Create 2-3 payments per rental
        for ($i = 1; $i <= rand(2, 3); $i++) {
            $paymentDate = $rental->start_date->copy()->addMonths($i - 1);
            $amount = $rental->monthly_rent;
            
            RentalPayment::firstOrCreate([
                'rental_id' => $rental->rental_id,
                'payment_date' => $paymentDate,
            ], [
                'amount' => $amount,
                'payment_method' => $paymentMethods[array_rand($paymentMethods)],
                'recorded_by' => Staff::where('position', 'Revenue Clerk Collector')->inRandomOrder()->first()->user_id,
                'notes' => 'Payment for ' . $paymentDate->format('F Y') . ' rental',
            ]);
        }
    }
}
