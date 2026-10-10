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
    $this->supervisor = User::factory()->create([
        'role' => UserRole::SUPERVISOR,
    ]);

    $this->establishment = Establishment::create([
        'name' => 'public_market',
    ]);

    $this->section = Section::create([
        'section_name' => 'Vegetable Section',
        'establishment_id' => $this->establishment->id,
    ]);

    $this->stall = Stall::create([
        'stall_number' => 'STALL-VEG-01',
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'status' => 'occupied',
        'rental_rate' => 1200.00,
    ]);

    $this->vendorUser = User::factory()->create([
        'role' => UserRole::VENDOR,
    ]);

    $this->vendor = Vendor::factory()->create([
        'user_id' => $this->vendorUser->user_id,
        'first_name' => 'Pedro',
        'last_name' => 'Penduko',
        'approval_status' => 'approved',
        'account_status' => 'active',
    ]);

    $this->rental = StallRental::create([
        'vendor_id' => $this->vendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'monthly_rent' => 1200.00,
        'total_amount' => 1200.00,
        'current_balance' => 1200.00,
        'rental_status' => 'active',
        'payment_status' => 'unpaid',
        'start_date' => now()->startOfMonth()->toDateString(),
        'end_date' => now()->addYear()->toDateString(),
    ]);
});

test('market supervisor can view manage payments overview', function () {
    $response = $this->actingAs($this->supervisor)->get(route('market-supervisor.payment.index'));

    $response->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Market-Supervisor/Manage-payments/Index')
            ->has('vendors')
        );
});

test('market supervisor is redirected directly to ledger when vendor has only 1 active stall', function () {
    $response = $this->actingAs($this->supervisor)
        ->get(route('market-supervisor.payment.vendor', $this->vendor->vendor_id));

    $response->assertRedirect(route('market-supervisor.payment.ledger', $this->rental->rental_id));
});

test('market supervisor can view vendor stalls page when vendor has multiple active stalls', function () {
    $secondStall = Stall::create([
        'stall_number' => 'STALL-VEG-02',
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'status' => 'occupied',
        'rental_rate' => 1500.00,
    ]);

    StallRental::create([
        'vendor_id' => $this->vendor->vendor_id,
        'stall_id' => $secondStall->stall_id,
        'monthly_rent' => 1500.00,
        'total_amount' => 1500.00,
        'current_balance' => 1500.00,
        'rental_status' => 'active',
        'payment_status' => 'unpaid',
        'start_date' => now()->startOfMonth()->toDateString(),
        'end_date' => now()->addYear()->toDateString(),
    ]);

    $response = $this->actingAs($this->supervisor)
        ->get(route('market-supervisor.payment.vendor', $this->vendor->vendor_id));

    $response->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Market-Supervisor/Manage-payments/VendorStallsPage')
            ->where('vendor.id', $this->vendor->vendor_id)
            ->has('active_stalls', 2)
        );
});

test('market supervisor can view tenant ledger breakdown', function () {
    $bill = RentalBill::create([
        'rental_id' => $this->rental->rental_id,
        'bill_number' => 'BILL-VEG-01',
        'billing_month' => now()->startOfMonth()->toDateString(),
        'due_date' => now()->addDays(5)->toDateString(),
        'amount_due' => 1200.00,
        'amount_paid' => 1200.00,
        'status' => 'paid',
    ]);

    RentalPayment::create([
        'rental_id' => $this->rental->rental_id,
        'bill_id' => $bill->bill_id,
        'payment_tracking_number' => 'PAY-VEG-01',
        'payment_type' => 'monthly_rental',
        'amount' => 1200.00,
        'payment_date' => now()->toDateString(),
        'payment_method' => 'cash',
        'status' => RentalPaymentStatus::COMPLETED,
    ]);

    $response = $this->actingAs($this->supervisor)
        ->get(route('market-supervisor.payment.ledger', $this->rental->rental_id));

    $response->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Market-Supervisor/Manage-payments/LedgerPage')
            ->where('rental.rental_id', $this->rental->rental_id)
            ->has('rental.bills', 1)
            ->has('rental.payments', 1)
        );
});

test('market supervisor can view rent bills index and stats', function () {
    RentalBill::create([
        'rental_id' => $this->rental->rental_id,
        'bill_number' => 'BILL-GLOBAL-01',
        'billing_month' => now()->startOfMonth()->toDateString(),
        'due_date' => now()->addDays(5)->toDateString(),
        'amount_due' => 1200.00,
        'amount_paid' => 0.00,
        'status' => 'pending',
    ]);

    $response = $this->actingAs($this->supervisor)->get(route('market-supervisor.rent-bills.index'));

    $response->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Market-Supervisor/BillingHistory/Index')
            ->has('bills.data', 1)
            ->has('stats')
        );
});

test('market supervisor can view payment reports analytics', function () {
    $response = $this->actingAs($this->supervisor)->get(route('market-supervisor.payment-reports.index'));

    $response->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Market-Supervisor/Payment-reports/Index')
            ->has('analytics')
            ->has('generatedReport')
            ->has('filters')
            ->has('referenceData')
        );
});
