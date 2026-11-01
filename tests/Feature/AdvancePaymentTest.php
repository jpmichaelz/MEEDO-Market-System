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
    $this->rcc = User::factory()->create(['role' => 'revenue_clerk_collector', 'username' => 'collector_dan']);
    $this->section = Section::factory()->create();
    $this->establishment = Establishment::factory()->create();

    $this->stall = Stall::factory()->create([
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'status' => 'occupied',
        'rental_rate' => 3000.00,
        'stall_number' => 'GYM-30',
    ]);

    $this->user = User::factory()->create(['role' => 'vendor']);
    $this->vendor = Vendor::factory()->create([
        'user_id' => $this->user->user_id,
        'first_name' => 'Danreb',
        'last_name' => 'Salvacion',
        'approval_status' => 'approved',
    ]);

    $this->rental = StallRental::create([
        'vendor_id' => $this->vendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'intended_start_date' => '2026-08-01',
        'occupancy_start_date' => '2026-08-01',
        'start_date' => '2026-08-01',
        'end_date' => '2027-08-01',
        'rental_status' => 'active',
        'monthly_rent' => 3000.00,
        'total_amount' => 3000.00,
        'current_balance' => 3000.00,
    ]);

    // Initial current month bill
    $this->currentBill = RentalBill::create([
        'rental_id' => $this->rental->rental_id,
        'bill_number' => 'BILL-202608-001',
        'billing_month' => '2026-08-01',
        'due_date' => '2026-08-10',
        'amount_due' => 3000.00,
        'amount_paid' => 0.00,
        'status' => 'pending',
    ]);
});

test('vendor paying 2 full months in advance auto-generates next month bill and marks both paid', function () {
    $action = new RecordRentalPayment;

    // Paying ₱6,000 (Current month ₱3,000 + Next month ₱3,000)
    $payment = $action->execute(
        $this->rental,
        6000.00,
        $this->rcc,
        null,
        'Advance for August and September',
        'OR#88888',
        'cash'
    );

    expect((float) $payment->amount)->toBe(6000.00);

    // Current bill must be paid
    expect($this->currentBill->fresh()->status)->toBe('paid')
        ->and((float) $this->currentBill->fresh()->amount_paid)->toBe(3000.00);

    // Next month bill (2026-09-01) must have been auto-generated and paid
    $nextBill = RentalBill::where('rental_id', $this->rental->rental_id)
        ->whereDate('billing_month', '2026-09-01')
        ->first();

    expect($nextBill)->not->toBeNull()
        ->and($nextBill->status)->toBe('paid')
        ->and((float) $nextBill->amount_paid)->toBe(3000.00);

    // Outstanding balance must be 0
    expect((float) $this->rental->fresh()->calculateOutstandingBalance())->toBe(0.00);
});

test('vendor paying 2.5 months creates 2 full paid bills and 1 partial bill', function () {
    $action = new RecordRentalPayment;

    // Paying ₱7,500 (Month 1: ₱3,000, Month 2: ₱3,000, Month 3: ₱1,500)
    $payment = $action->execute(
        $this->rental,
        7500.00,
        $this->rcc,
        null,
        'Advance payment 2.5 months',
        'OR#99999',
        'cash'
    );

    expect((float) $payment->amount)->toBe(7500.00);

    // Current bill (Aug 2026) -> Paid
    expect($this->currentBill->fresh()->status)->toBe('paid');

    // Month 2 (Sep 2026) -> Paid
    $sepBill = RentalBill::where('rental_id', $this->rental->rental_id)
        ->whereDate('billing_month', '2026-09-01')
        ->first();

    expect($sepBill)->not->toBeNull()
        ->and($sepBill->status)->toBe('paid')
        ->and((float) $sepBill->amount_paid)->toBe(3000.00);

    // Month 3 (Oct 2026) -> Partial (Paid ₱1,500 / ₱3,000)
    $octBill = RentalBill::where('rental_id', $this->rental->rental_id)
        ->whereDate('billing_month', '2026-10-01')
        ->first();

    expect($octBill)->not->toBeNull()
        ->and($octBill->status)->toBe('partial')
        ->and((float) $octBill->amount_paid)->toBe(1500.00);

    // Outstanding balance on tenancy must be ₱1,500.00
    expect((float) $this->rental->fresh()->calculateOutstandingBalance())->toBe(1500.00);
});

