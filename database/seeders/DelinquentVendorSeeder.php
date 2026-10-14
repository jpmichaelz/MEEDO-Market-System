<?php

namespace Database\Seeders;

use App\Enums\RentalPaymentStatus;
use App\Enums\UserRole;
use App\Models\RentalBill;
use App\Models\RentalPayment;
use App\Models\Stall;
use App\Models\StallRental;
use App\Models\User;
use App\Models\Vendor;
use App\Notifications\PaymentOverdueNotification;
use App\Services\NotificationService;
use App\Services\VendorQrCodeService;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DelinquentVendorSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * Seeds a vendor with 3 consecutive overdue monthly rental bills (₱4,500 total).
     * Used for verifying:
     * 1. 3-Strike Escalation & Kick Policy in MEEDO market guidelines.
     * 2. Stall Mapping display of "Missed Payments" (delinquent status).
     * 3. Vendor Billing Dashboard overdue invoices, alerts, and counters.
     * 4. Market Supervisor contract termination for non_payment (Blacklist).
     */
    public function run(): void
    {
        $monthlyRate = 1500.00;

        // 1. Find or create the vendor user
        $user = User::withTrashed()->where('username', 'overdue_vendor')->first();
        if ($user) {
            $user->restore();
            $user->update([
                'password' => Hash::make('password123'),
                'role' => UserRole::VENDOR->value,
                'email_verified_at' => now(),
            ]);
        } else {
            $user = User::create([
                'username' => 'overdue_vendor',
                'password' => Hash::make('password123'),
                'role' => UserRole::VENDOR->value,
                'email_verified_at' => now(),
            ]);
        }

        // 2. Find or create the vendor profile
        $vendor = Vendor::withTrashed()->where('user_id', $user->user_id)->first();
        if ($vendor) {
            $vendor->restore();
            $vendor->update([
                'first_name' => 'Pedro',
                'last_name' => 'Penduko',
                'email' => 'overdue.vendor@meedo.gov.ph',
                'contact_number' => '09170003333',
                'address' => 'Poblacion, Balingasag, Misamis Oriental',
                'birthdate' => '1985-06-15',
                'sex' => 'male',
                'civil_status' => 'married',
                'occupation' => 'Retail Merchant',
                'annual_gross_income' => 120000,
                'account_status' => 'active',
                'approval_status' => 'approved',
                'record_source' => 'walk_in_digital',
            ]);
        } else {
            $vendor = Vendor::create([
                'user_id' => $user->user_id,
                'first_name' => 'Pedro',
                'last_name' => 'Penduko',
                'email' => 'overdue.vendor@meedo.gov.ph',
                'contact_number' => '09170003333',
                'address' => 'Poblacion, Balingasag, Misamis Oriental',
                'birthdate' => '1985-06-15',
                'sex' => 'male',
                'civil_status' => 'married',
                'occupation' => 'Retail Merchant',
                'annual_gross_income' => 120000,
                'account_status' => 'active',
                'approval_status' => 'approved',
                'record_source' => 'walk_in_digital',
            ]);
        }

        // Ensure QR code is generated for vendor card / scanner
        app(VendorQrCodeService::class)->ensureQrCode($vendor);

        // 3. Find suitable stall in Public Market (prefer MARKET-2 or any available)
        $stall = Stall::whereHas('establishment', fn ($q) => $q->where('name', 'public_market'))
            ->where(function ($q) use ($vendor) {
                $q->where('status', 'available')
                    ->orWhereHas('stallRentals', fn ($rq) => $rq->where('vendor_id', $vendor->vendor_id));
            })
            ->first();

        if (! $stall) {
            $stall = Stall::where('status', 'available')->first();
        }

        if (! $stall) {
            $this->command->error('❌ No stall found to assign to overdue vendor.');

            return;
        }

        $stall->update([
            'status' => 'occupied',
            'rental_rate' => $monthlyRate,
        ]);

        // 4. Ensure previous test rental is reset cleanly
        StallRental::where('vendor_id', $vendor->vendor_id)->forceDelete();

        // 5. Create active StallRental (started 4 months ago)
        $rental = StallRental::create([
            'vendor_id' => $vendor->vendor_id,
            'stall_id' => $stall->stall_id,
            'occupancy_start_date' => now()->subMonths(4)->startOfMonth()->toDateString(),
            'start_date' => now()->subMonths(4)->startOfMonth()->toDateString(),
            'end_date' => now()->addMonths(8)->endOfMonth()->toDateString(),
            'monthly_rent' => $monthlyRate,
            'total_amount' => $monthlyRate * 12,
            'current_balance' => $monthlyRate * 3, // 3 months overdue
            'rental_status' => 'active',
            'payment_status' => 'overdue',
            'record_source' => 'walk_in_digital',
            'notes' => 'Account flagged: 3 consecutive months overdue. Subject to Kick Policy review.',
        ]);

        // 6. Record security deposit payment (settled 4 months ago)
        RentalPayment::create([
            'rental_id' => $rental->rental_id,
            'payment_tracking_number' => 'DEP-OVERDUE-'.str_pad($vendor->vendor_id, 4, '0', STR_PAD_LEFT),
            'or_number' => 'OR-DEP-'.str_pad($vendor->vendor_id, 4, '0', STR_PAD_LEFT),
            'payment_type' => 'security_deposit',
            'amount' => $monthlyRate,
            'payment_date' => now()->subMonths(4)->startOfMonth()->toDateString(),
            'payment_method' => 'cash',
            'status' => RentalPaymentStatus::COMPLETED,
            'notes' => 'Initial security deposit payment confirmed upon stall assignment.',
        ]);

        // 7. Generate 3 consecutive overdue bills
        $overdueMonths = [
            [
                'month_offset' => 3,
                'bill_suffix' => '01',
                'stage' => '1st Late (Warning Notice - 5 Days Grace Period)',
            ],
            [
                'month_offset' => 2,
                'bill_suffix' => '02',
                'stage' => '2nd Late (Formal Violation - Office Meeting Required)',
            ],
            [
                'month_offset' => 1,
                'bill_suffix' => '03',
                'stage' => '3rd Late (Kick Policy - Contract Cancellation & Blacklist)',
            ],
        ];

        foreach ($overdueMonths as $info) {
            $billingMonth = now()->subMonths($info['month_offset'])->startOfMonth();
            $dueDate = $billingMonth->copy()->addDays(5);

            RentalBill::create([
                'rental_id' => $rental->rental_id,
                'bill_number' => 'BILL-OVERDUE-'.str_pad($vendor->vendor_id, 3, '0', STR_PAD_LEFT).'-'.$info['bill_suffix'],
                'billing_month' => $billingMonth->toDateString(),
                'due_date' => $dueDate->toDateString(),
                'amount_due' => $monthlyRate,
                'amount_paid' => 0.00,
                'status' => 'overdue',
                'notes' => "Overdue rental bill: {$info['stage']}",
            ]);
        }

        // 8. Send overdue notification to Vendor & Supervisors
        try {
            $notificationService = app(NotificationService::class);
            $notification = new PaymentOverdueNotification(
                'Pedro Penduko',
                $stall->stall_number,
                $monthlyRate * 3
            );
            $notificationService->send($notification, $user);
            $notificationService->sendToRole($notification, 'market_supervisor');
        } catch (\Throwable $e) {
            // Notification dispatch optional in seeder if queue/mailer not bound
        }

        $this->command->info('✅ Delinquent Vendor seeded successfully!');
        $this->command->info('   - Username: overdue_vendor');
        $this->command->info('   - Password: password123');
        $this->command->info('   - Vendor: Pedro Penduko');
        $this->command->info("   - Stall: {$stall->stall_number} (Stall ID: {$stall->stall_id})");
        $this->command->info('   - Status: Occupied / Missed Payments');
        $this->command->info('   - Overdue Bills: 3 bills (₱'.number_format($monthlyRate * 3, 2).' total)');
    }
}
