<?php

use App\Actions\RecordRentalPayment;
use App\Actions\RecordSecurityDeposit;
use App\Actions\VoidRentalPayment;
use App\Models\ActivityLog;
use App\Models\Establishment;
use App\Models\PaymentAllocation;
use App\Models\RentalBill;
use App\Models\RentalPayment;
use App\Models\Section;
use App\Models\Stall;
use App\Models\StallRental;
use App\Models\User;
use App\Models\Vendor;
use App\Services\OfficialReceiptService;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->rcc = User::factory()->create(['role' => 'revenue_clerk_collector', 'username' => 'collector_balingasag']);
    $this->section = Section::factory()->create();
    $this->establishment = Establishment::factory()->create();

    $this->stall = Stall::factory()->create([
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'status' => 'occupied',
        'rental_rate' => 1500.00,
        'stall_number' => 'STALL-01',
    ]);

    $this->user = User::factory()->create(['role' => 'vendor']);
    $this->vendor = Vendor::factory()->create([
        'user_id' => $this->user->user_id,
        'first_name' => 'Maria',
        'last_name' => 'Santos',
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
        'monthly_rent' => 1500.00,
        'total_amount' => 1500.00,
        'current_balance' => 1500.00,
    ]);

    $this->currentBill = RentalBill::create([
        'rental_id' => $this->rental->rental_id,
        'bill_number' => 'BILL-202608-001',
        'billing_month' => '2026-08-01',
        'due_date' => '2026-08-10',
        'amount_due' => 1500.00,
        'amount_paid' => 0.00,
        'status' => 'pending',
    ]);
});

test('OfficialReceiptService increments sequential OR number with letter suffix', function () {
    expect(OfficialReceiptService::incrementOrString('5019981 B'))->toBe('5019982 B');
    expect(OfficialReceiptService::incrementOrString('5019982 B'))->toBe('5019983 B');
    expect(OfficialReceiptService::incrementOrString('9999 A'))->toBe('10000 A');
    expect(OfficialReceiptService::incrementOrString('OR-0001'))->toBe('OR-0002');
});

test('RecordRentalPayment creates payment with sequential OR and PaymentAllocation rows', function () {
    $action = app(RecordRentalPayment::class);

    // Pay 3,000 for 2 months (current 1,500 + advance 1,500)
    $payment = $action->execute(
        $this->rental,
        3000.00,
        $this->rcc,
        null,
        '2-Month rental payment',
        'TRK-202608-001',
        'cash',
        '2026-08-05',
        null,
        '5019981 B'
    );

    expect($payment->or_number)->toBe('5019981 B');
    expect($payment->allocations)->toHaveCount(2);

    $allocations = PaymentAllocation::where('payment_id', $payment->payment_id)->get();
    expect($allocations)->toHaveCount(2);
    expect((float) $allocations[0]->amount_applied)->toBe(1500.0);
    expect((float) $allocations[1]->amount_applied)->toBe(1500.0);

    // Next suggested OR should be 5019982 B
    expect(OfficialReceiptService::getNextOrNumber())->toBe('5019982 B');
});

test('VoidRentalPayment restores status and amount on all allocated bills', function () {
    $recordAction = app(RecordRentalPayment::class);
    $voidAction = app(VoidRentalPayment::class);

    // Record advance payment covering 2 months
    $payment = $recordAction->execute(
        $this->rental,
        3000.00,
        $this->rcc,
        null,
        'Advance payment',
        null,
        'cash',
        '2026-08-05',
        null,
        '5019981 B'
    );

    $bills = RentalBill::where('rental_id', $this->rental->rental_id)->get();
    expect($bills)->toHaveCount(2);
    expect($bills[0]->status)->toBe('paid');
    expect($bills[1]->status)->toBe('paid');

    // Void the payment
    $voidAction->execute($payment, $this->rcc, 'Mistake in entry');

    $billsFresh = RentalBill::where('rental_id', $this->rental->rental_id)->get();
    expect((float) $billsFresh[0]->amount_paid)->toBe(0.0);
    expect(in_array($billsFresh[0]->status, ['pending', 'overdue']))->toBeTrue();
    expect((float) $billsFresh[1]->amount_paid)->toBe(0.0);
    expect(in_array($billsFresh[1]->status, ['pending', 'overdue']))->toBeTrue();
});

