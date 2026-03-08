<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class PaymentDataSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Get existing vendors and stalls
        $vendors = DB::table('vendors')->limit(20)->get(); // Get first 20 vendors
        $occupiedStalls = DB::table('stalls')->where('status', 'occupied')->get();

        if ($vendors->isEmpty() || $occupiedStalls->isEmpty()) {
            $this->command->error('❌ No vendors or occupied stalls found. Run MarketDataSeeder first!');
            return;
        }

        // 1. Create Stall Rentals
        $rentals = [];
        foreach ($vendors as $index => $vendor) {
            if ($index < $occupiedStalls->count()) {
                $stall = $occupiedStalls[$index];
                
                $rentalId = DB::table('stall_rentals')->insertGetId([
                    'vendor_id' => $vendor->vendor_id,
                    'stall_id' => $stall->stall_id,
                    'start_date' => Carbon::now()->subMonths(6)->startOfMonth(),
                    'end_date' => Carbon::now()->addMonths(6)->endOfMonth(),
                    'rental_status' => 'active',
                    'monthly_rent' => $stall->rental_rate,
                    'notes' => 'Sample rental for ' . $vendor->first_name . ' ' . $vendor->last_name,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

                // 2. Create Rental Payments for this rental
                $this->createRentalPayments($rentalId, $stall->rental_rate);

                // 3. Create Water Billing for this rental
                $this->createWaterBilling($rentalId, $stall->stall_id);
            }
        }

        $this->command->info('✅ Created ' . DB::table('stall_rentals')->count() . ' stall rentals');
        $this->command->info('✅ Created ' . DB::table('rental_payments')->count() . ' rental payments');
        $this->command->info('✅ Created ' . DB::table('water_billing')->count() . ' water billing records');
    }

    private function createRentalPayments($rentalId, $monthlyRent): void
    {
        $paymentStatuses = ['completed', 'pending', 'overdue'];
        $paymentMethods = ['GCash', 'Bank Transfer', 'Cash', 'PayMaya'];
        
        // Create payments for the last 6 months
        for ($i = 5; $i >= 0; $i--) {
            $dueDate = Carbon::now()->subMonths($i)->endOfMonth();
            $status = $paymentStatuses[array_rand($paymentStatuses)];
            
            $paymentDate = null;
            $paymentMethod = null;
            
            if ($status === 'completed') {
                $paymentDate = $dueDate->copy()->subDays(rand(1, 10));
                $paymentMethod = $paymentMethods[array_rand($paymentMethods)];
            } elseif ($status === 'overdue') {
                $status = 'pending'; // Overdue payments are still pending but past due date
            }

            DB::table('rental_payments')->insert([
                'rental_id' => $rentalId,
                'amount_due' => $monthlyRent,
                'amount_paid' => $status === 'completed' ? $monthlyRent : 0,
                'due_date' => $dueDate,
                'payment_date' => $paymentDate,
                'payment_status' => $status,
                'payment_method' => $paymentMethod,
                'recorded_by' => 1, // Assuming user with ID 1 exists
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }

    private function createWaterBilling($rentalId, $stallId): void
    {
        $waterRates = [109.46, 115.00, 120.50]; // Different water rates
        $statuses = ['paid', 'pending', 'overdue'];
        $paymentMethods = ['GCash', 'Bank Transfer', 'Cash'];
        
        // Create water billing for the last 3 months
        for ($i = 2; $i >= 0; $i--) {
            $periodStart = Carbon::now()->subMonths($i)->startOfMonth();
            $periodEnd = Carbon::now()->subMonths($i)->endOfMonth();
            
            // Generate realistic water readings
            $previousReading = rand(1000, 5000);
            $presentReading = $previousReading + rand(5, 25); // 5-25 units usage
            $usage = $presentReading - $previousReading;
            $rate = $waterRates[array_rand($waterRates)];
            $totalBilling = $usage * $rate;
            
            $status = $statuses[array_rand($statuses)];
            
            $paymentDate = null;
            $paymentMethod = null;
            
            if ($status === 'paid') {
                $paymentDate = $periodEnd->copy()->addDays(rand(1, 15));
                $paymentMethod = $paymentMethods[array_rand($paymentMethods)];
            }

            DB::table('water_billing')->insert([
                'rental_id' => $rentalId,
                'stall_id' => $stallId,
                'previous_reading' => $previousReading,
                'present_reading' => $presentReading,
                'usage' => $usage,
                'rate' => $rate,
                'total_billing' => $totalBilling,
                'billing_period_start' => $periodStart,
                'billing_period_end' => $periodEnd,
                'payment_date' => $paymentDate,
                'status' => $status,
                'payment_method' => $paymentMethod,
                'recorded_by' => 1,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }
}
