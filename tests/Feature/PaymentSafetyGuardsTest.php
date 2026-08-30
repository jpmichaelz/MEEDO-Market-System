<?php

use App\Actions\RecordRentalPayment;
use App\Models\Establishment;
use App\Models\RentalBill;
use App\Models\Section;
use App\Models\Stall;
use App\Models\StallRental;
use App\Models\User;
use App\Models\Vendor;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->section = Section::factory()->create();
    $this->establishment = Establishment::factory()->create();
    $this->stall = Stall::factory()->create([
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'status' => 'occupied',
        'rental_rate' => 1000.00,
        'stall_number' => 'TEST-PAY-01',
    ]);

    $this->user = User::factory()->create(['role' => 'vendor']);
    $this->vendor = Vendor::factory()->create([
        'user_id' => $this->user->user_id,
        'approval_status' => 'approved',
    ]);

    $this->rccUser = User::factory()->create(['role' => 'revenue_clerk_collector']);

    $this->stallRental = StallRental::create([
        'vendor_id' => $this->vendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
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
        'bill_number' => 'BILL-TEST-01',
        'billing_month' => now()->startOfMonth()->toDateString(),
        'due_date' => now()->addDays(10)->toDateString(),
        'amount_due' => 1000.00,
        'amount_paid' => 0.00,
        'status' => 'pending',
    ]);
});

test('recording payment exceeding specific target bill outstanding balance throws an exception', function () {
    $action = new RecordRentalPayment;

    expect(fn () => $action->execute(
        stallRental: $this->stallRental,
        amount: 2500.00,
        recordedBy: $this->rccUser,
        targetBill: $this->bill
    ))->toThrow(Exception::class, 'exceeds the total outstanding balance');
});

test('recording valid full payment succeeds and updates bill', function () {
    $action = new RecordRentalPayment;

    $payment = $action->execute(
        stallRental: $this->stallRental,
        amount: 1000.00,
        recordedBy: $this->rccUser
    );

    expect($payment)->not->toBeNull()
        ->and((float) $payment->amount)->toBe(1000.00);

    expect($this->bill->fresh()->status)->toBe('paid');
});

test('recording same-day split payments succeeds without false duplicate errors', function () {
    $action = new RecordRentalPayment;

    // First split payment: ₱500
    $payment1 = $action->execute(
        stallRental: $this->stallRental,
        amount: 500.00,
        recordedBy: $this->rccUser,
        paymentDate: now()->toDateString(),
        idempotencyKey: 'token-part-1'
    );

    expect($payment1)->not->toBeNull();
    expect($this->bill->fresh()->status)->toBe('partial');
    expect((float) $this->bill->fresh()->amount_paid)->toBe(500.00);

    // Second split payment on the same date: ₱500
    $payment2 = $action->execute(
        stallRental: $this->stallRental,
        amount: 500.00,
        recordedBy: $this->rccUser,
        paymentDate: now()->toDateString(),
        idempotencyKey: 'token-part-2'
    );

    expect($payment2)->not->toBeNull();
    expect($this->bill->fresh()->status)->toBe('paid');
    expect((float) $this->bill->fresh()->amount_paid)->toBe(1000.00);
});

test('submitting duplicate request with same idempotency key is safely rejected', function () {
    $action = new RecordRentalPayment;

    // First payment with idempotency key
    $action->execute(
        stallRental: $this->stallRental,
        amount: 500.00,
        recordedBy: $this->rccUser,
        idempotencyKey: 'same-token-123'
    );

    // Rapid double click re-sending the same key
    expect(fn () => $action->execute(
        stallRental: $this->stallRental,
        amount: 500.00,
        recordedBy: $this->rccUser,
        idempotencyKey: 'same-token-123'
    ))->toThrow(Exception::class, 'This payment has already been processed.');
});
