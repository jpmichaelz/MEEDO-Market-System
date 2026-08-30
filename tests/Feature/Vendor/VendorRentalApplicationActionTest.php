<?php

use App\Models\Establishment;
use App\Models\RentalApplication;
use App\Models\Section;
use App\Models\Stall;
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
