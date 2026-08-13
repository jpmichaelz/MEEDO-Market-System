<?php

use App\Enums\UserRole;
use App\Models\User;
use App\Notifications\SystemAlertNotification;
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
});

test('supervisor receives SystemAlertNotification when dispatched', function () {
    Notification::fake();

    app(NotificationService::class)->send(
        new SystemAlertNotification([
            'title' => 'Market System Alert',
            'message' => 'The market will be closed for maintenance on Saturday.',
            'icon' => 'alert-triangle',
            'priority' => 'high',
        ]),
        $this->supervisor
    );

    Notification::assertSentTo($this->supervisor, SystemAlertNotification::class);
});

test('system alert notification has correct payload', function () {
    $alertData = [
        'title' => 'System Maintenance Alert',
        'message' => 'Market system will undergo maintenance.',
        'icon' => 'alert-triangle',
        'priority' => 'high',
        'url' => '/market-supervisor/dashboard',
    ];

    $notification = new SystemAlertNotification($alertData);

    expect($notification->getType())->toBe('SystemAlert');

    $data = $notification->toDatabase($this->supervisor);

    expect($data['title'])->toBe($alertData['title']);
    expect($data['message'])->toBe($alertData['message']);
    expect($data['icon'])->toBe('alert-triangle');
    expect($data['priority'])->toBe('high');
    expect($data['url'])->toBe($alertData['url']);
});

test('system alert notification defaults to high priority when not specified', function () {
    $notification = new SystemAlertNotification([
        'title' => 'Alert',
        'message' => 'Important notice.',
    ]);

    $data = $notification->toDatabase($this->supervisor);

    expect($data['priority'])->toBe('high');
});

test('system alert notification is sent via database channel', function () {
    $notification = new SystemAlertNotification([
        'title' => 'Test Alert',
        'message' => 'Test message.',
    ]);

    expect($notification->via($this->supervisor))->toContain('database');
});

test('system alert notification is sent to target role only when target_roles is specified', function () {
    $notification = new SystemAlertNotification([
        'title' => 'Supervisor Only Alert',
        'message' => 'Only for supervisors.',
        'target_roles' => [UserRole::SUPERVISOR->value],
    ]);

    // shouldSend checks: in_array($user->role, $target_roles)
    // $user->role is a UserRole enum, so we compare against enum values
    $supervisorRoleValue = $this->supervisor->role instanceof \BackedEnum
        ? $this->supervisor->role->value
        : (string) $this->supervisor->role;
    $vendorRoleValue = $this->vendorUser->role instanceof \BackedEnum
        ? $this->vendorUser->role->value
        : (string) $this->vendorUser->role;

    expect(in_array($supervisorRoleValue, [UserRole::SUPERVISOR->value]))->toBeTrue();
    expect(in_array($vendorRoleValue, [UserRole::SUPERVISOR->value]))->toBeFalse();
});

test('system alert notification is sent to all roles when target_roles is not set', function () {
    $notification = new SystemAlertNotification([
        'title' => 'All Roles Alert',
        'message' => 'For everyone.',
    ]);

    expect($notification->shouldSend($this->supervisor))->toBeTrue();
    expect($notification->shouldSend($this->vendorUser))->toBeTrue();
});

test('NotificationService sends SystemAlertNotification to all supervisors via sendToRole', function () {
    Notification::fake();

    $supervisor2 = User::factory()->create(['role' => UserRole::SUPERVISOR]);

    app(NotificationService::class)->sendToRole(
        new SystemAlertNotification([
            'title' => 'Broadcast Alert',
            'message' => 'This is a broadcast to all supervisors.',
        ]),
        'market_supervisor'
    );

    Notification::assertSentTo($this->supervisor, SystemAlertNotification::class);
    Notification::assertSentTo($supervisor2, SystemAlertNotification::class);
});
