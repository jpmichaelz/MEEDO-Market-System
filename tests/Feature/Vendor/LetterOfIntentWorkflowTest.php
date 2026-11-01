<?php

use App\Enums\UserRole;
use App\Models\LetterOfIntent;
use App\Models\Staff;
use App\Models\User;
use App\Models\Vendor;
use App\Notifications\LoiApprovedNotification;
use App\Notifications\VendorRejectedAlert;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function () {
    Storage::fake('public');
    Notification::fake();

    $this->supervisorUser = User::factory()->create([
        'role' => UserRole::SUPERVISOR,
    ]);
    $this->staff = Staff::create([
        'user_id' => $this->supervisorUser->user_id,
        'first_name' => 'Market',
        'last_name' => 'Supervisor',
        'position' => 'Supervisor Head',
    ]);

    $this->vendorUser = User::factory()->create([
        'role' => UserRole::VENDOR,
    ]);
    $this->vendor = Vendor::factory()->create([
        'user_id' => $this->vendorUser->user_id,
        'first_name' => 'Juan',
        'last_name' => 'Dela Cruz',
        'approval_status' => 'pending',
    ]);
});

test('full LOI lifecycle: upload -> supervisor rejection -> vendor resubmission -> supervisor approval', function () {
    // 1. Vendor uploads Letter of Intent
    $file1 = UploadedFile::fake()->image('letter_of_intent_1.jpg');

    $uploadResponse = $this->actingAs($this->vendorUser->fresh())
        ->post(route('vendor.letter-of-intent.upload'), [
            'file' => $file1,
        ], ['Accept' => 'application/json']);

    $uploadResponse->assertSuccessful()
        ->assertJson([
            'success' => true,
            'message' => 'File uploaded successfully',
        ]);

    $loi = LetterOfIntent::where('vendor_id', $this->vendor->vendor_id)->first();
    expect($loi)->not->toBeNull();
    expect($loi->approval_status)->toBe('pending');

    // Check vendor sees pending LOI on pending approval page
    $this->actingAs($this->vendorUser->fresh())
        ->get(route('vendor.pending-approval'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Vendor/PendingApproval')
            ->where('vendor.approval_status', 'pending')
            ->where('loi.loi_id', $loi->loi_id)
            ->where('loi.approval_status', 'pending')
        );

    // 2. Market Supervisor reviews and rejects the LOI with a specific reason
    $rejectionReason = 'The scanned document is too blurry and missing the required signature.';
    $rejectResponse = $this->actingAs($this->supervisorUser)
        ->patchJson(route('market-supervisor.vendors.reject', $this->vendorUser->user_id), [
            'loi_id' => $loi->loi_id,
            'rejection_reason' => $rejectionReason,
        ]);

    $rejectResponse->assertSuccessful()
        ->assertJson(['success' => true]);

    $this->vendor->refresh();
    expect($this->vendor->approval_status)->toBe('rejected');
    expect($this->vendor->rejection_reason)->toBe($rejectionReason);

    $loi->refresh();
    expect($loi->approval_status)->toBe('rejected');
    expect($loi->reviewed_by)->toBe($this->staff->staff_id);

    // Notification is dispatched to vendor
    Notification::assertSentTo($this->vendorUser, VendorRejectedAlert::class);

    // 3. Vendor checks PendingApproval page: sees rejection reason and rejected LOI info
    $this->actingAs($this->vendorUser->fresh())
        ->get(route('vendor.pending-approval'))
        ->assertSuccessful()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Vendor/PendingApproval')
            ->where('vendor.approval_status', 'rejected')
            ->where('vendor.rejection_reason', $rejectionReason)
            ->where('loi.loi_id', $loi->loi_id)
            ->where('loi.approval_status', 'rejected')
        );

    // 4. Vendor uploads revised LOI image
    $file2 = UploadedFile::fake()->image('letter_of_intent_clear.png');
    $reuploadResponse = $this->actingAs($this->vendorUser->fresh())
        ->post(route('vendor.letter-of-intent.upload'), [
            'file' => $file2,
        ], ['Accept' => 'application/json']);

    $reuploadResponse->assertSuccessful()
        ->assertJson(['success' => true]);

    $this->vendor->refresh();
    expect(in_array($this->vendor->approval_status, ['pending', 'pending_loi_review']))->toBeTrue();
    expect($this->vendor->rejection_reason)->toBeNull();

    $newPendingLoi = LetterOfIntent::where('vendor_id', $this->vendor->vendor_id)->latest('loi_id')->first();
    expect($newPendingLoi)->not->toBeNull();
    expect($newPendingLoi->approval_status)->toBe('pending');
    expect($newPendingLoi->file_name)->toBe('letter_of_intent_clear.png');

    // 5. Market Supervisor approves the revised LOI
    $approveResponse = $this->actingAs($this->supervisorUser)
        ->patch(route('market-supervisor.vendors.approve', $this->vendorUser->user_id), [
            'approval_status' => 'approved',
        ]);

    $approveResponse->assertRedirect();

    $this->vendor->refresh();
    expect($this->vendor->approval_status)->toBe('approved');
    expect($newPendingLoi->fresh()->approval_status)->toBe('approved');

    Notification::assertSentTo($this->vendorUser, LoiApprovedNotification::class);
});
