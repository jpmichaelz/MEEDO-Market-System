<?php

use App\Enums\UserRole;
use App\Models\LetterOfIntent;
use App\Models\Staff;
use App\Models\Stall;
use App\Models\StallRental;
use App\Models\User;
use App\Models\Vendor;
use App\Notifications\LoiApprovedNotification;
use App\Notifications\VendorRejectedAlert;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;

uses(RefreshDatabase::class);

beforeEach(function () {
    Notification::fake();

    $this->supervisor = User::factory()->create([
        'role' => UserRole::SUPERVISOR,
        'username' => 'supervisor_alex',
    ]);

    $this->staff = Staff::create([
        'user_id' => $this->supervisor->user_id,
        'first_name' => 'Alex',
        'last_name' => 'Supervisor',
        'position' => 'Market Supervisor',
        'employment_status' => 'active',
    ]);

    $this->vendorUser = User::factory()->create([
        'role' => UserRole::VENDOR,
        'username' => 'vendor_maria',
    ]);

    $this->vendor = Vendor::factory()->create([
        'user_id' => $this->vendorUser->user_id,
        'first_name' => 'Maria',
        'last_name' => 'Santos',
        'approval_status' => 'pending',
        'account_status' => 'active',
    ]);
});

test('market supervisor can view manage vendors index page', function () {
    $response = $this->actingAs($this->supervisor)->get(route('market-supervisor.manage-vendors.index'));

    $response->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Market-Supervisor/Manage-vendors/Index')
            ->has('initialVendors')
        );
});

test('market supervisor can view vendor details profile via json and web', function () {
    $responseJson = $this->actingAs($this->supervisor)->getJson(route('market-supervisor.manage-vendors.show', $this->vendorUser->user_id));

    $responseJson->assertSuccessful()
        ->assertJsonPath('vendor_first_name', 'Maria')
        ->assertJsonPath('vendor_last_name', 'Santos');

    $responseWeb = $this->actingAs($this->supervisor)->get(route('market-supervisor.manage-vendors.show', $this->vendorUser->user_id));
    $responseWeb->assertRedirect(route('market-supervisor.manage-vendors.index', ['viewVendorId' => $this->vendorUser->user_id]));
});

test('market supervisor can approve vendor LOI and trigger approval notification', function () {
    $loi = LetterOfIntent::create([
        'vendor_id' => $this->vendor->vendor_id,
        'file_name' => 'maria_loi.jpg',
        'file_path' => 'letter-of-intent/maria_loi.jpg',
        'file_size' => 12000,
        'approval_status' => 'pending',
    ]);

    $response = $this->actingAs($this->supervisor)
        ->patch(route('market-supervisor.vendors.approve', $this->vendorUser->user_id), [
            'approval_status' => 'approved',
        ]);

    $response->assertRedirect();

    $this->vendor->refresh();
    expect($this->vendor->approval_status)->toBe('approved');
    expect($loi->fresh()->reviewed_by)->toBe($this->staff->staff_id);

    Notification::assertSentTo($this->vendorUser, LoiApprovedNotification::class);
});

test('market supervisor can reject vendor LOI with reason', function () {
    $loi = LetterOfIntent::create([
        'vendor_id' => $this->vendor->vendor_id,
        'file_name' => 'maria_loi.jpg',
        'file_path' => 'letter-of-intent/maria_loi.jpg',
        'file_size' => 12000,
        'approval_status' => 'pending',
    ]);

    $response = $this->actingAs($this->supervisor)
        ->patchJson(route('market-supervisor.vendors.reject', $this->vendorUser->user_id), [
            'loi_id' => $loi->loi_id,
            'rejection_reason' => 'Signatures missing on page 2.',
        ]);

    $response->assertSuccessful()
        ->assertJson([
            'success' => true,
            'message' => 'Letter of intent rejected successfully',
        ]);

    $this->vendor->refresh();
    expect($this->vendor->approval_status)->toBe('rejected');
    expect($this->vendor->rejection_reason)->toBe('Signatures missing on page 2.');
    expect($loi->fresh()->approval_status)->toBe('rejected');
    expect($loi->fresh()->reviewed_by)->toBe($this->staff->staff_id);

    Notification::assertSentTo($this->vendorUser, VendorRejectedAlert::class);
});

