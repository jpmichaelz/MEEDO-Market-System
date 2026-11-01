<?php

use App\Enums\UserRole;
use App\Enums\VendorReviewStatus;
use App\Models\ActivityLog;
use App\Models\LetterOfIntent;
use App\Models\Staff;
use App\Models\User;
use App\Models\Vendor;
use App\Notifications\VendorApprovedAlert;
use App\Notifications\VendorReviewNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;

uses(RefreshDatabase::class);

beforeEach(function () {
    Notification::fake();
    Storage::fake('public');

    $this->supervisor = User::factory()->create([
        'role' => UserRole::SUPERVISOR,
        'username' => 'supervisor_carlos',
    ]);

    $this->staff = Staff::create([
        'user_id' => $this->supervisor->user_id,
        'first_name' => 'Carlos',
        'last_name' => 'Supervisor',
        'position' => 'Market Supervisor',
        'employment_status' => 'active',
    ]);

    $this->vendorUser = User::factory()->create([
        'role' => UserRole::VENDOR,
        'username' => 'vendor_elena',
    ]);

    $this->vendor = Vendor::factory()->create([
        'user_id' => $this->vendorUser->user_id,
        'first_name' => 'Elena',
        'last_name' => 'Reyes',
        'approval_status' => VendorReviewStatus::PENDING_PROFILE_REVIEW->value,
        'account_status' => 'inactive',
    ]);

    $this->loi = LetterOfIntent::create([
        'vendor_id' => $this->vendor->vendor_id,
        'file_name' => 'elena_loi_initial.jpg',
        'file_path' => 'letter-of-intent/elena_loi_initial.jpg',
        'file_size' => 15000,
        'approval_status' => 'pending',
    ]);
});

test('stepper order enforcement: Step 2 LOI actions are blocked before Step 1 Profile is approved', function () {
    // Attempt to approve LOI while still in Step 1 (pending_profile_review)
    $response = $this->actingAs($this->supervisor)
        ->postJson(route('market-supervisor.vendors.review.approve-loi', $this->vendor->vendor_id));

    $response->assertStatus(422)
        ->assertJsonValidationErrors(['step']);

    // Attempt to send back LOI while still in Step 1
    $response = $this->actingAs($this->supervisor)
        ->postJson(route('market-supervisor.vendors.review.send-back-loi', $this->vendor->vendor_id), [
            'notes' => 'Please fix signatures on the letter.',
        ]);

    $response->assertStatus(422)
        ->assertJsonValidationErrors(['step']);
});

test('Step 1: supervisor can approve profile and unlock Step 2 LOI review', function () {
    $response = $this->actingAs($this->supervisor)
        ->postJson(route('market-supervisor.vendors.review.approve-profile', $this->vendor->vendor_id), [
            'notes' => 'Profile details and documents verified.',
        ]);

    $response->assertSuccessful()
        ->assertJsonPath('success', true);

    $this->vendor->refresh();
    expect($this->vendor->approval_status)->toBe(VendorReviewStatus::PENDING_LOI_REVIEW->value);
    expect($this->vendor->supervisor_id)->toBe($this->supervisor->user_id);

    // Verify activity log entry
    $log = ActivityLog::where('subject_type', Vendor::class)
        ->where('subject_id', $this->vendor->vendor_id)
        ->where('action', 'approve_profile_step')
        ->first();

    expect($log)->not->toBeNull();
    expect($log->description)->toContain('approved Step 1 (Profile)');

    // Verify notification sent to vendor
    Notification::assertSentTo($this->vendorUser, VendorReviewNotification::class);
});

