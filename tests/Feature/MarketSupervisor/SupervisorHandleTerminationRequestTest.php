<?php

use App\Enums\UserRole;
use App\Models\Establishment;
use App\Models\Section;
use App\Models\Stall;
use App\Models\StallRental;
use App\Models\User;
use App\Models\Vendor;
use App\Notifications\ContractTerminatedNotification;
use App\Notifications\TerminationRequestRejectedNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;

uses(RefreshDatabase::class);

beforeEach(function () {
    Notification::fake();

    $this->supervisor = User::factory()->create([
        'role' => UserRole::SUPERVISOR,
    ]);

    $this->establishment = Establishment::create([
        'name' => 'public_market',
    ]);

    $this->section = Section::create([
        'section_name' => 'Dry Goods',
        'establishment_id' => $this->establishment->id,
    ]);

    $this->stall = Stall::create([
        'stall_number' => 'STALL-TERM-01',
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
        'approval_status' => 'approved',
    ]);

    $this->rental = StallRental::create([
        'vendor_id' => $this->vendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'monthly_rent' => 1500.00,
        'total_amount' => 1500.00,
        'current_balance' => 0.00,
        'rental_status' => 'active',
        'termination_request_status' => 'pending',
        'termination_requested_by' => $this->vendorUser->user_id,
        'termination_reason' => 'business_closure',
        'termination_notes' => 'Store closing permanently.',
        'start_date' => now()->startOfMonth()->toDateString(),
        'end_date' => now()->addYear()->toDateString(),
    ]);
});

test('market supervisor can view contract terminations page', function () {
    $response = $this->actingAs($this->supervisor)
        ->get(route('market-supervisor.contract-terminations.index'));

    $response->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Market-Supervisor/Contract-terminations/Index')
            ->has('pendingRequests')
            ->has('activeRentals')
            ->has('terminatedRentals')
            ->has('metrics')
        );
});

test('market supervisor can approve vendor termination request', function () {
    $response = $this->actingAs($this->supervisor)
        ->patch(route('market-supervisor.stall-rentals.handle-termination-request', $this->rental->rental_id), [
            'action' => 'approve',
        ]);

    $response->assertRedirect();

    $this->rental->refresh();
    expect($this->rental->rental_status)->toBe('terminated');
    expect($this->stall->fresh()->status)->toBe('available');

    Notification::assertSentTo($this->vendorUser, ContractTerminatedNotification::class);
});

test('market supervisor can reject vendor termination request with reason', function () {
    $response = $this->actingAs($this->supervisor)
        ->patch(route('market-supervisor.stall-rentals.handle-termination-request', $this->rental->rental_id), [
            'action' => 'reject',
            'rejection_reason' => 'Lease contract period still under mandatory lock-in.',
        ]);

    $response->assertRedirect();

    $this->rental->refresh();
    expect($this->rental->rental_status)->toBe('active');
    expect($this->rental->termination_request_status)->toBe('rejected');
    expect($this->rental->termination_request_rejection_reason)->toBe('Lease contract period still under mandatory lock-in.');

    Notification::assertSentTo($this->vendorUser, TerminationRequestRejectedNotification::class);
});

test('market supervisor fails validation when rejecting request without reason', function () {
    $response = $this->actingAs($this->supervisor)
        ->patch(route('market-supervisor.stall-rentals.handle-termination-request', $this->rental->rental_id), [
            'action' => 'reject',
            'rejection_reason' => '',
        ]);

    $response->assertSessionHasErrors(['rejection_reason']);
});
