<?php

use App\Actions\MarketSupervisor\TerminateStallRental;
use App\Enums\UserRole;
use App\Models\Establishment;
use App\Models\Section;
use App\Models\Stall;
use App\Models\StallRental;
use App\Models\User;
use App\Models\Vendor;
use App\Notifications\ContractTerminatedNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->supervisor = User::factory()->create([
        'role' => UserRole::SUPERVISOR,
    ]);

    $this->vendorUser = User::factory()->create([
        'role' => UserRole::VENDOR,
    ]);

    $this->vendor = Vendor::factory()->create([
        'user_id' => $this->vendorUser->user_id,
        'approval_status' => 'approved',
    ]);

    $section = Section::factory()->create();
    $establishment = Establishment::factory()->create();

    $this->stall = Stall::create([
        'section_id' => $section->section_id,
        'establishment_id' => $establishment->id,
        'stall_number' => 'STALL-CONT-101',
        'rental_rate' => 1500.00,
        'status' => 'occupied',
    ]);

    $this->rental = StallRental::create([
        'vendor_id' => $this->vendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'rental_status' => 'active',
        'occupancy_start_date' => now()->subMonth()->format('Y-m-d'),
        'start_date' => now()->subMonth()->format('Y-m-d'),
        'end_date' => now()->addMonth()->format('Y-m-d'),
        'monthly_rent' => 1500.00,
        'total_amount' => 1500.00,
        'current_balance' => 0.00,
        'payment_status' => 'paid',
    ]);
});

test('vendor receives ContractTerminatedNotification when supervisor terminates their contract', function () {
    Notification::fake();

    $this->actingAs($this->supervisor)
        ->from('/market-supervisor/manage-vendors/1')
        ->patch(route('market-supervisor.stall-rentals.terminate', $this->rental->rental_id), [
            'termination_reason' => 'voluntary',
            'termination_notes' => 'Vendor voluntarily surrendered the stall.',
        ]);

    Notification::assertSentTo(
        $this->vendorUser,
        ContractTerminatedNotification::class
    );
});

test('contract terminated notification has correct payload', function () {
    $stallNumber = $this->stall->stall_number;
    $this->rental->setRelation('stall', $this->stall);

    $notification = new ContractTerminatedNotification($this->rental);

    expect($notification->getType())->toBe('contract_terminated');

    $data = $notification->toDatabase($this->vendorUser);

    expect($data['type'])->toBe('contract_terminated');
    expect($data['origin_role'])->toBe('market_supervisor');
    expect($data['title'])->toBe('Stall Contract Terminated');
    expect($data['message'])->toContain($stallNumber);
    expect($data['icon'])->toBe('alert-triangle');
    expect($data['priority'])->toBe('high');
    expect($data['rental_id'])->toBe($this->rental->rental_id);
    expect($data['stall_number'])->toBe($stallNumber);
});

test('contract terminated notification message includes termination reason', function () {
    $this->rental->update(['termination_reason' => 'non_payment']);
    $this->rental->refresh();
    $this->rental->setRelation('stall', $this->stall);

    $notification = new ContractTerminatedNotification($this->rental);
    $data = $notification->toDatabase($this->vendorUser);

    expect($data['message'])->toContain('Non payment');
});

test('contract terminated notification url points to vendor stalls page', function () {
    $this->rental->setRelation('stall', $this->stall);

    $notification = new ContractTerminatedNotification($this->rental);
    $data = $notification->toDatabase($this->vendorUser);

    expect($data['url'])->toBe('/vendor/mystall');
});

test('contract terminated notification is sent via database channel', function () {
    $this->rental->setRelation('stall', $this->stall);

    $notification = new ContractTerminatedNotification($this->rental);

    expect($notification->via($this->vendorUser))->toContain('database');
});

test('contract terminated notification stores rental_id and stall_number', function () {
    $this->rental->setRelation('stall', $this->stall);
    $notification = new ContractTerminatedNotification($this->rental);
    $data = $notification->toDatabase($this->vendorUser);

    expect($data)->toHaveKey('rental_id');
    expect($data)->toHaveKey('stall_number');
    expect($data['rental_id'])->toBe($this->rental->rental_id);
    expect($data['stall_number'])->toBe($this->stall->stall_number);
});

test('TerminateStallRental action sends ContractTerminatedNotification to vendor', function () {
    Notification::fake();

    $action = new TerminateStallRental;
    $action->execute(
        rental: $this->rental,
        terminatedBy: $this->supervisor,
        reason: 'voluntary',
        notes: 'Vendor surrendered voluntarily.'
    );

    Notification::assertSentTo(
        $this->vendorUser,
        ContractTerminatedNotification::class
    );
});
