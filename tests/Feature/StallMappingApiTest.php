<?php

use App\Enums\UserRole;
use App\Models\Establishment;
use App\Models\Section;
use App\Models\Stall;
use App\Models\User;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\assertDatabaseHas;
use function Pest\Laravel\get;
use function Pest\Laravel\post;
use function Pest\Laravel\put;

// Helper to add JSON headers
function jsonHeaders(): array
{
    return ['Accept' => 'application/json'];
}

// ============================================================
// MARKET SUPERVISOR API TESTS
// ============================================================

test('can get occupied stalls', function () {
    $user = User::factory()->create(['role' => UserRole::SUPERVISOR]);
    actingAs($user);

    $section = Section::factory()->create();
    $establishment = Establishment::factory()->create(['name' => 'public_gymnasium']);

    Stall::factory()->create([
        'section_id' => $section->section_id,
        'stall_number' => 'GYM-001',
        'establishment_id' => $establishment->id,
        'status' => 'occupied',
        'svg_cell_id' => 'cell-1',
    ]);

    $response = get('/api/stalls/occupied', [], jsonHeaders());

    $response->assertStatus(200)
        ->assertJsonCount(1)
        ->assertJsonPath('0.stall_number', 'GYM-001');
});

test('can get stall by svg_cell_id', function () {
    $user = User::factory()->create(['role' => UserRole::SUPERVISOR]);
    actingAs($user);

    $section = Section::factory()->create();
    $establishment = Establishment::factory()->create(['name' => 'public_gymnasium']);
    Stall::factory()->create([
        'section_id' => $section->section_id,
        'stall_number' => 'GYM-001',
        'establishment_id' => $establishment->id,
        'status' => 'available',
        'svg_cell_id' => 'gym_1',
    ]);

    $response = get('/api/stalls/by-svg-cell/gym_1?establishment=public_gymnasium', [], jsonHeaders());

    $response->assertStatus(200)
        ->assertJsonPath('stall_number', 'GYM-001')
        ->assertJsonPath('establishment', 'public_gymnasium');
});

test('returns 404 for non-existent stall by svg_cell_id', function () {
    $user = User::factory()->create(['role' => UserRole::SUPERVISOR]);
    actingAs($user);

    $response = get('/api/stalls/by-svg-cell/gym_999?establishment=public_gymnasium', [], jsonHeaders());

    $response->assertStatus(404);
});

test('can check stall availability', function () {
    $user = User::factory()->create(['role' => UserRole::SUPERVISOR]);
    actingAs($user);

    $section = Section::factory()->create();
    $establishment = Establishment::factory()->create(['name' => 'public_gymnasium']);
    $stall = Stall::factory()->create([
        'section_id' => $section->section_id,
        'stall_number' => 'GYM-001',
        'establishment_id' => $establishment->id,
        'status' => 'available',
    ]);

    $response = get("/api/stalls/{$stall->stall_id}/availability", [], jsonHeaders());

    $response->assertStatus(200)
        ->assertJsonPath('available', true)
        ->assertJsonPath('stall_number', 'GYM-001');
});

test('can check occupied stall availability', function () {
    $user = User::factory()->create(['role' => UserRole::SUPERVISOR]);
    actingAs($user);

    $section = Section::factory()->create();
    $establishment = Establishment::factory()->create(['name' => 'public_gymnasium']);
    $stall = Stall::factory()->create([
        'section_id' => $section->section_id,
        'stall_number' => 'GYM-001',
        'establishment_id' => $establishment->id,
        'status' => 'occupied',
    ]);

    $response = get("/api/stalls/{$stall->stall_id}/availability", [], jsonHeaders());

    $response->assertStatus(200)
        ->assertJsonPath('available', false);
});

test('returns 404 when checking availability of non-existent stall', function () {
    $user = User::factory()->create(['role' => UserRole::SUPERVISOR]);
    actingAs($user);

    $response = get('/api/stalls/999/availability', [], jsonHeaders());

    $response->assertStatus(404);
});