test('Step 1: supervisor can request profile changes with required note', function () {
    $response = $this->actingAs($this->supervisor)
        ->postJson(route('market-supervisor.vendors.review.send-back-profile', $this->vendor->vendor_id), [
            'notes' => 'Contact number is missing 1 digit. Please correct it.',
        ]);

    $response->assertSuccessful();

    $this->vendor->refresh();
    expect($this->vendor->approval_status)->toBe(VendorReviewStatus::PROFILE_CHANGES_REQUIRED->value);
    expect($this->vendor->rejection_reason)->toBe('Contact number is missing 1 digit. Please correct it.');

    // Activity log entry
    $log = ActivityLog::where('subject_type', Vendor::class)
        ->where('subject_id', $this->vendor->vendor_id)
        ->where('action', 'request_profile_changes')
        ->first();

    expect($log)->not->toBeNull();
    expect($log->description)->toContain('requested Step 1 profile changes');
});

test('Step 2: supervisor can send back LOI, keeping history and updating status to loi_revision_required', function () {
    // First, approve Step 1
    $this->vendor->update([
        'approval_status' => VendorReviewStatus::PENDING_LOI_REVIEW->value,
    ]);

    $response = $this->actingAs($this->supervisor)
        ->postJson(route('market-supervisor.vendors.review.send-back-loi', $this->vendor->vendor_id), [
            'notes' => 'The LOI is missing your signature and date.',
        ]);

    $response->assertSuccessful();

    $this->vendor->refresh();
    expect($this->vendor->approval_status)->toBe(VendorReviewStatus::LOI_REVISION_REQUIRED->value);
    expect($this->vendor->rejection_reason)->toBe('The LOI is missing your signature and date.');

    // Historical record is kept in letter_of_intent table
    $this->loi->refresh();
    expect($this->loi->approval_status)->toBe('rejected');
    expect($this->loi->reviewed_by)->toBe($this->staff->staff_id);

    // Activity log created
    $log = ActivityLog::where('subject_type', Vendor::class)
        ->where('subject_id', $this->vendor->vendor_id)
        ->where('action', 'request_loi_revision')
        ->first();

    expect($log)->not->toBeNull();
});

test('vendor in loi_revision_required can upload new LOI which returns status to pending_loi_review', function () {
    // Put vendor in LOI revision required state (Step 1 was already approved)
    $this->vendor->update([
        'approval_status' => VendorReviewStatus::LOI_REVISION_REQUIRED->value,
        'rejection_reason' => 'Please re-sign LOI',
    ]);
    $this->loi->update(['approval_status' => 'rejected']);

    $fakeFile = UploadedFile::fake()->image('revised_loi.jpg', 600, 600);

    $response = $this->actingAs($this->vendorUser->fresh())
        ->postJson(route('vendor.letter-of-intent.upload'), [
            'file' => $fakeFile,
        ]);

    $response->assertSuccessful();

    $this->vendor->refresh();
    // Review status returns to Step 2 (Pending LOI Review)
    expect($this->vendor->approval_status)->toBe(VendorReviewStatus::PENDING_LOI_REVIEW->value);
    expect($this->vendor->rejection_reason)->toBeNull();

    // Old LOI is STILL in database as rejected history
    expect(LetterOfIntent::where('loi_id', $this->loi->loi_id)->exists())->toBeTrue();
    // New LOI exists as pending
    expect(LetterOfIntent::where('vendor_id', $this->vendor->vendor_id)->where('approval_status', 'pending')->exists())->toBeTrue();
});

