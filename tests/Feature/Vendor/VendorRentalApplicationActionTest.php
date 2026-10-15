<?php

use App\Models\Establishment;
use App\Models\RentalApplication;
use App\Models\Section;
use App\Models\Stall;
use App\Models\StallRental;
use App\Models\User;
use App\Models\Vendor;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->establishment = Establishment::create([
        'name' => 'public_market',
    ]);

    $this->section = Section::create([
        'section_name' => 'General Merchandise',
        'establishment_id' => $this->establishment->id,
    ]);

    $this->stall = Stall::create([
        'stall_number' => 'STALL-APP-01',
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'status' => 'available',
        'rental_rate' => 1500.00,
    ]);

    $this->vendorUser = User::factory()->create([
        'role' => 'vendor',
    ]);

    $this->vendor = Vendor::factory()->create([
        'user_id' => $this->vendorUser->user_id,
        'approval_status' => 'approved',
        'account_status' => 'active',
    ]);
});

test('vendor can view rental application form page with available stalls and applications', function () {
    RentalApplication::create([
        'vendor_id' => $this->vendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'application_status' => 'pending',
        'submitted_at' => now(),
    ]);

    $response = $this->actingAs($this->vendorUser)->get(route('vendor.rental-application.index'));

    $response->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Vendor/RentalApplicationForm/index')
            ->has('vendorData')
            ->has('stalls')
            ->has('applications', 1)
        );
});

test('vendor can delete their pending rental application', function () {
    $application = RentalApplication::create([
        'vendor_id' => $this->vendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'application_status' => 'pending',
        'submitted_at' => now(),
    ]);

    $response = $this->actingAs($this->vendorUser)
        ->deleteJson(route('vendor.rental-application.destroy', $application->application_id));

    $response->assertSuccessful()
        ->assertJson([
            'success' => true,
            'message' => 'Rental application deleted successfully.',
        ]);

    $this->assertDatabaseMissing('rental_applications', [
        'application_id' => $application->application_id,
    ]);
});

test('vendor cannot delete another vendor rental application', function () {
    $otherUser = User::factory()->create(['role' => 'vendor']);
    $otherVendor = Vendor::factory()->create([
        'user_id' => $otherUser->user_id,
        'approval_status' => 'approved',
    ]);

    $otherApplication = RentalApplication::create([
        'vendor_id' => $otherVendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'application_status' => 'pending',
        'submitted_at' => now(),
    ]);

    $response = $this->actingAs($this->vendorUser)
        ->deleteJson(route('vendor.rental-application.destroy', $otherApplication->application_id));

    $response->assertNotFound()
        ->assertJson([
            'success' => false,
            'message' => 'Rental application not found or you do not have permission to delete it.',
        ]);

    $this->assertDatabaseHas('rental_applications', [
        'application_id' => $otherApplication->application_id,
    ]);
});

test('vendor cannot delete an approved rental application', function () {
    $approvedApplication = RentalApplication::create([
        'vendor_id' => $this->vendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'application_status' => 'approved',
        'submitted_at' => now(),
    ]);

    $response = $this->actingAs($this->vendorUser)
        ->deleteJson(route('vendor.rental-application.destroy', $approvedApplication->application_id));

    $response->assertStatus(422)
        ->assertJson([
            'success' => false,
            'message' => 'Cannot delete application that is active, under review, or approved.',
        ]);

    $this->assertDatabaseHas('rental_applications', [
        'application_id' => $approvedApplication->application_id,
    ]);
});

test('vendor can submit multiple applications up to the cap of 3', function () {
    $stall2 = Stall::create([
        'stall_number' => 'STALL-APP-02',
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'status' => 'available',
        'rental_rate' => 1500.00,
    ]);

    $stall3 = Stall::create([
        'stall_number' => 'STALL-APP-03',
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'status' => 'available',
        'rental_rate' => 1500.00,
    ]);

    $payload = [
        'name' => 'Juan Dela Cruz',
        'address' => 'Balingasag, Misamis Oriental',
        'birthdate' => '1990-01-01',
        'sex' => 'Male',
        'residence' => 'Balingasag',
        'civilStatus' => 'Single',
        'occupation' => 'Vendor',
        'annualGrossIncome' => 150000,
        'contact_number' => '09123456789',
    ];

    // Submit 1st application
    $res1 = $this->actingAs($this->vendorUser)->postJson(
        route('vendor.rental-application.store'),
        array_merge($payload, ['selectedStall' => (string) $this->stall->stall_id])
    );
    $res1->assertSuccessful();

    // Submit 2nd application
    $res2 = $this->actingAs($this->vendorUser)->postJson(
        route('vendor.rental-application.store'),
        array_merge($payload, ['selectedStall' => (string) $stall2->stall_id])
    );
    $res2->assertSuccessful();

    // Submit 3rd application
    $res3 = $this->actingAs($this->vendorUser)->postJson(
        route('vendor.rental-application.store'),
        array_merge($payload, ['selectedStall' => (string) $stall3->stall_id])
    );
    $res3->assertSuccessful();

    expect(RentalApplication::where('vendor_id', $this->vendor->vendor_id)->count())->toBe(3);
});

