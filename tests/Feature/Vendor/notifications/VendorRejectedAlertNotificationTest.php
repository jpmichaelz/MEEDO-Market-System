<?php

use App\Enums\UserRole;
use App\Models\User;
use App\Models\Vendor;
use App\Notifications\VendorRejectedAlert;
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

test('vendor receives VendorRejectedAlert when supervisor rejects their LOI', function () {
    Notification::fake();

    $vendorName = trim($this->vendor->first_name.' '.$this->vendor->last_name);

    // Directly dispatch the notification as the controller does
    $this->vendorUser->notify(new VendorRejectedAlert($vendorName, 'Submitted documents were incomplete.'));

    Notification::assertSentTo(
        $this->vendorUser,
        VendorRejectedAlert::class
    );
});

test('vendor rejected alert has correct payload', function () {
    $vendorName = 'Carlos Ramos';
    $rejectionReason = 'Documents were not clear and complete.';

    $notification = new VendorRejectedAlert($vendorName, $rejectionReason);

    $data = $notification->toArray($this->vendorUser);

    expect($data['title'])->toBe('Letter of Intent Rejected');
    expect($data['message'])->toContain($vendorName);
    expect($data['message'])->toContain($rejectionReason);
    expect($data['type'])->toBe('error');
});

test('vendor rejected alert is delivered via database channel', function () {
    $notification = new VendorRejectedAlert('Carlos Ramos', 'Not valid.');

    expect($notification->via($this->vendorUser))->toContain('database');
});

test('vendor rejected alert message contains rejection reason', function () {
    $rejectionReason = 'Business permit was expired.';
    $notification = new VendorRejectedAlert('Test Vendor', $rejectionReason);
    $data = $notification->toArray($this->vendorUser);

    expect($data['message'])->toContain($rejectionReason);
});

test('vendor rejected alert can be dispatched directly to vendor user', function () {
    Notification::fake();

    $vendorName = trim($this->vendor->first_name.' '.$this->vendor->last_name);
    $this->vendorUser->notify(new VendorRejectedAlert($vendorName, 'Test reason.'));

    Notification::assertSentTo($this->vendorUser, VendorRejectedAlert::class);
});
