<?php

use App\Enums\RentalPaymentStatus;
use App\Enums\UserRole;
use App\Models\Establishment;
use App\Models\RentalBill;
use App\Models\RentalPayment;
use App\Models\Section;
use App\Models\Staff;
use App\Models\Stall;
use App\Models\StallRental;
use App\Models\User;
use App\Models\Vendor;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->rcc = User::factory()->create([
        'role' => UserRole::REVENUE_CLERK_COLLECTOR,
        'username' => 'eddie_collector',
    ]);

    $this->staff = Staff::create([
        'user_id' => $this->rcc->user_id,
        'first_name' => 'Eddie',
        'last_name' => 'Collector',
        'position' => 'Revenue Collector',
        'employment_status' => 'active',
    ]);

    $this->establishment = Establishment::create([
        'name' => 'public_market',
    ]);

    $this->section = Section::create([
        'section_name' => 'Fish Section',
        'establishment_id' => $this->establishment->id,
    ]);

    $this->stall = Stall::create([
        'stall_number' => 'STALL-FISH-09',
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'status' => 'occupied',
        'rental_rate' => 1500.00,
    ]);

    $this->vendorUser = User::factory()->create([
        'role' => UserRole::VENDOR,
    ]);

    $this->vendor = Vendor::factory()->create([
        'user_id' => $this->vendorUser->user_id,
        'first_name' => 'Juan',
        'last_name' => 'Dela Cruz',
        'approval_status' => 'approved',
    ]);

    $this->rental = StallRental::create([
        'vendor_id' => $this->vendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'monthly_rent' => 1500.00,
        'total_amount' => 1500.00,
        'current_balance' => 0.00,
        'rental_status' => 'active',
        'start_date' => now()->startOfMonth()->toDateString(),
        'end_date' => now()->addYear()->toDateString(),
    ]);

    $this->bill = RentalBill::create([
        'rental_id' => $this->rental->rental_id,
        'bill_number' => 'BILL-OR-01',
        'billing_month' => now()->startOfMonth()->toDateString(),
        'due_date' => now()->addDays(5)->toDateString(),
        'amount_due' => 1500.00,
        'amount_paid' => 1500.00,
        'status' => 'paid',
    ]);

    $this->payment = RentalPayment::create([
        'rental_id' => $this->rental->rental_id,
        'bill_id' => $this->bill->bill_id,
        'payment_tracking_number' => 'OR#7654321',
        'payment_type' => 'monthly_rental',
        'amount' => 1500.00,
        'payment_date' => now()->toDateString(),
        'payment_method' => 'cash',
        'status' => RentalPaymentStatus::COMPLETED,
        'recorded_by' => $this->rcc->user_id,
    ]);
});

test('rcc can preview official receipt html template', function () {
    $response = $this->actingAs($this->rcc)
        ->get(route('rcc.payment-transaction.receipt.preview', $this->payment->payment_id));

    $response->assertSuccessful()
        ->assertSee('OR#7654321')
        ->assertSee('JUAN DELA CRUZ')
        ->assertSee('1,500.00');
});

test('rcc can download official receipt as pdf', function () {
    $response = $this->actingAs($this->rcc)
        ->get(route('rcc.payment-transaction.receipt.pdf', $this->payment->payment_id));

    $response->assertSuccessful()
        ->assertHeader('content-type', 'application/pdf');
});

test('rcc can download official receipt for partial payment', function () {
    $partialPayment = RentalPayment::create([
        'rental_id' => $this->rental->rental_id,
        'bill_id' => $this->bill->bill_id,
        'payment_tracking_number' => 'OR#PARTIAL-999',
        'or_number' => '9998881 B',
        'payment_type' => 'monthly_rental',
        'amount' => 750.00,
        'payment_date' => now()->toDateString(),
        'payment_method' => 'cash',
        'status' => RentalPaymentStatus::COMPLETED,
        'recorded_by' => $this->rcc->user_id,
    ]);

    $response = $this->actingAs($this->rcc)
        ->get(route('rcc.payment-transaction.receipt.pdf', $partialPayment->payment_id));

    $response->assertSuccessful()
        ->assertHeader('content-type', 'application/pdf');
});

test('rcc can preview official receipt by rental id fallback', function () {
    $response = $this->actingAs($this->rcc)
        ->get(route('rcc.payment-transaction.receipt.preview', $this->rental->rental_id));

    $response->assertSuccessful()
        ->assertSee('JUAN DELA CRUZ');
});
