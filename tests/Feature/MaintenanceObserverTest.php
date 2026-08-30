<?php

use App\Models\Establishment;
use App\Models\MaintenanceTicket;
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
        'status' => 'maintenance',
        'rental_rate' => 1000.00,
        'stall_number' => 'MAINT-01',
    ]);

    $this->user = User::factory()->create(['role' => 'vendor']);
    $this->vendor = Vendor::factory()->create([
        'user_id' => $this->user->user_id,
        'approval_status' => 'approved',
    ]);

    $this->rental = StallRental::create([
        'vendor_id' => $this->vendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'start_date' => now()->subMonth()->toDateString(),
        'end_date' => now()->subDay()->toDateString(),
        'rental_status' => 'active',
        'monthly_rent' => 1000.00,
        'total_amount' => 1000.00,
        'current_balance' => 0.00,
    ]);
});

test('stall with open maintenance ticket does not auto-reset to available when rental terminates', function () {
    // Open maintenance ticket
    MaintenanceTicket::create([
        'stall_id' => $this->stall->stall_id,
        'vendor_id' => $this->vendor->vendor_id,
        'issue_type' => 'electrical',
        'title' => 'Broken fuse box',
        'description' => 'Dangerous sparks',
        'priority' => 'high',
        'status' => 'in_progress',
    ]);

    // Terminate rental
    $this->rental->update(['rental_status' => 'terminated']);

    // Stall must STILL be locked in maintenance
    expect($this->stall->fresh()->status)->toBe('maintenance');
});

test('stall with no open maintenance ticket resets to available when rental terminates', function () {
    // No open ticket, stall originally occupied
    $this->stall->update(['status' => 'occupied']);

    // Terminate rental
    $this->rental->update(['rental_status' => 'terminated']);

    // Stall must reset to available
    expect($this->stall->fresh()->status)->toBe('available');
});
