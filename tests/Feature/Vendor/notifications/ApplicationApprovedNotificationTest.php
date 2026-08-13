<?php

use App\Actions\ApproveRentalApplicationAndCreateTenancy;
use App\Enums\UserRole;
use App\Models\Establishment;
use App\Models\RentalApplication;
use App\Models\Section;
use App\Models\Stall;
use App\Models\User;
use App\Models\Vendor;
use App\Notifications\ApplicationApprovedNotification;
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
        'stall_number' => 'STALL-APP-101',
        'rental_rate' => 1500.00,
        'status' => 'available',
    ]);

    $this->application = RentalApplication::create([
        'vendor_id' => $this->vendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'application_status' => 'pending',
        'submitted_at' => now(),
    ]);
});

test('vendor receives ApplicationApprovedNotification when NotificationService dispatches it', function () {
    Notification::fake();

    $vendorName = trim($this->vendor->first_name.' '.$this->vendor->last_name);
    $stallNumber = $this->stall->stall_number;

    // The UpdateApprovalController sends this notification on approval
    app(\App\Services\NotificationService::class)->send(
        new ApplicationApprovedNotification($vendorName, $stallNumber),
        $this->vendorUser
    );

    Notification::assertSentTo(
        $this->vendorUser,
        ApplicationApprovedNotification::class
    );
});

test('application approved notification has correct payload data', function () {
    $vendorName = 'Maria Santos';
    $stallNumber = 'STALL-APP-101';

    $notification = new ApplicationApprovedNotification($vendorName, $stallNumber);

    expect($notification->getType())->toBe('application_approved');

    $data = $notification->toDatabase($this->vendorUser);

    expect($data['type'])->toBe('application_approved');
    expect($data['origin_role'])->toBe('market_supervisor');
    expect($data['title'])->toBe('Rental Application Approved');
    expect($data['message'])->toContain($vendorName);
    expect($data['message'])->toContain($stallNumber);
    expect($data['icon'])->toBe('check-circle');
    expect($data['priority'])->toBe('high');
    expect($data['url'])->toBe('/vendor/rental-applications');
});

test('application approved notification is sent via database channel', function () {
    $notification = new ApplicationApprovedNotification('Test Vendor', 'STALL-APP-101');

    expect($notification->via($this->vendorUser))->toContain('database');
});

test('supervisor approving vendor via UpdateApprovalController sends ApplicationApprovedNotification to vendor', function () {
    Notification::fake();

    // UpdateApprovalController.updateRentalApplication checks for application_status on the vendor's application
    $response = $this->actingAs($this->supervisor)
        ->patch(route('market-supervisor.vendors.approve', $this->vendorUser->user_id), [
            'application_status' => 'approved',
        ]);

    // The controller finds the vendor's first rental application and sends the notification when approved
    Notification::assertSentTo(
        $this->vendorUser,
        ApplicationApprovedNotification::class
    );
});

test('application approved notification is NOT sent when application is rejected', function () {
    Notification::fake();

    $this->actingAs($this->supervisor)
        ->patch(route('market-supervisor.rental-applications.update', $this->application->application_id), [
            'application_status' => 'rejected',
            'rejection_reason' => 'Application did not meet requirements.',
        ]);

    Notification::assertNotSentTo(
        $this->vendorUser,
        ApplicationApprovedNotification::class
    );
});