test('3rd LOI send-back caps attempts and transitions status to needs_in_person_visit', function () {
    $this->vendor->update([
        'approval_status' => VendorReviewStatus::PENDING_LOI_REVIEW->value,
    ]);

    // Create 2 previous rejected LOIs
    LetterOfIntent::create([
        'vendor_id' => $this->vendor->vendor_id,
        'file_name' => 'loi_attempt_1.jpg',
        'file_path' => 'letter-of-intent/loi_attempt_1.jpg',
        'file_size' => 1000,
        'approval_status' => 'rejected',
    ]);
    LetterOfIntent::create([
        'vendor_id' => $this->vendor->vendor_id,
        'file_name' => 'loi_attempt_2.jpg',
        'file_path' => 'letter-of-intent/loi_attempt_2.jpg',
        'file_size' => 1000,
        'approval_status' => 'rejected',
    ]);

    // Send back the current active LOI (attempt 3)
    $response = $this->actingAs($this->supervisor)
        ->postJson(route('market-supervisor.vendors.review.send-back-loi', $this->vendor->vendor_id), [
            'notes' => 'Repeated discrepancies. Please visit the MEEDO Office.',
        ]);

    $response->assertSuccessful();

    $this->vendor->refresh();
    expect($this->vendor->approval_status)->toBe(VendorReviewStatus::NEEDS_IN_PERSON_VISIT->value);

    // Online upload is now blocked for this vendor
    $fakeFile = UploadedFile::fake()->image('blocked_loi.jpg', 600, 600);
    $uploadResponse = $this->actingAs($this->vendorUser->fresh())
        ->postJson(route('vendor.letter-of-intent.upload'), [
            'file' => $fakeFile,
        ]);

    $uploadResponse->assertStatus(422)
        ->assertJsonPath('success', false);
});

test('supervisor can approve LOI which finalizes vendor activation when both steps complete', function () {
    // Put vendor in Step 2 (Profile approved)
    $this->vendor->update([
        'approval_status' => VendorReviewStatus::PENDING_LOI_REVIEW->value,
    ]);

    $response = $this->actingAs($this->supervisor)
        ->postJson(route('market-supervisor.vendors.review.approve-loi', $this->vendor->vendor_id));

    $response->assertSuccessful();

    $this->vendor->refresh();
    expect($this->vendor->approval_status)->toBe(VendorReviewStatus::APPROVED->value);
    expect($this->vendor->account_status)->toBe('active');
    expect($this->loi->fresh()->approval_status)->toBe('approved');

    // Activity log entry
    $log = ActivityLog::where('subject_type', Vendor::class)
        ->where('subject_id', $this->vendor->vendor_id)
        ->where('action', 'approve_loi_step')
        ->first();

    expect($log)->not->toBeNull();
    expect($log->description)->toContain('approved Step 2 (Letter of Intent) and finalized activation');

    // Notifications sent
    Notification::assertSentTo($this->vendorUser, VendorApprovedAlert::class);
});

test('supervisor can send back LOI for revision even if vendor was already approved', function () {
    $this->vendor->update([
        'approval_status' => VendorReviewStatus::APPROVED->value,
    ]);
    $this->loi->update([
        'approval_status' => 'approved',
    ]);

    $response = $this->actingAs($this->supervisor)
        ->postJson(route('market-supervisor.vendors.review.send-back-loi', $this->vendor->vendor_id), [
            'notes' => 'Please provide a clearer copy with valid notarization.',
        ]);

    $response->assertSuccessful();

    $this->vendor->refresh();
    expect($this->vendor->approval_status)->toBe(VendorReviewStatus::LOI_REVISION_REQUIRED->value);
    expect($this->vendor->rejection_reason)->toBe('Please provide a clearer copy with valid notarization.');

    // Vendor is now redirected away from dashboard to pending-approval
    $dashboardResponse = $this->actingAs($this->vendorUser)
        ->get(route('vendor.dashboard'));

    $dashboardResponse->assertRedirect(route('vendor.pending-approval'));
});

test('authorization: non-supervisors cannot review or approve vendor steps', function () {
    $regularUser = User::factory()->create([
        'role' => UserRole::VENDOR,
        'username' => 'another_vendor',
    ]);

    $this->actingAs($regularUser)
        ->postJson(route('market-supervisor.vendors.review.approve-profile', $this->vendor->vendor_id))
        ->assertForbidden();

    $this->actingAs($regularUser)
        ->postJson(route('market-supervisor.vendors.review.send-back-profile', $this->vendor->vendor_id), [
            'notes' => 'Unauthorized notes',
        ])
        ->assertForbidden();

    $this->actingAs($regularUser)
        ->postJson(route('market-supervisor.vendors.review.approve-loi', $this->vendor->vendor_id))
        ->assertForbidden();
});
