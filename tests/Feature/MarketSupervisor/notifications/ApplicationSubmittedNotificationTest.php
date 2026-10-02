<?php

use App\Enums\UserRole;
use App\Http\Controllers\Vendor\RentalApplication\Services\ApplicationProcessorService;
use App\Models\Establishment;
use App\Models\RentalApplication;
use App\Models\Section;
use App\Models\Stall;
use App\Models\User;
use App\Models\Vendor;
use App\Notifications\ApplicationSubmittedNotification;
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
        'approval_status' => 'approved',
    ]);

    $this->section = Section::factory()->create();
    $this->establishment = Establishment::factory()->create();

    $this->stall = Stall::factory()->create([
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'stall_number' => 'STALL-NOTIFY-101',
        'rental_rate' => 1500.00,
        'status' => 'available',
    ]);
});

test('market supervisor receives notification when vendor submits a rental application', function () {
    Notification::fake();

    // Directly test the service's notification dispatch (avoids gym stall lookup complexity)
    $service = new ApplicationProcessorService;
    $service->notifyMarketSupervisor($this->vendor, RentalApplication::create([
        'vendor_id' => $this->vendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'application_status' => 'pending',
        'submitted_at' => now(),
    ]));

    Notification::assertSentTo(
        $this->supervisor,
        ApplicationSubmittedNotification::class
    );
});

test('application submitted notification has correct type and origin role', function () {
    $vendorName = 'Juan dela Cruz';
    $stallNumber = 'STALL-NOTIFY-101';

    $notification = new ApplicationSubmittedNotification($vendorName, $stallNumber);

    expect($notification->getType())->toBe('application_submitted');

    $data = $notification->toDatabase($this->supervisor);

    expect($data['type'])->toBe('application_submitted');
    expect($data['origin_role'])->toBe('vendor');
    expect($data['title'])->toBe('New Rental Application Submitted');
    expect($data['message'])->toContain($vendorName);
    expect($data['message'])->toContain($stallNumber);
    expect($data['icon'])->toBe('user-plus');
    expect($data['priority'])->toBe('normal');
    expect($data['url'])->toBe('/market-supervisor/rental-applications');
});

test('application submitted notification is delivered via database channel', function () {
    $notification = new ApplicationSubmittedNotification('Test Vendor', 'STALL-NOTIFY-101');

    expect($notification->via($this->supervisor))->toContain('database');
});

test('all market supervisors are notified when a rental application is submitted', function () {
    Notification::fake();

    $supervisor2 = User::factory()->create(['role' => UserRole::SUPERVISOR]);

    $application = RentalApplication::create([
        'vendor_id' => $this->vendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'application_status' => 'pending',
        'submitted_at' => now(),
    ]);

    $service = new ApplicationProcessorService;
    $service->notifyMarketSupervisor($this->vendor, $application);

    Notification::assertSentTo($this->supervisor, ApplicationSubmittedNotification::class);
    Notification::assertSentTo($supervisor2, ApplicationSubmittedNotification::class);
});

test('NotificationService also includes Head users when sending to supervisor', function () {
    Notification::fake();

    $head = User::factory()->create(['role' => UserRole::HEAD]);

    $application = RentalApplication::create([
        'vendor_id' => $this->vendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'application_status' => 'pending',
        'submitted_at' => now(),
    ]);

    $service = new ApplicationProcessorService;
    $service->notifyMarketSupervisor($this->vendor, $application);

    // Head users always get included by NotificationService
    Notification::assertSentTo($head, ApplicationSubmittedNotification::class);
});

test('multiple applications notification formats title and message correctly for 3 stalls', function () {
    $vendorName = 'Juan dela Cruz';
    $stalls = ['GYM-5', 'GYM-6', 'GYM-7'];

    $notification = new ApplicationSubmittedNotification($vendorName, $stalls, 3);

    expect($notification->getType())->toBe('application_submitted');

    $data = $notification->toDatabase($this->supervisor);

    expect($data['type'])->toBe('application_submitted');
    expect($data['origin_role'])->toBe('vendor');
    expect($data['title'])->toBe('New Rental Applications Submitted');
    expect($data['message'])->toBe('Juan dela Cruz submitted 3 rental applications.');
    expect($data['url'])->toBe('/market-supervisor/rental-applications');
});
