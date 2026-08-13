<?php

use App\Enums\UserRole;
use App\Models\Establishment;
use App\Models\Section;
use App\Models\Stall;
use App\Models\StallRental;
use App\Models\User;
use App\Models\Vendor;
use App\Notifications\TerminationRequestRejectedNotification;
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
        'stall_number' => 'STALL-REJTERM-101',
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
        'termination_request_status' => 'pending',
        'termination_reason' => 'business_closure',
        'termination_requested_by' => $this->vendorUser->user_id,
        'termination_requested_at' => now()->subDay(),
    ]);
});

test('vendor receives TerminationRequestRejectedNotification when supervisor rejects their request', function () {
    Notification::fake();

    $rejectionReason = 'Contract terms do not allow early termination at this time.';

    $this->actingAs($this->supervisor)
        ->patch(route('market-supervisor.stall-rentals.handle-termination-request', $this->rental->rental_id), [
            'action' => 'reject',
            'rejection_reason' => $rejectionReason,
        ]);

    Notification::assertSentTo(
        $this->vendorUser,
        TerminationRequestRejectedNotification::class
    );
});

test('termination request rejected notification has correct payload', function () {
    $rejectionReason = 'Outstanding balance must be cleared first.';
    $stallNumber = $this->stall->stall_number;

    $notification = new TerminationRequestRejectedNotification($this->rental, $rejectionReason);

    expect($notification->getType())->toBe('termination_request_rejected');

    $data = $notification->toDatabase($this->vendorUser);

    expect($data['type'])->toBe('termination_request_rejected');
    expect($data['title'])->toBe('Termination Request Rejected');
    expect($data['message'])->toContain($stallNumber);
    expect($data['message'])->toContain($rejectionReason);
    expect($data['icon'])->toBe('x-circle');
    expect($data['priority'])->toBe('normal');
    expect($data['rental_id'])->toBe($this->rental->rental_id);
    expect($data['stall_number'])->toBe($stallNumber);
    expect($data['rejection_reason'])->toBe($rejectionReason);
});

test('termination request rejected notification url points to vendor stall page', function () {
    $rejectionReason = 'Test rejection reason.';
    $notification = new TerminationRequestRejectedNotification($this->rental, $rejectionReason);
    $data = $notification->toDatabase($this->vendorUser);

    expect($data['url'])->toContain('/vendor/mystall');
});

test('termination request rejected notification is sent via database channel', function () {
    $notification = new TerminationRequestRejectedNotification($this->rental, 'Test reason.');

    expect($notification->via($this->vendorUser))->toContain('database');
});

test('vendor is NOT notified with rejection notification when supervisor approves the termination request', function () {
    Notification::fake();

    $this->actingAs($this->supervisor)
        ->patch(route('market-supervisor.stall-rentals.handle-termination-request', $this->rental->rental_id), [
            'action' => 'approve',
        ]);

    Notification::assertNotSentTo(
        $this->vendorUser,
        TerminationRequestRejectedNotification::class
    );
});

test('rejection reason is included in notification message', function () {
    $rejectionReason = 'Pending unpaid bills must be settled before termination.';
    $notification = new TerminationRequestRejectedNotification($this->rental, $rejectionReason);
    $data = $notification->toDatabase($this->vendorUser);

    expect($data['message'])->toContain($rejectionReason);
    expect($data['rejection_reason'])->toBe($rejectionReason);
});
