<?php

use App\Actions\Vendor\RequestStallTermination;
use App\Enums\UserRole;
use App\Models\Establishment;
use App\Models\Section;
use App\Models\Stall;
use App\Models\StallRental;
use App\Models\User;
use App\Models\Vendor;
use App\Notifications\TerminationRequestNotification;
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
        'stall_number' => 'STALL-TERM-101',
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

test('market supervisor receives TerminationRequestNotification when vendor requests contract termination', function () {
    Notification::fake();

    $action = new RequestStallTermination;
    $action->execute($this->rental, $this->vendorUser, 'business_closure', 'Relocating to another city.');

    Notification::assertSentTo(
        $this->supervisor,
        TerminationRequestNotification::class
    );
});

test('termination request notification has correct payload', function () {
    $vendorName = trim($this->vendor->first_name.' '.$this->vendor->last_name);
    $stallNumber = $this->rental->stall?->stall_number ?? 'Stall';

    $notification = new TerminationRequestNotification($this->rental);

    expect($notification->getType())->toBe('termination_request');

    $data = $notification->toDatabase($this->supervisor);

    expect($data['type'])->toBe('termination_request');
    expect($data['origin_role'])->toBe('vendor');
    expect($data['title'])->toBe('Stall Termination Request');
    expect($data['message'])->toContain($vendorName);
    expect($data['message'])->toContain($stallNumber);
    expect($data['icon'])->toBe('file-text');
    expect($data['priority'])->toBe('normal');
    expect($data['rental_id'])->toBe($this->rental->rental_id);
    expect($data['vendor_id'])->toBe($this->rental->vendor_id);
    expect($data['stall_number'])->toBe($stallNumber);
});

test('termination request notification url points to vendor management page', function () {
    $notification = new TerminationRequestNotification($this->rental);
    $data = $notification->toDatabase($this->supervisor);

    expect($data['url'])->toContain('/market-supervisor/manage-vendors');
    expect($data['url'])->toContain((string) $this->rental->vendor_id);
});

test('termination request notification is sent via database channel', function () {
    $notification = new TerminationRequestNotification($this->rental);

    expect($notification->via($this->supervisor))->toContain('database');
});

test('supervisor receives termination request notification via vendor HTTP endpoint', function () {
    Notification::fake();

    $this->actingAs($this->vendorUser)
        ->post(route('vendor.stall-rentals.request-termination', $this->rental->rental_id), [
            'termination_reason' => 'business_closure',
            'termination_notes' => 'Moving to a different location.',
        ]);

    Notification::assertSentTo(
        $this->supervisor,
        TerminationRequestNotification::class
    );
});

test('all market supervisors receive the termination request notification', function () {
    Notification::fake();

    $supervisor2 = User::factory()->create(['role' => UserRole::SUPERVISOR]);

    $action = new RequestStallTermination;
    $action->execute($this->rental, $this->vendorUser, 'voluntary', 'Voluntary surrender.');

    Notification::assertSentTo($this->supervisor, TerminationRequestNotification::class);
    Notification::assertSentTo($supervisor2, TerminationRequestNotification::class);
});
