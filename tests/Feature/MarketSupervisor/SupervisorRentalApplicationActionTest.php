<?php

use App\Enums\UserRole;
use App\Models\ActivityLog;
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

test('approving application ahead of scheduled raffle logs override with justification in activity logs', function () {
    $this->application->update([
        'scheduled_raffle_at' => now()->addDays(2),
    ]);

    $justification = 'Directive from MEEDO Head for priority relocation.';

    $response = $this->actingAs($this->supervisor)
        ->patch(route('market-supervisor.rental-applications.approve', $this->application->application_id), [
            'application_status' => 'approved',
            'occupancy_start_date' => now()->toDateString(),
            'notes' => $justification,
        ]);

    $response->assertRedirect();

    $this->application->refresh();
    expect($this->application->application_status)->toBe('approved');

    $this->assertDatabaseHas('activity_logs', [
        'action' => 'rental_application_approved_manual_override',
        'subject_type' => RentalApplication::class,
        'subject_id' => $this->application->application_id,
    ]);

    $log = ActivityLog::where('subject_type', RentalApplication::class)
        ->where('subject_id', $this->application->application_id)
        ->first();

    expect($log)->not->toBeNull();
    expect($log->description)->toContain('Manually overrode scheduled raffle draw');
    expect($log->description)->toContain($justification);
});
