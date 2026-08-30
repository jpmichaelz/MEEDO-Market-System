<?php

use App\Enums\UserRole;
use App\Models\Establishment;
use App\Models\RentalApplication;
use App\Models\Section;
use App\Models\Stall;
use App\Models\User;
use App\Models\Vendor;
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
        'section_name' => 'General Merchandise',
        'establishment_id' => $this->establishment->id,
    ]);

    $this->stall = Stall::create([
        'stall_number' => 'STALL-ACTION-01',
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'status' => 'available',
        'rental_rate' => 1800.00,
    ]);

    $this->vendorUser = User::factory()->create([
        'role' => UserRole::VENDOR,
    ]);

    $this->vendor = Vendor::factory()->create([
        'user_id' => $this->vendorUser->user_id,
        'approval_status' => 'approved',
    ]);

    $this->application = RentalApplication::create([
        'vendor_id' => $this->vendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'application_status' => 'pending',
        'submitted_at' => now(),
    ]);
});

test('market supervisor can reject a rental application with reason', function () {
    $response = $this->actingAs($this->supervisor)
        ->patch(route('market-supervisor.rental-applications.reject', $this->application->application_id), [
            'rejection_reason' => 'Business line is not permitted in this section.',
        ]);

    $response->assertRedirect();

    $this->application->refresh();
    expect($this->application->application_status)->toBe('rejected');
    expect($this->application->rejection_reason)->toBe('Business line is not permitted in this section.');
    expect($this->stall->fresh()->status)->toBe('available');
});

test('market supervisor can update rental application status to pending or rejected via update route', function () {
    $response = $this->actingAs($this->supervisor)
        ->patch(route('market-supervisor.rental-applications.update', $this->application->application_id), [
            'application_status' => 'rejected',
            'rejection_reason' => 'Incomplete vendor credentials.',
            'notes' => 'Advised vendor to update business permit.',
        ]);

    $response->assertRedirect();

    $this->application->refresh();
    expect($this->application->application_status)->toBe('rejected');
    expect($this->application->rejection_reason)->toBe('Incomplete vendor credentials.');
});
