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
        'section_name' => 'Dry Goods',
        'establishment_id' => $this->establishment->id,
    ]);

    $this->stall = Stall::create([
        'stall_number' => 'STALL-HIST-01',
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'status' => 'occupied',
        'rental_rate' => 1700.00,
    ]);

    $this->vendorUser = User::factory()->create([
        'role' => UserRole::VENDOR,
    ]);

    $this->vendor = Vendor::factory()->create([
        'user_id' => $this->vendorUser->user_id,
        'first_name' => 'Clara',
        'last_name' => 'Reyes',
        'approval_status' => 'approved',
    ]);

    $this->rental = StallRental::create([
        'vendor_id' => $this->vendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'monthly_rent' => 1700.00,
        'total_amount' => 1700.00,
        'current_balance' => 0.00,
        'rental_status' => 'active',
        'payment_status' => 'paid',
        'start_date' => now()->startOfMonth()->toDateString(),
        'end_date' => now()->addYear()->toDateString(),
    ]);
});

test('rcc can view payments history index page', function () {
    $response = $this->actingAs($this->rcc)->get(route('rcc.payments-history.index'));

    $response->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Revenue-clerk-collector/payments-history/Index')
            ->has('vendors')
        );
});

test('rcc is redirected directly to ledger when vendor has only 1 active stall', function () {
    $response = $this->actingAs($this->rcc)
        ->get(route('rcc.payments-history.vendor', $this->vendor->vendor_id));

    $response->assertRedirect(route('rcc.payments-history.ledger', $this->rental->rental_id));
});

test('rcc can view vendor stalls payments page when vendor has multiple active stalls', function () {
    $secondStall = Stall::create([
        'stall_number' => 'STALL-HIST-02',
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'status' => 'occupied',
        'rental_rate' => 1900.00,
    ]);

    StallRental::create([
        'vendor_id' => $this->vendor->vendor_id,
        'stall_id' => $secondStall->stall_id,
        'monthly_rent' => 1900.00,
        'total_amount' => 1900.00,
        'current_balance' => 0.00,
        'rental_status' => 'active',
        'payment_status' => 'paid',
        'start_date' => now()->startOfMonth()->toDateString(),
        'end_date' => now()->addYear()->toDateString(),
    ]);

    $response = $this->actingAs($this->rcc)
        ->get(route('rcc.payments-history.vendor', $this->vendor->vendor_id));

    $response->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Revenue-clerk-collector/payments-history/VendorStallsPage')
            ->where('vendor.id', $this->vendor->vendor_id)
            ->has('active_stalls', 2)
        );
});

test('rcc can view tenant ledger on payments history', function () {
    $bill = RentalBill::create([
        'rental_id' => $this->rental->rental_id,
        'bill_number' => 'BILL-HIST-01',
        'billing_month' => now()->startOfMonth()->toDateString(),
        'due_date' => now()->addDays(5)->toDateString(),
        'amount_due' => 1700.00,
        'amount_paid' => 1700.00,
        'status' => 'paid',
    ]);

    RentalPayment::create([
        'rental_id' => $this->rental->rental_id,
        'bill_id' => $bill->bill_id,
        'payment_tracking_number' => 'OR-HIST-01',
        'payment_type' => 'monthly_rental',
        'amount' => 1700.00,
        'payment_date' => now()->toDateString(),
        'payment_method' => 'cash',
        'status' => RentalPaymentStatus::COMPLETED,
        'recorded_by' => $this->rcc->user_id,
    ]);

    $response = $this->actingAs($this->rcc)
        ->get(route('rcc.payments-history.ledger', $this->rental->rental_id));

    $response->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Revenue-clerk-collector/payments-history/LedgerPage')
            ->where('rental.rental_id', $this->rental->rental_id)
            ->has('rental.bills', 1)
            ->has('rental.payments', 1)
        );
});

test('rcc payment history correctly identifies advance payment status', function () {
    $secondStall = Stall::create([
        'stall_number' => 'STALL-HIST-ADV-02',
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'status' => 'occupied',
        'rental_rate' => 1900.00,
    ]);

    StallRental::create([
        'vendor_id' => $this->vendor->vendor_id,
        'stall_id' => $secondStall->stall_id,
        'monthly_rent' => 1900.00,
        'total_amount' => 1900.00,
        'current_balance' => 0.00,
        'rental_status' => 'active',
        'payment_status' => 'paid',
        'start_date' => now()->startOfMonth()->toDateString(),
        'end_date' => now()->addYear()->toDateString(),
    ]);

    $futureBill = RentalBill::create([
        'rental_id' => $this->rental->rental_id,
        'bill_number' => 'BILL-HIST-ADV-01',
        'billing_month' => now()->addMonths(2)->startOfMonth()->toDateString(),
        'due_date' => now()->addMonths(2)->startOfMonth()->addDays(5)->toDateString(),
        'amount_due' => 1700.00,
        'amount_paid' => 1700.00,
        'status' => 'paid',
    ]);

    $response = $this->actingAs($this->rcc)
        ->get(route('rcc.payments-history.vendor', $this->vendor->vendor_id));

    $response->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Revenue-clerk-collector/payments-history/VendorStallsPage')
            ->where('active_stalls.0.payment_status', 'advance')
            ->where('active_stalls.0.is_advance', true)
            ->where('active_stalls.0.advance_covered_until', now()->addMonths(2)->format('M Y'))
        );
});