test('RecordSecurityDeposit issues OR and creates security_deposit allocation', function () {
    $pendingStall = Stall::factory()->create([
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'status' => 'available',
        'rental_rate' => 2000.00,
    ]);

    $pendingRental = StallRental::create([
        'vendor_id' => $this->vendor->vendor_id,
        'stall_id' => $pendingStall->stall_id,
        'intended_start_date' => '2026-09-01',
        'start_date' => '2026-09-01',
        'end_date' => '2027-09-01',
        'rental_status' => 'pending',
        'monthly_rent' => 2000.00,
        'total_amount' => 2000.00,
        'current_balance' => 2000.00,
    ]);

    $action = app(RecordSecurityDeposit::class);
    $payment = $action->execute(
        $pendingRental,
        $this->rcc,
        '2026-09-01',
        '2026-08-30',
        'Initial deposit',
        'cash',
        '5019981 B'
    );

    expect($payment->or_number)->toBe('5019981 B');
    expect($payment->payment_type)->toBe('security_deposit');

    $allocation = PaymentAllocation::where('payment_id', $payment->payment_id)->first();
    expect($allocation)->not->toBeNull();
    expect($allocation->charge_type)->toBe('security_deposit');
    expect((float) $allocation->amount_applied)->toBe(2000.0);
});

test('RCC next-or-number endpoint returns JSON with auto-incremented OR', function () {
    RentalPayment::create([
        'rental_id' => $this->rental->rental_id,
        'bill_id' => $this->currentBill->bill_id,
        'payment_tracking_number' => 'TRK-001',
        'or_number' => '5019981 B',
        'payment_type' => 'monthly_rental',
        'amount' => 1500.00,
        'payment_date' => '2026-08-01',
        'payment_method' => 'cash',
        'recorded_by' => $this->rcc->user_id,
        'status' => 'completed',
    ]);

    $response = $this->actingAs($this->rcc)
        ->getJson('/rcc/payment-transaction/next-or-number');

    $response->assertOk()
        ->assertJson([
            'next_or_number' => '5019982 B',
        ]);
});

test('OfficialReceiptService::getNextOrNumber skips voided payment and returns the cancelled OR', function () {
    // Payment 1 completed: OR #5019981 B
    RentalPayment::create([
        'rental_id' => $this->rental->rental_id,
        'bill_id' => $this->currentBill->bill_id,
        'payment_tracking_number' => 'TRK-001',
        'or_number' => '5019981 B',
        'payment_type' => 'monthly_rental',
        'amount' => 1500.00,
        'payment_date' => '2026-08-01',
        'payment_method' => 'cash',
        'recorded_by' => $this->rcc->user_id,
        'status' => 'completed',
    ]);

    // Payment 2 completed: OR #5019982 B
    $payment2 = RentalPayment::create([
        'rental_id' => $this->rental->rental_id,
        'bill_id' => $this->currentBill->bill_id,
        'payment_tracking_number' => 'TRK-002',
        'or_number' => '5019982 B',
        'payment_type' => 'monthly_rental',
        'amount' => 1500.00,
        'payment_date' => '2026-08-02',
        'payment_method' => 'cash',
        'recorded_by' => $this->rcc->user_id,
        'status' => 'completed',
    ]);

    // Before voiding, next OR is 5019983 B
    expect(OfficialReceiptService::getNextOrNumber())->toBe('5019983 B');

    // Void payment 2 (OR #5019982 B)
    $payment2->update([
        'status' => 'voided',
        'voided_at' => now(),
        'void_reason' => 'Wrong bill selected',
        'voided_by' => $this->rcc->user_id,
    ]);

    // Once voided, Accountable Form 51 numbers must never be reused; next OR must advance to 5019983 B
    expect(OfficialReceiptService::getNextOrNumber())->toBe('5019983 B');
});

test('RecordRentalPayment can reuse a voided OR number', function () {
    $recordAction = app(RecordRentalPayment::class);
    $voidAction = app(VoidRentalPayment::class);

    // 1. Record payment with OR 5019981 B
    $payment = $recordAction->execute(
        $this->rental,
        1500.00,
        $this->rcc,
        null,
        'Initial payment',
        'TRK-001',
        'cash',
        '2026-08-01',
        null,
        '5019981 B'
    );

    // 2. Void it
    $voidAction->execute($payment, $this->rcc, 'Wrong vendor');

    // 3. Record new payment reusing OR 5019981 B — must succeed without duplicate exception
    $reusedPayment = $recordAction->execute(
        $this->rental,
        1500.00,
        $this->rcc,
        null,
        'Re-recorded payment',
        'TRK-002',
        'cash',
        '2026-08-02',
        null,
        '5019981 B'
    );

    expect($reusedPayment->or_number)->toBe('5019981 B');
    expect($reusedPayment->status->value)->toBe('completed');
});

