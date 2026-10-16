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
use App\Services\PaymentLedgerService;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->establishment = Establishment::create([
        'name' => 'public_market',
    ]);

    $this->section = Section::create([
        'section_name' => 'Dry Goods',
        'establishment_id' => $this->establishment->id,
    ]);

    $this->stall = Stall::create([
        'stall_number' => 'DG-101',
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'status' => 'occupied',
        'rental_rate' => 10000.00,
    ]);

    $this->vendorUser = User::factory()->create([
        'role' => 'vendor',
    ]);

    $this->vendor = Vendor::factory()->create([
        'user_id' => $this->vendorUser->user_id,
        'approval_status' => 'approved',
        'account_status' => 'active',
    ]);

    $this->rccUser = User::factory()->create([
        'role' => 'revenue_clerk_collector',
    ]);

    $this->rental = StallRental::create([
        'vendor_id' => $this->vendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'monthly_rent' => 10000.00,
        'total_amount' => 10000.00,
        'current_balance' => 10000.00,
        'rental_status' => 'active',
        'payment_status' => 'unpaid',
        'start_date' => now()->startOfMonth()->toDateString(),
        'end_date' => now()->addMonths(12)->toDateString(),
    ]);
});

test('payment ledger service excludes voided payments from total_paid and bill matching', function () {
    $bill = RentalBill::create([
        'rental_id' => $this->rental->rental_id,
        'bill_number' => 'BILL-1001',
        'billing_month' => now()->startOfMonth(),
        'due_date' => now()->startOfMonth()->addDays(20),
        'amount_due' => 10000.00,
        'amount_paid' => 0.00,
        'status' => 'pending',
    ]);

    // Create a voided payment of 10,000
    RentalPayment::create([
        'rental_id' => $this->rental->rental_id,
        'bill_id' => $bill->bill_id,
        'amount' => 10000.00,
        'payment_date' => now()->toDateString(),
        'payment_method' => 'cash',
        'status' => RentalPaymentStatus::VOIDED,
    ]);

    $this->rental->refresh();
    $this->rental->load(['stall.establishment', 'stall.section', 'rentalBills', 'rentalPayments']);

    $service = app(PaymentLedgerService::class);
    $dto = $service->formatActiveStall($this->rental);

    // Total paid should be 0 because the payment is voided
    expect($dto['total_paid'])->toBe(0.0);
    expect($dto['balance'])->toBe(10000.0);
    // Bill matching payment must be null since payment is voided
    expect($dto['bills'][0]['payment'])->toBeNull();
});

test('partial payment of 1 peso on 10,000 peso bill has consistent balance of 9,999', function () {
    $bill = RentalBill::create([
        'rental_id' => $this->rental->rental_id,
        'bill_number' => 'BILL-1002',
        'billing_month' => now()->startOfMonth(),
        'due_date' => now()->startOfMonth()->addDays(20),
        'amount_due' => 10000.00,
        'amount_paid' => 1.00,
        'status' => 'partial',
    ]);

    RentalPayment::create([
        'rental_id' => $this->rental->rental_id,
        'bill_id' => $bill->bill_id,
        'amount' => 1.00,
        'payment_date' => now()->toDateString(),
        'payment_method' => 'cash',
        'status' => RentalPaymentStatus::COMPLETED,
    ]);

    $this->rental->refresh();
    $this->rental->load(['stall.establishment', 'stall.section', 'rentalBills', 'rentalPayments']);

    $service = app(PaymentLedgerService::class);
    $dto = $service->formatActiveStall($this->rental);

    expect($dto['total_paid'])->toBe(1.0);
    expect($dto['balance'])->toBe(9999.0);
    // Paid + Balance must equal amount_due
    expect($dto['total_paid'] + $dto['balance'])->toBe((float) $bill->amount_due);
});

test('payment records index returns mathematically consistent totals without contradiction', function () {
    $bill = RentalBill::create([
        'rental_id' => $this->rental->rental_id,
        'bill_number' => 'BILL-1003',
        'billing_month' => now()->startOfMonth(),
        'due_date' => now()->startOfMonth()->addDays(20),
        'amount_due' => 10000.00,
        'amount_paid' => 10000.00,
        'status' => 'paid',
    ]);

    RentalPayment::create([
        'rental_id' => $this->rental->rental_id,
        'bill_id' => $bill->bill_id,
        'amount' => 10000.00,
        'payment_date' => now()->toDateString(),
        'payment_method' => 'cash',
        'status' => RentalPaymentStatus::COMPLETED,
        'or_number' => 'OR-10001',
    ]);

    $response = $this->actingAs($this->rccUser)
        ->get(route('rcc.payment-transaction.index'));

    $response->assertOk();
    $rows = $response->viewData('page')['props']['payments'] ?? [];
    expect($rows)->not->toBeEmpty();

    $row = collect($rows)->firstWhere('orNumber', 'OR-10001');
    expect($row)->not->toBeNull();
    expect((float) $row['amountPaid'])->toBe(10000.0);
    expect((float) $row['balance'])->toBe(0.0);
    expect((float) $row['totalAmount'])->toBe(10000.0);
});

test('server-side payment recording enforces 100,000 cap strictly', function () {
    $stall100k = Stall::create([
        'stall_number' => 'DG-999',
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'status' => 'occupied',
        'rental_rate' => 100000.00,
    ]);

    $rental100k = StallRental::create([
        'vendor_id' => $this->vendor->vendor_id,
        'stall_id' => $stall100k->stall_id,
        'monthly_rent' => 100000.00,
        'total_amount' => 100000.00,
        'current_balance' => 100000.00,
        'rental_status' => 'active',
        'payment_status' => 'unpaid',
        'start_date' => now()->startOfMonth()->toDateString(),
        'end_date' => now()->addMonths(12)->toDateString(),
    ]);

    $bill = RentalBill::create([
        'rental_id' => $rental100k->rental_id,
        'bill_number' => 'BILL-1004',
        'billing_month' => now()->startOfMonth(),
        'due_date' => now()->startOfMonth()->addDays(20),
        'amount_due' => 100000.00,
        'amount_paid' => 0.00,
        'status' => 'pending',
    ]);

    // Attempting 100,001 should fail FormRequest validation with error on amount
    $responseAboveCap = $this->actingAs($this->rccUser)
        ->post(route('rcc.vendors.record-payment', ['vendorId' => $this->vendor->vendor_id]), [
            'rental_id' => $rental100k->rental_id,
            'amount' => 100001,
            'bill_id' => $bill->bill_id,
            'payment_method' => 'cash',
            'payment_date' => now()->toDateString(),
            'or_number' => 'OR-99999',
        ]);

    $responseAboveCap->assertSessionHasErrors(['amount']);

    // Exactly 100,000 should pass validation and record payment
    $responseExactCap = $this->actingAs($this->rccUser)
        ->post(route('rcc.vendors.record-payment', ['vendorId' => $this->vendor->vendor_id]), [
            'rental_id' => $rental100k->rental_id,
            'amount' => 100000,
            'bill_id' => $bill->bill_id,
            'payment_method' => 'cash',
            'payment_date' => now()->toDateString(),
            'or_number' => 'OR-100000',
        ]);

    $responseExactCap->assertSessionHasNoErrors();
    $responseExactCap->assertRedirect(route('rcc.payment-transaction.index'));
});
