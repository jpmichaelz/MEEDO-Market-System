<?php

use App\Enums\RentalPaymentStatus;
use App\Models\Establishment;
use App\Models\RentalBill;
use App\Models\RentalPayment;
use App\Models\Section;
use App\Models\Stall;
use App\Models\StallRental;
use App\Models\User;
use App\Models\Vendor;
use App\Services\Cache\DashboardCacheService;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->section = Section::factory()->create();
    $this->establishment = Establishment::factory()->create();

    $this->stall1 = Stall::factory()->create([
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'status' => 'occupied',
        'rental_rate' => 1000.00,
        'stall_number' => 'DASH-01',
    ]);

    $this->stall2 = Stall::factory()->create([
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'status' => 'available',
        'rental_rate' => 1000.00,
        'stall_number' => 'DASH-02',
    ]);

    $this->user = User::factory()->create(['role' => 'vendor']);
    $this->vendor = Vendor::factory()->create([
        'user_id' => $this->user->user_id,
        'approval_status' => 'approved',
    ]);

    $this->rccUser = User::factory()->create(['role' => 'revenue_clerk_collector']);
    $this->supervisorUser = User::factory()->create(['role' => 'market_supervisor']);

    $this->stallRental = StallRental::create([
        'vendor_id' => $this->vendor->vendor_id,
        'stall_id' => $this->stall1->stall_id,
        'start_date' => now()->toDateString(),
        'end_date' => now()->addYear()->toDateString(),
        'rental_status' => 'active',
        'monthly_rent' => 1000.00,
        'total_amount' => 12000.00,
        'payment_status' => 'unpaid',
        'current_balance' => 1000.00,
    ]);

    $this->bill = RentalBill::create([
        'rental_id' => $this->stallRental->rental_id,
        'bill_number' => 'BILL-DASH-01',
        'billing_month' => now()->startOfMonth()->toDateString(),
        'due_date' => now()->addDays(10)->toDateString(),
        'amount_due' => 1000.00,
        'amount_paid' => 0.00,
        'status' => 'pending',
    ]);
});

test('dashboard cache service excludes voided payments from total revenue', function () {
    // Valid completed payment: ₱5,000
    RentalPayment::create([
        'rental_id' => $this->stallRental->rental_id,
        'bill_id' => $this->bill->bill_id,
        'payment_type' => 'monthly_rental',
        'amount' => 5000.00,
        'payment_date' => now()->toDateString(),
        'status' => RentalPaymentStatus::COMPLETED,
        'recorded_by' => $this->rccUser->user_id,
    ]);

    // Voided / cancelled payment: ₱50,000 (e.g. collector typo)
    RentalPayment::create([
        'rental_id' => $this->stallRental->rental_id,
        'bill_id' => $this->bill->bill_id,
        'payment_type' => 'monthly_rental',
        'amount' => 50000.00,
        'payment_date' => now()->toDateString(),
        'status' => RentalPaymentStatus::VOIDED,
        'recorded_by' => $this->rccUser->user_id,
    ]);

    $cacheService = new DashboardCacheService;
    $cacheService->clear();
    $stats = $cacheService->getStats();

    // Total revenue must only reflect the valid ₱5,000 payment, NOT ₱55,000
    expect((float) $stats['revenue'])->toBe(5000.00)
        ->and($stats['occupied'])->toBe(1)
        ->and($stats['available'])->toBe(1);
});

test('rcc dashboard excludes voided payments from total revenue calculation', function () {
    RentalPayment::create([
        'rental_id' => $this->stallRental->rental_id,
        'bill_id' => $this->bill->bill_id,
        'payment_type' => 'monthly_rental',
        'amount' => 3000.00,
        'payment_date' => now()->toDateString(),
        'status' => RentalPaymentStatus::COMPLETED,
        'recorded_by' => $this->rccUser->user_id,
    ]);

    RentalPayment::create([
        'rental_id' => $this->stallRental->rental_id,
        'bill_id' => $this->bill->bill_id,
        'payment_type' => 'monthly_rental',
        'amount' => 20000.00,
        'payment_date' => now()->toDateString(),
        'status' => RentalPaymentStatus::VOIDED,
        'recorded_by' => $this->rccUser->user_id,
    ]);

    $response = $this->actingAs($this->rccUser)->get('/rcc/dashboard');

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('Revenue-clerk-collector/Dashboard')
        ->where('stats.totalRevenue', fn ($val) => (float) $val === 3000.00)
    );
});

test('market supervisor payment reports excludes voided payments', function () {
    // Valid payment
    RentalPayment::create([
        'rental_id' => $this->stallRental->rental_id,
        'bill_id' => $this->bill->bill_id,
        'payment_type' => 'monthly_rental',
        'amount' => 1000.00,
        'payment_date' => now()->toDateString(),
        'status' => RentalPaymentStatus::COMPLETED,
        'recorded_by' => $this->rccUser->user_id,
    ]);

    // Voided payment
    RentalPayment::create([
        'rental_id' => $this->stallRental->rental_id,
        'bill_id' => $this->bill->bill_id,
        'payment_type' => 'monthly_rental',
        'amount' => 99999.00,
        'payment_date' => now()->toDateString(),
        'status' => RentalPaymentStatus::VOIDED,
        'recorded_by' => $this->rccUser->user_id,
    ]);

    $response = $this->actingAs($this->supervisorUser)->get('/market-supervisor/payment-reports');

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('Market-Supervisor/Payment-reports/Index')
        ->where('analytics.recentCollections', function ($history) {
            $amounts = collect($history)->pluck('amount')->all();

            return in_array(1000.00, $amounts) && ! in_array(99999.00, $amounts);
        })
        ->where('analytics.financialMetrics.total_collected', fn ($val) => (float) $val === 1000.00)
    );
});
