<?php

use App\Enums\RentalPaymentStatus;
use App\Enums\UserRole;
use App\Models\Establishment;
use App\Models\RentalBill;
use App\Models\RentalPayment;
use App\Models\Section;
use App\Models\Stall;
use App\Models\StallRental;
use App\Models\User;
use App\Models\Vendor;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->rcc = User::factory()->create([
        'role' => UserRole::REVENUE_CLERK_COLLECTOR,
    ]);

    $this->establishment = Establishment::create([
        'name' => 'public_market',
    ]);

    $this->section = Section::create([
        'section_name' => 'General Merchandise',
        'establishment_id' => $this->establishment->id,
    ]);

    $this->stall = Stall::create([
        'stall_number' => 'STALL-DASH-RCC',
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'status' => 'occupied',
        'rental_rate' => 1900.00,
    ]);

    $this->vendorUser = User::factory()->create([
        'role' => UserRole::VENDOR,
    ]);

    $this->vendor = Vendor::factory()->create([
        'user_id' => $this->vendorUser->user_id,
        'first_name' => 'Benny',
        'last_name' => 'Dela Cruz',
        'approval_status' => 'approved',
    ]);

    $this->rental = StallRental::create([
        'vendor_id' => $this->vendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'monthly_rent' => 1900.00,
        'total_amount' => 1900.00,
        'current_balance' => 1900.00,
        'rental_status' => 'active',
        'start_date' => now()->startOfMonth()->toDateString(),
        'end_date' => now()->addYear()->toDateString(),
    ]);
});

test('rcc can view collector dashboard with collections summary and overdue metrics', function () {
    RentalPayment::create([
        'rental_id' => $this->rental->rental_id,
        'payment_tracking_number' => 'OR-DASH-01',
        'payment_type' => 'monthly_rental',
        'amount' => 1900.00,
        'payment_date' => now()->toDateString(),
        'payment_method' => 'cash',
        'status' => RentalPaymentStatus::COMPLETED,
        'recorded_by' => $this->rcc->user_id,
    ]);

    RentalBill::create([
        'rental_id' => $this->rental->rental_id,
        'bill_number' => 'BILL-OVERDUE-01',
        'billing_month' => now()->subMonth()->startOfMonth()->toDateString(),
        'due_date' => now()->subDays(5)->toDateString(),
        'amount_due' => 1900.00,
        'amount_paid' => 0.00,
        'status' => 'overdue',
    ]);

    $response = $this->actingAs($this->rcc)->get(route('rcc.dashboard'));

    $response->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Revenue-clerk-collector/Dashboard')
            ->has('stats', fn ($stats) => $stats
                ->where('totalRevenue', 1900)
                ->where('overduePayments', 1)
                ->etc()
            )
            ->has('pendingCollection')
        );
});
