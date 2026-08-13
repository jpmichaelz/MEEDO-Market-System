<?php

use App\Enums\UserRole;
use App\Models\User;
use App\Models\Vendor;
use App\Notifications\LoiSubmittedNotification;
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

test('loi submitted notification has correct type and origin role', function () {
    $vendorName = 'Ana Mendoza';
    $notification = new LoiSubmittedNotification($vendorName);

    expect($notification->getType())->toBe('loi_submitted');

    $data = $notification->toDatabase($this->supervisor);

    expect($data['type'])->toBe('loi_submitted');
    expect($data['origin_role'])->toBe('vendor');
    expect($data['title'])->toBe('New Letter of Intent Submitted');
    expect($data['message'])->toContain($vendorName);
    expect($data['icon'])->toBe('file-text');
    expect($data['priority'])->toBe('normal');
    expect($data['url'])->toBe('/market-supervisor/rental-applications');
});

test('loi submitted notification is delivered via database channel', function () {
    $notification = new LoiSubmittedNotification('Ana Mendoza');

    expect($notification->via($this->supervisor))->toContain('database');
});

test('supervisor receives LoiSubmittedNotification when dispatched via NotificationService', function () {
    Notification::fake();

    $vendorName = trim($this->vendor->first_name.' '.$this->vendor->last_name);

    app(NotificationService::class)->send(
        new LoiSubmittedNotification($vendorName),
        $this->supervisor
    );

    Notification::assertSentTo($this->supervisor, LoiSubmittedNotification::class);
});

test('loi submitted notification message contains correct vendor name', function () {
    $vendorName = 'Rosa Villanueva';
    $notification = new LoiSubmittedNotification($vendorName);

    $data = $notification->toDatabase($this->supervisor);

    expect($data['message'])->toContain($vendorName);
    expect($data['message'])->toContain('Letter of Intent');
});

test('all supervisors are notified when loi submitted notification is sent to role', function () {
    Notification::fake();

    $supervisor2 = User::factory()->create(['role' => UserRole::SUPERVISOR]);

    $vendorName = trim($this->vendor->first_name.' '.$this->vendor->last_name);

    app(NotificationService::class)->sendToRole(
        new LoiSubmittedNotification($vendorName),
        'market_supervisor'
    );

    Notification::assertSentTo($this->supervisor, LoiSubmittedNotification::class);
    Notification::assertSentTo($supervisor2, LoiSubmittedNotification::class);
});