test('market supervisor cannot reject vendor LOI without a valid reason', function () {
    $loi = LetterOfIntent::create([
        'vendor_id' => $this->vendor->vendor_id,
        'file_name' => 'maria_loi.jpg',
        'file_path' => 'letter-of-intent/maria_loi.jpg',
        'file_size' => 12000,
        'approval_status' => 'pending',
    ]);

    $response = $this->actingAs($this->supervisor)
        ->patchJson(route('market-supervisor.vendors.reject', $this->vendorUser->user_id), [
            'loi_id' => $loi->loi_id,
            'rejection_reason' => '',
        ]);

    $response->assertStatus(422)
        ->assertJsonValidationErrors(['rejection_reason']);

    $this->vendor->refresh();
    expect($this->vendor->approval_status)->toBe('pending');
});

test('market supervisor can view vendor rent bills', function () {
    $response = $this->actingAs($this->supervisor)
        ->get(route('market-supervisor.manage-vendors.rent-bills', $this->vendor->vendor_id));

    $response->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Market-Supervisor/Manage-vendors/VendorRentBills')
            ->where('vendor.vendor_id', $this->vendor->vendor_id)
            ->has('summary')
        );
});

test('market supervisor can delete an unapproved vendor', function () {
    $response = $this->actingAs($this->supervisor)
        ->delete(route('market-supervisor.vendors.destroy', $this->vendorUser->user_id));

    $response->assertRedirect();

    $this->assertSoftDeleted('vendors', [
        'vendor_id' => $this->vendor->vendor_id,
    ]);
});

test('market supervisor cannot archive vendor who holds active stall rental', function () {
    $stall = Stall::factory()->create(['status' => 'occupied']);
    StallRental::create([
        'vendor_id' => $this->vendor->vendor_id,
        'stall_id' => $stall->stall_id,
        'rental_status' => 'active',
        'start_date' => now()->toDateString(),
        'end_date' => now()->addMonth()->toDateString(),
        'monthly_rent' => 1500,
        'total_amount' => 1500,
    ]);

    $response = $this->actingAs($this->supervisor)
        ->deleteJson(route('market-supervisor.vendors.destroy', $this->vendorUser->user_id));

    $response->assertStatus(422)
        ->assertJson([
            'success' => false,
            'message' => 'Cannot archive vendor while they hold active or reserved stalls. Please process a contract termination first.',
        ]);

    $this->assertDatabaseHas('vendors', [
        'vendor_id' => $this->vendor->vendor_id,
        'deleted_at' => null,
    ]);
});

test('market supervisor cannot permanently delete vendor who holds active stall rental', function () {
    $stall = Stall::factory()->create(['status' => 'occupied']);
    StallRental::create([
        'vendor_id' => $this->vendor->vendor_id,
        'stall_id' => $stall->stall_id,
        'rental_status' => 'active',
        'start_date' => now()->toDateString(),
        'end_date' => now()->addMonth()->toDateString(),
        'monthly_rent' => 1500,
        'total_amount' => 1500,
    ]);

    $response = $this->actingAs($this->supervisor)
        ->deleteJson(route('market-supervisor.vendors.force-delete', $this->vendorUser->user_id));

    $response->assertStatus(422)
        ->assertJson([
            'success' => false,
            'message' => 'Cannot permanently delete vendor while they hold active or reserved stalls. Please process a contract termination first.',
        ]);

    $this->assertDatabaseHas('vendors', [
        'vendor_id' => $this->vendor->vendor_id,
    ]);
});
