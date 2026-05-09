<?php

namespace Database\Seeders;

use App\Models\LetterOfIntent;
use App\Models\RentalApplication;
use App\Models\RentalPayment;
use App\Models\StallRental;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class RentalSeeder extends Seeder
{
    /**
     * Run the database seeds.
     * 
     * Creates realistic rental workflow data:
     * 1. Letters of Intent for vendors
     * 2. Rental Applications with various statuses
     * 3. Stall Rentals for approved applications
     * 4. Payment records for active rentals
     * 
     * All data respects foreign key constraints and follows
     * the exact schema defined in migrations.
     */
    public function run(): void
    {
        $vendors = DB::table('vendors')->get();
        $availableStalls = DB::table('stalls')->where('status', 'available')->get();
        $supervisors = DB::table('staff')
            ->join('users', 'staff.user_id', '=', 'users.user_id')
            ->where('users.role', 'market_supervisor')
            ->get();
        $clerks = DB::table('staff')
            ->join('users', 'staff.user_id', '=', 'users.user_id')
            ->where('users.role', 'revenue_clerk_collector')
            ->get();

        if ($vendors->isEmpty()) {
            $this->command->error('❌ No vendors found. Run VendorSeeder first!');
            return;
        }

        if ($availableStalls->isEmpty()) {
            $this->command->error('❌ No available stalls found. Run StallSeeder first!');
            return;
        }

        $paymentMethods = ['cash', 'bank_transfer', 'gcash', 'paymaya'];
        $applicationStatuses = ['draft', 'under_review', 'approved', 'pending', 'rejected'];
        $rentalStatuses = ['active', 'expired', 'terminated', 'pending'];

        foreach ($vendors as $vendor) {
            // Create Letter of Intent
            $this->createLetterOfIntent($vendor, $supervisors);

            // Create 1-3 rental applications per vendor
            $applicationCount = rand(1, 3);
            for ($i = 0; $i < $applicationCount; $i++) {
                if ($availableStalls->isEmpty()) {
                    break;
                }

                $stall = $availableStalls->shift();
                $application = $this->createRentalApplication($vendor, $stall, $supervisors, $applicationStatuses);

                // If application is approved, create rental and payments
                if ($application && $application->application_status === 'approved') {
                    $rental = $this->createStallRental($vendor, $stall, $rentalStatuses);
                    
                    if ($rental && $rental->rental_status === 'active') {
                        $this->createRentalPayments($rental, $clerks, $paymentMethods);
                    }
                }
            }
        }

        $this->command->info('✅ Created rental workflow data:');
        $this->command->info('   - Letters of Intent: '.LetterOfIntent::count());
        $this->command->info('   - Rental Applications: '.RentalApplication::count());
        $this->command->info('   - Stall Rentals: '.StallRental::count());
        $this->command->info('   - Rental Payments: '.RentalPayment::count());
    }

    /**
     * Create Letter of Intent for a vendor.
     */
    private function createLetterOfIntent($vendor, $supervisors): void
    {
        LetterOfIntent::firstOrCreate(['vendor_id' => $vendor->vendor_id], [
            'file_path' => 'letters-of-intent/loi_'.$vendor->vendor_id.'.pdf',
            'file_name' => 'letter_of_intent_'.$vendor->vendor_id.'.pdf',
            'file_size' => rand(50000, 500000),
            'reviewed_by' => $supervisors->random()->staff_id,
            'review_date' => now()->subDays(rand(1, 30)),
        ]);
    }

    /**
     * Create Rental Application for a vendor and stall.
     */
    private function createRentalApplication($vendor, $stall, $supervisors, $applicationStatuses): ?RentalApplication
    {
        $status = $applicationStatuses[array_rand($applicationStatuses)];
        
        // Weight the status distribution (70% approved, 20% pending, 10% others)
        $rand = rand(1, 100);
        if ($rand <= 70) {
            $status = 'approved';
        } elseif ($rand <= 90) {
            $status = 'pending';
        } else {
            $status = $applicationStatuses[array_rand(['draft', 'under_review', 'rejected'])];
        }

        $application = RentalApplication::firstOrCreate([
            'vendor_id' => $vendor->vendor_id,
            'stall_id' => $stall->stall_id,
        ], [
            'application_status' => $status,
            'submitted_at' => now()->subDays(rand(5, 20)),
            'reviewed_at' => in_array($status, ['approved', 'rejected']) ? now()->subDays(rand(1, 15)) : null,
            'reviewed_by' => in_array($status, ['approved', 'rejected']) ? $supervisors->random()->user_id : null,
            'rejection_reason' => $status === 'rejected' ? 'Application does not meet requirements' : null,
            'notes' => json_encode([
                'vendor_name' => $vendor->first_name . ' ' . $vendor->last_name,
                'vendor_address' => $vendor->address,
                'vendor_contact' => $vendor->contact_number,
                'stall_number' => $stall->stall_number,
                'rental_rate' => $stall->rental_rate,
                'submission_date' => now()->subDays(rand(5, 20))->format('Y-m-d H:i:s'),
            ]),
        ]);

        // Update stall status based on application
        if ($application) {
            $newStatus = match($application->application_status) {
                'approved' => 'reserved',
                'pending', 'under_review' => 'reserved',
                default => 'available',
            };
            
            DB::table('stalls')
                ->where('stall_id', $stall->stall_id)
                ->update(['status' => $newStatus]);
        }

        return $application;
    }

    /**
     * Create Stall Rental for approved application.
     */
    private function createStallRental($vendor, $stall, $rentalStatuses): ?StallRental
    {
        $status = $rentalStatuses[array_rand($rentalStatuses)];
        
        // Weight the status distribution (80% active, 15% expired, 5% terminated)
        $rand = rand(1, 100);
        if ($rand <= 80) {
            $status = 'active';
        } elseif ($rand <= 95) {
            $status = 'expired';
        } else {
            $status = 'terminated';
        }

        $startDate = now()->subDays(rand(10, 60));
        $endDate = match($status) {
            'active' => now()->addDays(rand(30, 90)),
            'expired' => $startDate->copy()->addDays(rand(30, 60))->subDays(1),
            'terminated' => $startDate->copy()->addDays(rand(10, 30))->subDays(1),
            default => now()->addDays(90),
        };

        $rental = StallRental::firstOrCreate([
            'vendor_id' => $vendor->vendor_id,
            'stall_id' => $stall->stall_id,
        ], [
            'start_date' => $startDate,
            'end_date' => $endDate,
            'rental_status' => $status,
            'monthly_rent' => $stall->rental_rate,
            'total_amount' => $stall->rental_rate * 1.2, // With utilities
            'payment_status' => $status === 'active' ? 'paid' : ($status === 'expired' ? 'paid' : 'unpaid'),
            'notes' => 'Monthly rental with utilities included. Status: ' . $status,
        ]);

        // Update stall status
        if ($rental) {
            $newStatus = match($rental->rental_status) {
                'active' => 'occupied',
                'expired' => 'available',
                'terminated' => 'available',
                default => 'available',
            };
            
            DB::table('stalls')
                ->where('stall_id', $stall->stall_id)
                ->update(['status' => $newStatus]);
        }

        return $rental;
    }

    /**
     * Create rental payments for active rentals.
     */
    private function createRentalPayments($rental, $clerks, $paymentMethods): void
    {
        // Create 2-6 months of payment history
        $paymentCount = rand(2, 6);
        
        for ($i = 1; $i <= $paymentCount; $i++) {
            $paymentDate = $rental->start_date->copy()->addMonths($i - 1);
            
            // Skip future dates
            if ($paymentDate->isFuture()) {
                continue;
            }

            RentalPayment::firstOrCreate([
                'rental_id' => $rental->rental_id,
                'payment_date' => $paymentDate,
            ], [
                'amount' => $rental->monthly_rent,
                'payment_method' => $paymentMethods[array_rand($paymentMethods)],
                'recorded_by' => $clerks->random()->user_id,
                'notes' => 'Payment for ' . $paymentDate->format('F Y') . ' rental - Stall ' . $rental->stall->stall_number,
            ]);
        }
    }
}