test('vendor is blocked from submitting a 4th pending application when 3 are already pending', function () {
    $stall2 = Stall::create([
        'stall_number' => 'STALL-APP-02',
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'status' => 'available',
        'rental_rate' => 1500.00,
    ]);

    $stall3 = Stall::create([
        'stall_number' => 'STALL-APP-03',
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'status' => 'available',
        'rental_rate' => 1500.00,
    ]);

    $stall4 = Stall::create([
        'stall_number' => 'STALL-APP-04',
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'status' => 'available',
        'rental_rate' => 1500.00,
    ]);

    // Create 3 existing pending applications
    RentalApplication::create([
        'vendor_id' => $this->vendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'application_status' => 'pending',
        'submitted_at' => now(),
    ]);
    RentalApplication::create([
        'vendor_id' => $this->vendor->vendor_id,
        'stall_id' => $stall2->stall_id,
        'application_status' => 'pending',
        'submitted_at' => now(),
    ]);
    RentalApplication::create([
        'vendor_id' => $this->vendor->vendor_id,
        'stall_id' => $stall3->stall_id,
        'application_status' => 'under_review',
        'submitted_at' => now(),
    ]);

    $payload = [
        'name' => 'Juan Dela Cruz',
        'address' => 'Balingasag, Misamis Oriental',
        'birthdate' => '1990-01-01',
        'sex' => 'Male',
        'residence' => 'Balingasag',
        'civilStatus' => 'Single',
        'occupation' => 'Vendor',
        'annualGrossIncome' => 150000,
        'contact_number' => '09123456789',
        'selectedStall' => (string) $stall4->stall_id,
    ];

    $response = $this->actingAs($this->vendorUser)->postJson(
        route('vendor.rental-application.store'),
        $payload
    );

    // Blocked by request validator (422) or controller lock (409) with friendly error
    expect($response->status())->toBeIn([409, 422]);
    expect(json_encode($response->json()))->toContain('maximum limit of 3 pending applications');
});

test('vendor is blocked from submitting an application if they have an approved stall waiting for security deposit', function () {
    // Vendor has an approved stall reservation waiting for deposit
    StallRental::create([
        'vendor_id' => $this->vendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'intended_start_date' => '2026-09-01',
        'start_date' => '2026-09-01',
        'end_date' => '2026-10-01',
        'rental_status' => 'pending',
        'security_deposit_due_at' => null,
        'monthly_rent' => 1500.00,
        'total_amount' => 1500.00,
        'current_balance' => 1500.00,
    ]);

    $stall2 = Stall::create([
        'stall_number' => 'STALL-APP-02',
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'status' => 'available',
        'rental_rate' => 1500.00,
    ]);

    $payload = [
        'name' => 'Juan Dela Cruz',
        'address' => 'Balingasag, Misamis Oriental',
        'birthdate' => '1990-01-01',
        'sex' => 'Male',
        'residence' => 'Balingasag',
        'civilStatus' => 'Single',
        'occupation' => 'Vendor',
        'annualGrossIncome' => 150000,
        'contact_number' => '09123456789',
        'selectedStall' => (string) $stall2->stall_id,
    ];

    $response = $this->actingAs($this->vendorUser)->postJson(
        route('vendor.rental-application.store'),
        $payload
    );

    // Blocked with custom error message
    expect($response->status())->toBeIn([409, 422]);
    expect(json_encode($response->json()))->toContain('awaiting security deposit payment');
});

test('rental application requires residence, civilStatus, and annualGrossIncome with specific 422 errors', function () {
    $payload = [
        'name' => 'Juan Dela Cruz',
        'address' => 'Balingasag, Misamis Oriental',
        'birthdate' => '1990-01-01',
        'sex' => 'Male',
        'occupation' => 'Vendor',
        'contact_number' => '09123456789',
        'selectedStall' => (string) $this->stall->stall_id,
        // residence, civilStatus, annualGrossIncome omitted
    ];

    $response = $this->actingAs($this->vendorUser)->postJson(
        route('vendor.rental-application.store'),
        $payload
    );

    $response->assertStatus(422)
        ->assertJsonValidationErrors(['residence', 'civilStatus', 'annualGrossIncome']);
});

test('vendor page visit provides csrf_token in shared inertia props', function () {
    $this->actingAs($this->vendorUser)
        ->get(route('vendor.dashboard'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->has('csrf_token')
        );
});
