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
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->establishment = Establishment::create([
        'name' => 'public_market',
    ]);

    $this->section = Section::create([
        'section_name' => 'Dry Goods Section',
        'establishment_id' => $this->establishment->id,
    ]);

    $this->stall = Stall::create([
        'stall_number' => 'STALL-VEND-101',
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'status' => 'occupied',
        'rental_rate' => 2500.00,
    ]);

    $this->vendorUser = User::factory()->create([
        'role' => 'vendor',
    ]);

    $this->vendor = Vendor::factory()->create([
        'user_id' => $this->vendorUser->user_id,
        'approval_status' => 'approved',
        'account_status' => 'active',
    ]);

    $this->rental = StallRental::create([
        'vendor_id' => $this->vendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'monthly_rent' => 2500.00,
        'total_amount' => 2500.00,
        'current_balance' => 2500.00,
        'rental_status' => 'active',
        'start_date' => now()->startOfMonth()->toDateString(),
        'end_date' => now()->addYear()->toDateString(),
    ]);
});

test('approved vendor can view billing dashboard with accurate summaries', function () {
    RentalBill::create([
        'rental_id' => $this->rental->rental_id,
        'bill_number' => 'BILL-001',
        'billing_month' => now()->subMonth()->startOfMonth()->toDateString(),
        'due_date' => now()->subDays(5)->toDateString(), // Overdue
        'amount_due' => 2500.00,
        'amount_paid' => 0.00,
        'status' => 'overdue',
    ]);

    RentalPayment::create([
        'rental_id' => $this->rental->rental_id,
        'payment_tracking_number' => 'PAY-001',
        'payment_type' => 'security_deposit',
        'amount' => 2500.00,
        'payment_date' => now()->subMonth()->toDateString(),
        'payment_method' => 'cash',
        'status' => RentalPaymentStatus::COMPLETED,
    ]);

    $response = $this->actingAs($this->vendorUser)->get(route('vendor.billing.dashboard'));

    $response->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Vendor/Billing/Dashboard')
            ->has('summary', fn ($summary) => $summary
                ->where('current_balance', 2500)
                ->where('overdue_bills_count', 1)
                ->where('total_paid', 2500)
            )
            ->has('recent_bills', 1)
            ->has('recent_payments', 1)
            ->has('active_rental')
        );
});

test('vendor with no active rental receives zeroed billing summary', function () {
    $newUser = User::factory()->create(['role' => 'vendor']);
    Vendor::factory()->create([
        'user_id' => $newUser->user_id,
        'approval_status' => 'approved',
    ]);

    $response = $this->actingAs($newUser)->get(route('vendor.billing.dashboard'));

    $response->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Vendor/Billing/Dashboard')
            ->where('summary.current_balance', 0)
            ->where('summary.overdue_bills_count', 0)
            ->where('summary.total_paid', 0)
            ->where('recent_bills', [])
            ->where('recent_payments', [])
            ->where('active_rental', null)
        );
});

test('vendor can view paginated bills list with status filter', function () {
    RentalBill::create([
        'rental_id' => $this->rental->rental_id,
        'bill_number' => 'BILL-PAID-01',
        'billing_month' => now()->subMonths(2)->startOfMonth()->toDateString(),
        'due_date' => now()->subMonths(2)->addDays(5)->toDateString(),
        'amount_due' => 2500.00,
        'amount_paid' => 2500.00,
        'status' => 'paid',
    ]);

    RentalBill::create([
        'rental_id' => $this->rental->rental_id,
        'bill_number' => 'BILL-PENDING-01',
        'billing_month' => now()->startOfMonth()->toDateString(),
        'due_date' => now()->addDays(5)->toDateString(),
        'amount_due' => 2500.00,
        'amount_paid' => 0.00,
        'status' => 'pending',
    ]);

    // View all bills
    $responseAll = $this->actingAs($this->vendorUser)->get(route('vendor.billing.bills'));
    $responseAll->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Vendor/Billing/Bills')
            ->has('bills.data', 2)
        );

    // Filter by paid
    $responseFiltered = $this->actingAs($this->vendorUser)->get(route('vendor.billing.bills', ['status' => 'paid']));
    $responseFiltered->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Vendor/Billing/Bills')
            ->has('bills.data', 1)
            ->where('bills.data.0.bill_number', 'BILL-PAID-01')
        );
});

test('vendor can view details of their own rental bill', function () {
    $bill = RentalBill::create([
        'rental_id' => $this->rental->rental_id,
        'bill_number' => 'BILL-DETAILS-01',
        'billing_month' => now()->startOfMonth()->toDateString(),
        'due_date' => now()->addDays(5)->toDateString(),
        'amount_due' => 2500.00,
        'amount_paid' => 0.00,
        'status' => 'pending',
    ]);

    $response = $this->actingAs($this->vendorUser)->get(route('vendor.billing.show-bill', $bill->bill_id));

    $response->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Vendor/Billing/ShowBill')
            ->where('bill.bill_id', $bill->bill_id)
            ->where('bill.bill_number', 'BILL-DETAILS-01')
        );
});

test('vendor cannot view another vendor rental bill', function () {
    $otherUser = User::factory()->create(['role' => 'vendor']);
    $otherVendor = Vendor::factory()->create([
        'user_id' => $otherUser->user_id,
        'approval_status' => 'approved',
    ]);
    $otherRental = StallRental::create([
        'vendor_id' => $otherVendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'monthly_rent' => 2500.00,
        'total_amount' => 2500.00,
        'current_balance' => 2500.00,
        'rental_status' => 'active',
        'start_date' => now()->toDateString(),
        'end_date' => now()->addYear()->toDateString(),
    ]);

    $otherBill = RentalBill::create([
        'rental_id' => $otherRental->rental_id,
        'bill_number' => 'BILL-SECRET-99',
        'billing_month' => now()->startOfMonth()->toDateString(),
        'due_date' => now()->addDays(5)->toDateString(),
        'amount_due' => 2500.00,
        'amount_paid' => 0.00,
        'status' => 'pending',
    ]);

    // Authenticated vendor attempts to view other vendor's bill
    $response = $this->actingAs($this->vendorUser)->get(route('vendor.billing.show-bill', $otherBill->bill_id));

    $response->assertNotFound();
});

test('vendor can view complete billing payment history', function () {
    RentalPayment::create([
        'rental_id' => $this->rental->rental_id,
        'payment_tracking_number' => 'PAY-HIST-01',
        'payment_type' => 'monthly_rental',
        'amount' => 2500.00,
        'payment_date' => now()->toDateString(),
        'payment_method' => 'cash',
        'status' => RentalPaymentStatus::COMPLETED,
    ]);

    $response = $this->actingAs($this->vendorUser)->get(route('vendor.billing.payment-history'));

    $response->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Vendor/PaymentHistory/PaymentHistory')
            ->has('payments', 1)
            ->where('payments.0.payment_tracking_number', 'PAY-HIST-01')
        );
});
