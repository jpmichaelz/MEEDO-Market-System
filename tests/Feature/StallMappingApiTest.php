<?php

use App\Models\Establishment;
use App\Models\RentalApplication;
use App\Models\RentalPayment;
use App\Models\Section;
use App\Models\Stall;
use App\Models\StallRental;
use App\Models\User;
use App\Models\Vendor;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\assertDatabaseHas;
use function Pest\Laravel\get;
use function Pest\Laravel\post;
use function Pest\Laravel\put;

test('can get occupied stalls', function () {
    // Create authenticated user
    $user = User::factory()->create(['role' => 'market_supervisor']);
    actingAs($user);

    // Create test data
    $section = Section::factory()->create();
    $establishment = Establishment::factory()->create(['name' => 'public_gymnasium']);

    // Create an occupied stall
    $stall = Stall::factory()->create([
        'section_id' => $section->section_id,
        'stall_number' => 'GYM-001',
        'establishment_id' => $establishment->id,
        'status' => 'occupied',
        'svg_cell_id' => 'cell-1',
    ]);

    $response = get('/api/stalls/occupied');

    $response->assertStatus(200)
        ->assertJsonCount(1)
        ->assertJsonPath('0.stall_number', 'GYM-001');
});

test('can get stall by svg_cell_id', function () {
    // Create authenticated user
    $user = User::factory()->create(['role' => 'market_supervisor']);
    actingAs($user);

    // Create test data
    $section = Section::factory()->create();
    $establishment = Establishment::factory()->create(['name' => 'public_gymnasium']);
    $stall = Stall::factory()->create([
        'section_id' => $section->section_id,
        'stall_number' => 'GYM-001',
        'establishment_id' => $establishment->id,
        'status' => 'available',
        'svg_cell_id' => 'gym_1',
    ]);

    $response = get('/api/stalls/by-svg-cell/gym_1?establishment=public_gymnasium');

    $response->assertStatus(200)
        ->assertJsonPath('stall_number', 'GYM-001')
        ->assertJsonPath('establishment', 'public_gymnasium');
});

test('returns 404 for non-existent stall', function () {
    // Create authenticated user
    $user = User::factory()->create(['role' => 'market_supervisor']);
    actingAs($user);

    $response = get('/api/stalls/by-svg-cell/gym_999?establishment=public_gymnasium');

    $response->assertStatus(404);
});

test('can create new stall', function () {
    // Create authenticated user
    $user = User::factory()->create(['role' => 'market_supervisor']);
    actingAs($user);

    $section = Section::factory()->create();
    $establishment = Establishment::factory()->create(['name' => 'public_gymnasium']);

    $stallData = [
        'stall_number' => 'GYM-002',
        'status' => 'available',
        'rental_rate' => 1500.00,
        'establishment' => 'public_gymnasium',
        'svg_cell_id' => 'gym_2',
        'section_id' => $section->section_id,
    ];

    $response = post('/api/stalls', $stallData);

    $response->assertStatus(201)
        ->assertJsonPath('stall_number', 'GYM-002')
        ->assertJsonPath('establishment', 'public_gymnasium');

    assertDatabaseHas('stalls', [
        'stall_number' => 'GYM-002',
        'establishment_id' => $establishment->id,
        'rental_rate' => 1500.00,
    ]);
});

test('can update existing stall', function () {
    // Create authenticated user
    $user = User::factory()->create(['role' => 'market_supervisor']);
    actingAs($user);

    $section = Section::factory()->create();
    $establishment = Establishment::factory()->create(['name' => 'public_gymnasium']);
    $stall = Stall::factory()->create([
        'section_id' => $section->section_id,
        'stall_number' => 'GYM-001',
        'establishment_id' => $establishment->id,
        'status' => 'available',
        'rental_rate' => 1000.00,
    ]);

    // Refresh model to ensure we have latest data
    $stall->refresh();

    $updateData = [
        'stall_number' => 'GYM-001',
        'status' => 'maintenance',
        'rental_rate' => 1200.00,
        'establishment' => 'public_gymnasium',
        'section_id' => $section->section_id,
    ];

    $response = put("/api/stalls/{$stall->stall_id}", $updateData);

    $response->assertStatus(200)
        ->assertJsonPath('stall_number', 'GYM-001')
        ->assertJsonPath('status', 'maintenance');

    assertDatabaseHas('stalls', [
        'stall_id' => $stall->stall_id,
        'status' => 'maintenance',
        'rental_rate' => 1200.00,
    ]);
});

test('validates stall creation data', function () {
    // Create authenticated user
    $user = User::factory()->create(['role' => 'market_supervisor']);
    actingAs($user);

    $response = post('/api/stalls', [
        'stall_number' => '',
        'status' => 'invalid_status',
        'rental_rate' => -100,
        'establishment' => 'invalid_establishment',
    ], ['Accept' => 'application/json']);

    $response->assertStatus(422);
});

test('market supervisor can get vendor payment details efficiently via stall mapping endpoint', function () {
    $supervisor = User::factory()->create(['role' => 'market_supervisor']);
    actingAs($supervisor);

    $vendorUser = User::factory()->create(['role' => 'vendor']);
    $vendor = Vendor::factory()->approved()->create([
        'user_id' => $vendorUser->user_id,
        'first_name' => 'Juan',
        'last_name' => 'Dela Cruz',
    ]);

    $section = Section::factory()->create();
    $establishment = Establishment::factory()->create();
    $stall = Stall::factory()->create([
        'section_id' => $section->section_id,
        'establishment_id' => $establishment->id,
        'status' => 'occupied',
    ]);

    \App\Models\RentalApplication::create([
        'vendor_id' => $vendor->vendor_id,
        'stall_id' => $stall->stall_id,
        'application_status' => 'approved',
        'submitted_at' => now(),
    ]);

    $rental = StallRental::create([
        'vendor_id' => $vendor->vendor_id,
        'stall_id' => $stall->stall_id,
        'start_date' => now()->subMonth(),
        'end_date' => now()->addMonths(11),
        'rental_status' => 'active',
        'monthly_rent' => 1500,
        'total_amount' => 18000,
    ]);

    $payment = \App\Models\RentalPayment::create([
        'rental_id' => $rental->rental_id,
        'or_number' => 'REF-12345',
        'amount' => 1500.00,
        'payment_method' => 'cash',
        'status' => \App\Enums\RentalPaymentStatus::COMPLETED,
        'payment_date' => now(),
    ]);

    $response = get(route('market-supervisor.stall-mapping.vendor-payment', ['userId' => $vendorUser->user_id]));

    $response->assertStatus(200)
        ->assertJsonPath('vendor_id', $vendor->vendor_id)
        ->assertJsonPath('reference_number', 'REF-12345')
        ->assertJsonPath('vendor.first_name', 'Juan');
});

