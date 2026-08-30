<?php

use App\Enums\UserRole;
use App\Models\Establishment;
use App\Models\RentalApplication;
use App\Models\Section;
use App\Models\Stall;
use App\Models\User;
use App\Models\Vendor;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->supervisor = User::factory()->create([
        'role' => UserRole::SUPERVISOR,
    ]);

    $this->establishment = Establishment::create([
        'name' => 'public_market',
    ]);

    $this->section = Section::create([
        'section_name' => 'Meat Section',
        'establishment_id' => $this->establishment->id,
    ]);

    $this->stall = Stall::create([
        'stall_number' => 'STALL-DASH-01',
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'status' => 'available',
        'rental_rate' => 2000.00,
    ]);
});

test('market supervisor can view dashboard with statistics and pending applications', function () {
    $vendorUser = User::factory()->create(['role' => UserRole::VENDOR]);
    $vendor = Vendor::factory()->create([
        'user_id' => $vendorUser->user_id,
        'approval_status' => 'approved',
    ]);

    RentalApplication::create([
        'vendor_id' => $vendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'application_status' => 'pending',
        'submitted_at' => now(),
    ]);

    $response = $this->actingAs($this->supervisor)->get(route('market-supervisor.dashboard'));

    $response->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Market-Supervisor/Dashboard')
            ->has('stats')
            ->has('pendingApplications', 1)
        );
});