test('vendor paying advance when current month is already fully settled succeeds', function () {
    // Current month already paid
    $this->currentBill->update([
        'amount_paid' => 3000.00,
        'status' => 'paid',
    ]);
    $this->rental->update(['current_balance' => 0.00]);

    $action = new RecordRentalPayment;

    // Vendor pays ₱3,000 for next month advance
    $payment = $action->execute(
        $this->rental,
        3000.00,
        $this->rcc,
        null,
        'Advance payment for next month',
        'OR#77777',
        'cash'
    );

    expect((float) $payment->amount)->toBe(3000.00);

    // Auto-generated next month bill (Sep 2026) must be paid
    $nextBill = RentalBill::where('rental_id', $this->rental->rental_id)
        ->whereDate('billing_month', '2026-09-01')
        ->first();

    expect($nextBill)->not->toBeNull()
        ->and($nextBill->status)->toBe('paid');

    expect((float) $this->rental->fresh()->calculateOutstandingBalance())->toBe(0.00);
});

test('rcc can record payment via http post route successfully', function () {
    $response = $this->actingAs($this->rcc)->post(route('rcc.vendors.record-payment', $this->vendor->vendor_id), [
        'rental_id' => $this->rental->rental_id,
        'amount' => 6000.00,
        'payment_method' => 'cash',
        'payment_date' => '2026-08-30',
        'notes' => 'HTTP advance payment test',
        'idempotency_key' => 'idemp-http-test-12345',
    ]);

    $response->assertRedirect(route('rcc.payment-transaction.index'));
    $response->assertSessionHas('success');

    // Both bills must be paid
    expect($this->currentBill->fresh()->status)->toBe('paid');

    $nextBill = RentalBill::where('rental_id', $this->rental->rental_id)
        ->whereDate('billing_month', '2026-09-01')
        ->first();

    expect($nextBill)->not->toBeNull()
        ->and($nextBill->status)->toBe('paid');
});

test('payment covering future months splits into dues OR and advance OR that follows OR number', function () {
    $this->travelTo('2026-08-15');
    $action = new RecordRentalPayment;

    // Aug (current) ?3,000 -> OR #1; Sep ?3,000 + Oct partial ?1,500 -> advance OR #2
    $payment = $action->execute(
        $this->rental, 7500.00, $this->rcc, null, null, null, 'cash', '2026-08-15', null, '0001050'
    );

    expect((float) $payment->amount)->toBe(3000.00)
        ->and($payment->or_number)->toBe('0001050')
        ->and($action->advancePayment)->not->toBeNull()
        ->and((float) $action->advancePayment->amount)->toBe(4500.00)
        ->and($action->advancePayment->or_number)->toBe('0001051')
        ->and($action->advancePayment->allocations()->count())->toBe(2);

    expect((float) $this->rental->fresh()->calculateOutstandingBalance())->toBe(1500.00);
});

test('advance OR can be edited and must be unique and different', function () {
    $this->travelTo('2026-08-15');
    $action = new RecordRentalPayment;

    expect(fn () => $action->execute(
        $this->rental, 6000.00, $this->rcc, null, null, null, 'cash', '2026-08-15', null, '0001050', '0001050'
    ))->toThrow(Exception::class, 'must be different');

    $payment = $action->execute(
        $this->rental, 6000.00, $this->rcc, null, null, null, 'cash', '2026-08-15', null, '0001050', '0001099'
    );

    expect($action->advancePayment->or_number)->toBe('0001099');
});

test('payment without future months creates a single OR', function () {
    $this->travelTo('2026-08-15');
    $action = new RecordRentalPayment;

    $payment = $action->execute($this->rental, 3000.00, $this->rcc, null, null, null, 'cash', '2026-08-15', null, '0001050');

    expect($action->advancePayment)->toBeNull()
        ->and((float) $payment->amount)->toBe(3000.00);
});
