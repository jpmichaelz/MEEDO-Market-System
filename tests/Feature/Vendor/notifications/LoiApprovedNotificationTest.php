<?php

use App\Enums\UserRole;
use App\Models\User;
use App\Models\Vendor;
use App\Notifications\LoiApprovedNotification;
use App\Services\NotificationService;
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
        'approval_status' => 'pending',
    ]);
});

test('vendor receives LoiApprovedNotification when supervisor approves their LOI', function () {
    Notification::fake();

    $vendorName = trim($this->vendor->first_name.' '.$this->vendor->last_name);

    $response = $this->actingAs($this->supervisor)
        ->patch(route('market-supervisor.vendors.approve', $this->vendorUser->user_id), [
            'approval_status' => 'approved',
        ]);

    $response->assertRedirect();

    Notification::assertSentTo(
        $this->vendorUser,
        LoiApprovedNotification::class
    );
});

test('loi approved notification has correct payload', function () {
    $vendorName = 'Pedro Reyes';
    $notification = new LoiApprovedNotification($vendorName);

    expect($notification->getType())->toBe('loi_approved');

    $data = $notification->toDatabase($this->vendorUser);

    expect($data['type'])->toBe('loi_approved');
    expect($data['origin_role'])->toBe('market_supervisor');
    expect($data['title'])->toBe('Letter of Intent Approved');
    expect($data['message'])->toContain($vendorName);
    expect($data['icon'])->toBe('check-circle');
    expect($data['priority'])->toBe('high');
    expect($data['url'])->toBe('/vendor/letter-of-intent');
});

test('loi approved notification is delivered via database channel', function () {
    $notification = new LoiApprovedNotification('Pedro Reyes');

    expect($notification->via($this->vendorUser))->toContain('database');
});

test('loi approved notification is NOT sent when approval status is set back to pending', function () {
    Notification::fake();

    // First approve
    $this->vendor->update(['approval_status' => 'approved']);

    // Then revert to pending
    $this->actingAs($this->supervisor)
        ->patch(route('market-supervisor.vendors.approve', $this->vendorUser->user_id), [
            'approval_status' => 'pending',
        ]);

    Notification::assertNotSentTo(
        $this->vendorUser,
        LoiApprovedNotification::class
    );
});

test('NotificationService sends LoiApprovedNotification to specific vendor user', function () {
    Notification::fake();

    $vendorName = trim($this->vendor->first_name.' '.$this->vendor->last_name);

    app(NotificationService::class)->send(
        new LoiApprovedNotification($vendorName),
        $this->vendorUser
    );

    Notification::assertSentTo($this->vendorUser, LoiApprovedNotification::class);
});
