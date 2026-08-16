<?php

use App\Models\RentalApplication;
use App\Models\Stall;
use App\Models\StallRental;
use App\Models\User;
use App\Models\Vendor;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('biano (winning vendor) receives application_approved_pending_deposit status with deposit due details', function () {
    $bianoUser = User::factory()->create(['role' => 'vendor']);
    $bianoVendor = Vendor::factory()->create([
        'user_id' => $bianoUser->user_id,
        'first_name' => 'Biano',
        'approval_status' => 'approved',
    ]);

    $stall = Stall::factory()->create(['stall_number' => 'GYM-9']);

    // Application approved
    RentalApplication::create([
        'vendor_id' => $bianoVendor->vendor_id,
        'stall_id' => $stall->stall_id,
        'application_status' => 'approved',
    ]);

    // Stall rental pending deposit
    StallRental::create([
        'vendor_id' => $bianoVendor->vendor_id,
        'stall_id' => $stall->stall_id,
        'monthly_rent' => 1500,
        'total_amount' => 1500,
        'rental_status' => 'pending',
        'start_date' => now()->toDateString(),
        'end_date' => now()->addYear()->toDateString(),
        'security_deposit_due_at' => now()->addDays(5),
    ]);

    $this->actingAs($bianoUser)
        ->get('/vendor/dashboard')
        ->assertStatus(200)
        ->assertInertia(fn ($page) => $page
            ->component('Vendor/Dashboard')
            ->where('current_status', 'application_approved_pending_deposit')
            ->where('status_details.stall_number', 'GYM-9')
        );
});

test('danreb (unselected vendor) receives cancelled status with application details', function () {
    $danrebUser = User::factory()->create(['role' => 'vendor']);
    $danrebVendor = Vendor::factory()->create([
        'user_id' => $danrebUser->user_id,
        'first_name' => 'Danreb',
        'approval_status' => 'approved',
    ]);

    $stall = Stall::factory()->create(['stall_number' => 'GYM-9']);

    // Application cancelled because another vendor was selected
    RentalApplication::create([
        'vendor_id' => $danrebVendor->vendor_id,
        'stall_id' => $stall->stall_id,
        'application_status' => 'cancelled',
        'rejection_reason' => 'Another applicant was selected via raffle draw.',
    ]);

    $this->actingAs($danrebUser)
        ->get('/vendor/dashboard')
        ->assertStatus(200)
        ->assertInertia(fn ($page) => $page
            ->component('Vendor/Dashboard')
            ->where('current_status', 'cancelled')
            ->where('status_details.stall_number', 'GYM-9')
        );
});
