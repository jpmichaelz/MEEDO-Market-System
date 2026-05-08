<?php

use App\Models\Establishment;
use App\Models\Section;
use App\Models\Stall;
use App\Models\User;

test('can get occupied stalls', function () {
    // Create authenticated user
    $user = User::factory()->create(['role' => 'market_supervisor']);
    $this->actingAs($user);

    // Create test data
    $section = Section::factory()->create();
    $stall = Stall::factory()->create([
        'section_id' => $section->section_id,
        'stall_number' => 'GYM-001',
        'establishment' => 'public_gymnasium',
        'status' => 'available',
    ]);

    $response = $this->get('/api/stalls/occupied');

    $response->assertStatus(200);
});

test('can get stall by svg_cell_id', function () {
    // Create authenticated user
    $user = User::factory()->create(['role' => 'market_supervisor']);
    $this->actingAs($user);

    // Create test data
    $section = Section::factory()->create();
    $stall = Stall::factory()->create([
        'section_id' => $section->section_id,
        'stall_number' => 'GYM-001',
        'establishment' => 'public_gymnasium',
        'status' => 'available',
        'svg_cell_id' => 'gym_1',
    ]);

    $response = $this->get('/api/stalls/by-svg-cell/gym_1?establishment=public_gymnasium');

    $response->assertStatus(200)
        ->assertJsonStructure([
            'id',
            'stall_number',
            'status',
            'vendor',
            'vendor_user_id',
            'rental_rate',
            'establishment',
            'svg_cell_id',
            'section_id',
        ]);
});

test('returns 404 for non-existent stall', function () {
    // Create authenticated user
    $user = User::factory()->create(['role' => 'market_supervisor']);
    $this->actingAs($user);

    $response = $this->get('/api/stalls/by-svg-cell/gym_999?establishment=public_gymnasium');

    $response->assertStatus(404);
});

test('can create new stall', function () {
    // Create authenticated user
    $user = User::factory()->create(['role' => 'market_supervisor']);
    $this->actingAs($user);

    // Disable CSRF middleware for API testing
    $this->withoutMiddleware(\App\Http\Middleware\VerifyCsrfToken::class);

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

    $response = $this->post('/api/stalls', $stallData);

    $response->assertStatus(201)
        ->assertJsonStructure([
            'id',
            'stall_number',
            'status',
            'vendor',
            'vendor_user_id',
            'rental_rate',
            'establishment',
            'svg_cell_id',
            'section_id',
        ]);

    $this->assertDatabaseHas('stalls', [
        'stall_number' => 'GYM-002',
        'establishment' => 'public_gymnasium',
        'rental_rate' => 1500.00,
    ]);
});

test('can update existing stall', function () {
    // Create authenticated user
    $user = User::factory()->create(['role' => 'market_supervisor']);
    $this->actingAs($user);

    // Disable CSRF middleware for API testing
    $this->withoutMiddleware(\App\Http\Middleware\VerifyCsrfToken::class);

    $section = Section::factory()->create();
    $establishment = Establishment::factory()->create(['name' => 'public_gymnasium']);
    $stall = Stall::factory()->create([
        'section_id' => $section->section_id,
        'stall_number' => 'GYM-001',
        'establishment' => 'public_gymnasium',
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

    $response = $this->put("/api/stalls/{$stall->stall_id}", $updateData);

    $response->assertStatus(200)
        ->assertJsonStructure([
            'id',
            'stall_number',
            'status',
            'vendor',
            'vendor_user_id',
            'rental_rate',
            'establishment',
            'svg_cell_id',
            'section_id',
        ]);

    $this->assertDatabaseHas('stalls', [
        'stall_id' => $stall->stall_id,
        'status' => 'maintenance',
        'rental_rate' => 1200.00,
    ]);
});

test('validates stall creation data', function () {
    // Create authenticated user
    $user = User::factory()->create(['role' => 'market_supervisor']);
    $this->actingAs($user);

    // Disable CSRF middleware for API testing
    $this->withoutMiddleware(\App\Http\Middleware\VerifyCsrfToken::class);

    $response = $this->post('/api/stalls', [
        'stall_number' => '',
        'status' => 'invalid_status',
        'rental_rate' => -100,
        'establishment' => 'invalid_establishment',
    ], ['Accept' => 'application/json']);

    $response->assertStatus(422);
});