test('RecordRentalPayment still rejects a duplicate non-voided OR', function () {
    $recordAction = app(RecordRentalPayment::class);

    // Record valid payment with OR 5019981 B
    $recordAction->execute(
        $this->rental,
        1500.00,
        $this->rcc,
        null,
        'Valid payment',
        'TRK-001',
        'cash',
        '2026-08-01',
        null,
        '5019981 B'
    );

    // Attempt to reuse without voiding — should throw exception
    expect(fn () => $recordAction->execute(
        $this->rental,
        1500.00,
        $this->rcc,
        null,
        'Duplicate payment',
        'TRK-002',
        'cash',
        '2026-08-02',
        null,
        '5019981 B'
    ))->toThrow(Exception::class, "Official Receipt Number '5019981 B' has already been issued.");
});

test('RecordSecurityDeposit can reuse a voided OR number', function () {
    $recordAction = app(RecordRentalPayment::class);
    $voidAction = app(VoidRentalPayment::class);
    $depositAction = app(RecordSecurityDeposit::class);

    // 1. Record rental payment with OR 5019981 B and void it
    $payment = $recordAction->execute(
        $this->rental,
        1500.00,
        $this->rcc,
        null,
        'Mistaken rental payment',
        'TRK-001',
        'cash',
        '2026-08-01',
        null,
        '5019981 B'
    );
    $voidAction->execute($payment, $this->rcc, 'Was supposed to be deposit');

    // Create a pending rental that requires a security deposit
    $pendingStall = Stall::factory()->create([
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'status' => 'available',
        'rental_rate' => 1500.00,
    ]);
    $pendingRental = StallRental::create([
        'vendor_id' => $this->vendor->vendor_id,
        'stall_id' => $pendingStall->stall_id,
        'intended_start_date' => '2026-09-01',
        'start_date' => '2026-09-01',
        'end_date' => '2027-09-01',
        'rental_status' => 'pending',
        'monthly_rent' => 1500.00,
        'total_amount' => 1500.00,
        'current_balance' => 1500.00,
    ]);

    // 2. Security deposit records with that same OR 5019981 B — must succeed
    $depositPayment = $depositAction->execute(
        $pendingRental,
        $this->rcc,
        '2026-09-01',
        '2026-08-30',
        'Security deposit reusing voided OR',
        'cash',
        '5019981 B'
    );

    expect($depositPayment->or_number)->toBe('5019981 B');
    expect($depositPayment->payment_type)->toBe('security_deposit');
});

test('VoidRentalPayment writes an activity log entry with vendor and OR details', function () {
    $recordAction = app(RecordRentalPayment::class);
    $voidAction = app(VoidRentalPayment::class);

    $payment = $recordAction->execute(
        $this->rental,
        1500.00,
        $this->rcc,
        null,
        'Payment to void',
        'TRK-VOICE-001',
        'cash',
        '2026-08-01',
        null,
        '5019981 B'
    );

    // Void the payment
    $voidAction->execute($payment, $this->rcc, 'Customer check bounced');

    // Check activity log (ordered by id desc)
    $log = ActivityLog::where('subject_type', RentalPayment::class)
        ->where('subject_id', $payment->payment_id)
        ->latest('id')
        ->first();

    expect($log)->not->toBeNull();
    expect($log->description)->toContain('Voided OR #5019981 B');
    expect($log->description)->toContain('Maria Santos');
    expect($log->description)->toContain('STALL-01');
    expect($log->description)->toContain('1,500.00');
    expect($log->description)->toContain('Customer check bounced');
    expect($log->description)->toContain('collector_balingasag');
});

test('next-or-number endpoint returns the voided OR when it is the next available', function () {
    // 1. Create completed payment 1: 5019981 B
    RentalPayment::create([
        'rental_id' => $this->rental->rental_id,
        'bill_id' => $this->currentBill->bill_id,
        'payment_tracking_number' => 'TRK-001',
        'or_number' => '5019981 B',
        'payment_type' => 'monthly_rental',
        'amount' => 1500.00,
        'payment_date' => '2026-08-01',
        'payment_method' => 'cash',
        'recorded_by' => $this->rcc->user_id,
        'status' => 'completed',
    ]);

    // 2. Create and void payment 2: 5019982 B
    RentalPayment::create([
        'rental_id' => $this->rental->rental_id,
        'bill_id' => $this->currentBill->bill_id,
        'payment_tracking_number' => 'TRK-002',
        'or_number' => '5019982 B',
        'payment_type' => 'monthly_rental',
        'amount' => 1500.00,
        'payment_date' => '2026-08-02',
        'payment_method' => 'cash',
        'recorded_by' => $this->rcc->user_id,
        'status' => 'voided',
        'voided_at' => now(),
        'void_reason' => 'Testing rollback endpoint',
        'voided_by' => $this->rcc->user_id,
    ]);

    // 3. Endpoint should return 5019983 B (preventing reuse of voided 5019982 B)
    $response = $this->actingAs($this->rcc)
        ->getJson('/rcc/payment-transaction/next-or-number');

    $response->assertOk()
        ->assertJson([
            'next_or_number' => '5019983 B',
        ]);
});