test('can create new stall', function () {
    $user = User::factory()->create(['role' => UserRole::SUPERVISOR]);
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

    $response = post('/api/stalls', $stallData, jsonHeaders());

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
    $user = User::factory()->create(['role' => UserRole::SUPERVISOR]);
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

    $updateData = [
        'stall_number' => 'GYM-001',
        'status' => 'maintenance',
        'rental_rate' => 1200.00,
        'establishment' => 'public_gymnasium',
        'section_id' => $section->section_id,
    ];

    $response = put("/api/stalls/{$stall->stall_id}", $updateData, jsonHeaders());

    $response->assertStatus(200)
        ->assertJsonPath('stall_number', 'GYM-001')
        ->assertJsonPath('status', 'maintenance');

    assertDatabaseHas('stalls', [
        'stall_id' => $stall->stall_id,
        'status' => 'maintenance',
        'rental_rate' => 1200.00,
    ]);
});

test('can bulk update stalls', function () {
    $user = User::factory()->create(['role' => UserRole::SUPERVISOR]);
    actingAs($user);

    $section = Section::factory()->create(['section_id' => 4]);
    $establishment = Establishment::factory()->create(['name' => 'public_gymnasium']);

    $stall1 = Stall::factory()->create([
        'section_id' => $section->section_id,
        'establishment_id' => $establishment->id,
        'status' => 'available',
        'svg_cell_id' => 'test-cell-1',
    ]);

    $stall2 = Stall::factory()->create([
        'section_id' => $section->section_id,
        'establishment_id' => $establishment->id,
        'status' => 'available',
        'svg_cell_id' => 'test-cell-2',
    ]);

    $response = put('/api/stalls/bulk-update', [
        'stall_ids' => [$stall1->svg_cell_id, $stall2->svg_cell_id],
        'updates' => [
            'status' => 'maintenance',
            'establishment' => $establishment->name,
        ],
    ], jsonHeaders());

    // dd($response->json());
    $response->assertStatus(200)
        ->assertJsonPath('updated_count', 2);

    assertDatabaseHas('stalls', ['stall_id' => $stall1->stall_id, 'status' => 'maintenance']);
    assertDatabaseHas('stalls', ['stall_id' => $stall2->stall_id, 'status' => 'maintenance']);
});

test('validates stall creation data', function () {
    $user = User::factory()->create(['role' => UserRole::SUPERVISOR]);
    actingAs($user);

    $response = post('/api/stalls', [
        'stall_number' => '',
        'status' => 'invalid_status',
        'rental_rate' => -100,
        'establishment' => 'invalid_establishment',
    ], jsonHeaders());

    $response->assertStatus(422);
});

// ============================================================
// VENDOR API TESTS
// ============================================================

test('vendor can get establishments', function () {
    $vendor = User::factory()->create(['role' => UserRole::VENDOR]);
    actingAs($vendor);

    Establishment::factory()->create(['name' => 'public_market']);
    Establishment::factory()->create(['name' => 'public_gymnasium']);

    $response = get('/api/vendor/establishments', [], jsonHeaders());

    $response->assertStatus(200)
        ->assertJsonCount(2);
});

// ============================================================
// GENERAL API TESTS
// ============================================================

test('authenticated user can get user data', function () {
    $user = User::factory()->create();
    actingAs($user);

    $response = get('/user', [], jsonHeaders());

    $response->assertStatus(200)
        ->assertJsonPath('authenticated', true)
        ->assertJsonPath('user.id', $user->id);
});

test('unauthenticated user cannot get user data', function () {
    $response = get('/user', [], jsonHeaders());

    $response->assertRedirect(route('login'));
});

// ============================================================
// AUTHORIZATION TESTS
// ============================================================

test('guest cannot access market supervisor api', function () {
    $response = get('/api/stalls/occupied', [], jsonHeaders());
    $response->assertRedirect(route('login'));
});

test('vendor cannot access market supervisor api', function () {
    $vendor = User::factory()->create(['role' => UserRole::VENDOR]);
    actingAs($vendor);

    $response = get('/api/stalls/occupied', [], jsonHeaders());
    $response->assertForbidden();
});

test('guest cannot access vendor api', function () {
    $response = get('/api/vendor/establishments', [], jsonHeaders());
    $response->assertRedirect(route('login'));
});

test('market supervisor cannot access vendor api', function () {
    $supervisor = User::factory()->create(['role' => UserRole::SUPERVISOR]);
    actingAs($supervisor);

    $response = get('/api/vendor/establishments', [], jsonHeaders());
    $response->assertForbidden();
});
