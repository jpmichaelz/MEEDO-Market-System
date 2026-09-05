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
        'section_name' => 'Fish Section',
        'establishment_id' => $this->establishment->id,
    ]);

    $this->stall = Stall::create([
        'stall_number' => 'STALL-FISH-01',
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'status' => 'occupied',
        'rental_rate' => 1800.00,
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
        'monthly_rent' => 1800.00,
        'total_amount' => 1800.00,
        'current_balance' => 0.00,
        'rental_status' => 'active',
        'payment_status' => 'paid',
        'start_date' => now()->startOfMonth()->toDateString(),
        'end_date' => now()->addMonths(6)->toDateString(),
    ]);
});

test('vendor can view payment history with active stalls and payments', function () {
    $rcc = User::factory()->create(['role' => 'revenue_clerk_collector', 'username' => 'collector_dan']);

    RentalPayment::create([
        'rental_id' => $this->rental->rental_id,
        'payment_tracking_number' => 'OR-998877',
        'payment_type' => 'monthly_rental',
        'amount' => 1800.00,
        'payment_date' => now()->toDateString(),
        'payment_method' => 'cash',
        'status' => RentalPaymentStatus::COMPLETED,
        'recorded_by' => $rcc->user_id,
    ]);

    $response = $this->actingAs($this->vendorUser)->get(route('vendor.payment-history.index'));

    $response->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Vendor/PaymentHistory/PaymentHistory')
            ->has('active_stalls', 1)
            ->where('active_stalls.0.rental_id', $this->rental->rental_id)
            ->where('active_stalls.0.stall.stall_number', 'STALL-FISH-01')
            ->has('active_stalls.0.payments', 1)
            ->where('active_stalls.0.payments.0.amount', 1800)
            ->where('active_stalls.0.payments.0.recorded_by.username', 'collector_dan')
        );
});

test('vendor can view dedicated rental ledger page with bills and payments', function () {
    $bill = RentalBill::create([
        'rental_id' => $this->rental->rental_id,
        'bill_number' => 'BILL-FISH-01',
        'billing_month' => now()->startOfMonth()->toDateString(),
        'due_date' => now()->addDays(5)->toDateString(),
        'amount_due' => 1800.00,
        'amount_paid' => 1800.00,
        'status' => 'paid',
    ]);

    RentalPayment::create([
        'rental_id' => $this->rental->rental_id,
        'bill_id' => $bill->bill_id,
        'payment_tracking_number' => 'OR-FISH-01',
        'payment_type' => 'monthly_rental',
        'amount' => 1800.00,
        'payment_date' => now()->toDateString(),
        'payment_method' => 'cash',
        'status' => RentalPaymentStatus::COMPLETED,
    ]);

    $response = $this->actingAs($this->vendorUser)->get(route('vendor.payment-history.show', $this->rental->rental_id));

    $response->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Vendor/PaymentHistory/LedgerPage')
            ->where('rental.rental_id', $this->rental->rental_id)
            ->where('rental.stall.stall_number', 'STALL-FISH-01')
            ->has('rental.bills', 1)
            ->where('rental.bills.0.bill_number', 'BILL-FISH-01')
            ->has('rental.payments', 1)
            ->where('rental.payments.0.payment_tracking_number', 'OR-FISH-01')
        );
});

test('vendor cannot view another vendor rental ledger', function () {
    $otherUser = User::factory()->create(['role' => 'vendor']);
    $otherVendor = Vendor::factory()->create([
        'user_id' => $otherUser->user_id,
        'approval_status' => 'approved',
    ]);
    $otherRental = StallRental::create([
        'vendor_id' => $otherVendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'monthly_rent' => 1800.00,
        'total_amount' => 1800.00,
        'current_balance' => 0.00,
        'rental_status' => 'active',
        'start_date' => now()->toDateString(),
        'end_date' => now()->addYear()->toDateString(),
    ]);

    $response = $this->actingAs($this->vendorUser)->get(route('vendor.payment-history.show', $otherRental->rental_id));

    $response->assertNotFound();
});

test('vendor payment history correctly identifies advance payment status', function () {
    $futureBill = RentalBill::create([
        'rental_id' => $this->rental->rental_id,
        'bill_number' => 'BILL-ADV-01',
        'billing_month' => now()->addMonths(2)->startOfMonth()->toDateString(),
        'due_date' => now()->addMonths(2)->startOfMonth()->addDays(5)->toDateString(),
        'amount_due' => 1800.00,
        'amount_paid' => 1800.00,
        'status' => 'paid',
    ]);

    $response = $this->actingAs($this->vendorUser)->get(route('vendor.payment-history.index'));

    $response->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Vendor/PaymentHistory/PaymentHistory')
            ->where('active_stalls.0.payment_status', 'advance')
            ->where('active_stalls.0.is_advance', true)
            ->where('active_stalls.0.advance_covered_until', now()->addMonths(2)->format('M Y'))
        );
});

test('vendor can preview and download their own official receipt', function () {
    $payment = RentalPayment::create([
        'rental_id' => $this->rental->rental_id,
        'amount' => 1800.00,
        'payment_method' => 'cash',
        'payment_date' => now()->toDateString(),
        'payment_status' => 'completed',
        'or_number' => '5019981 B',
    ]);

    // Preview
    $previewResponse = $this->actingAs($this->vendorUser)->get(route('payments.receipt.preview', $payment->payment_id));
    $previewResponse->assertSuccessful()
        ->assertSee('5019981 B')
        ->assertSee('OFFICIAL RECEIPT');

    // PDF Download
    $pdfResponse = $this->actingAs($this->vendorUser)->get(route('payments.receipt.pdf', $payment->payment_id));
    $pdfResponse->assertSuccessful();
    expect($pdfResponse->headers->get('content-type'))->toBe('application/pdf');
});

test('vendor cannot preview or download another vendor official receipt', function () {
    $otherUser = User::factory()->create(['role' => 'vendor']);
    $otherVendor = Vendor::factory()->create(['user_id' => $otherUser->user_id, 'approval_status' => 'approved']);
    $otherRental = StallRental::create([
        'vendor_id' => $otherVendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'monthly_rent' => 1800.00,
        'total_amount' => 1800.00,
        'current_balance' => 0.00,
        'rental_status' => 'active',
        'start_date' => now()->toDateString(),
        'end_date' => now()->addYear()->toDateString(),
    ]);

    $otherPayment = RentalPayment::create([
        'rental_id' => $otherRental->rental_id,
        'amount' => 1800.00,
        'payment_method' => 'cash',
        'payment_date' => now()->toDateString(),
        'payment_status' => 'completed',
        'or_number' => '9999999 C',
    ]);

    // Attempt preview of other vendor's receipt
    $previewResponse = $this->actingAs($this->vendorUser)->get(route('payments.receipt.preview', $otherPayment->payment_id));
    $previewResponse->assertForbidden();

    // Attempt download of other vendor's receipt
    $pdfResponse = $this->actingAs($this->vendorUser)->get(route('payments.receipt.pdf', $otherPayment->payment_id));
    $pdfResponse->assertForbidden();
});

