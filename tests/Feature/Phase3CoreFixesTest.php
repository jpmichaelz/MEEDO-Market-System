<?php

use App\Actions\GenerateMonthlyRentBills;
use App\Actions\RecordRentalPayment;
use App\Actions\VoidRentalPayment;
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
    $this->section = Section::factory()->create();
    $this->establishment = Establishment::factory()->create();
    $this->stall = Stall::factory()->create([
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'status' => 'occupied',
        'rental_rate' => 1000.00,
        'stall_number' => 'CORE-01',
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
        'occupancy_start_date' => now()->toDateString(),
        'rental_status' => 'active',
        'monthly_rent' => 1000.00,
        'total_amount' => 12000.00,
        'payment_status' => 'unpaid',
        'current_balance' => 1000.00,
    ]);

    $this->bill = RentalBill::create([
        'rental_id' => $this->stallRental->rental_id,
        'bill_number' => 'BILL-CORE-01',
        'billing_month' => now()->startOfMonth()->toDateString(),
        'due_date' => now()->addDays(10)->toDateString(),
        'amount_due' => 1000.00,
        'amount_paid' => 0.00,
        'status' => 'pending',
    ]);
});

test('voiding a payment reverses the bill paid amount and updates balance', function () {
    $recordAction = new RecordRentalPayment();
    $payment = $recordAction->execute(
        stallRental: $this->stallRental,
        amount: 1000.00,
        recordedBy: $this->rccUser
    );

    expect($this->bill->fresh()->status)->toBe('paid')
        ->and((float) $this->stallRental->fresh()->current_balance)->toBe(0.0);

    $voidAction = new VoidRentalPayment();
    $voidedPayment = $voidAction->execute(
        payment: $payment,
        voidedBy: $this->rccUser,
        reason: 'Payment recorded by mistake for wrong vendor.'
    );

    expect($voidedPayment->isVoided())->toBeTrue()
        ->and($this->bill->fresh()->status)->toBe('pending')
        ->and((float) $this->bill->fresh()->amount_paid)->toBe(0.0)
        ->and((float) $this->stallRental->fresh()->current_balance)->toBe(1000.0);
});

test('cannot void an already voided payment', function () {
    $recordAction = new RecordRentalPayment();
    $payment = $recordAction->execute(
        stallRental: $this->stallRental,
        amount: 500.00,
        recordedBy: $this->rccUser
    );

    $voidAction = new VoidRentalPayment();
    $voidAction->execute(
        payment: $payment,
        voidedBy: $this->rccUser,
        reason: 'Incorrect amount'
    );

    expect(fn () => $voidAction->execute(
        payment: $payment,
        voidedBy: $this->rccUser,
        reason: 'Second void attempt'
    ))->toThrow(\Exception::class, 'already been voided');
});

test('stall rental payment status is set to overdue when any bill is overdue', function () {
    $this->bill->update([
        'due_date' => now()->subDays(5)->toDateString(),
        'status' => 'overdue',
    ]);

    $this->stallRental->syncPaymentStatusFromCurrentBill();

    expect($this->stallRental->fresh()->payment_status)->toBe('overdue');
});

test('generating monthly bills recalculates balance from actual bills rather than additive math', function () {
    // Current balance starts at 1000.00 (from 1 bill)
    $generateAction = new GenerateMonthlyRentBills();
    
    // Generate for next month
    $nextMonthStr = now()->startOfMonth()->addMonth()->format('Y-m-01');
    $generateAction->execute($nextMonthStr);

    // Total balance should be 2000.00 (1000 from old bill + 1000 from new bill)
    expect((float) $this->stallRental->fresh()->current_balance)->toBe(2000.00);
});
