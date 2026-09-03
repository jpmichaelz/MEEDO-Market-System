<?php

use App\Models\Establishment;
use App\Models\Section;
use App\Models\Stall;
use App\Models\User;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\assertDatabaseHas;
use function Pest\Laravel\putJson;

test('market supervisor can bulk update stall rental rates and status', function () {
    $user = User::factory()->create(['role' => 'market_supervisor']);
    actingAs($user);

    $establishment = Establishment::factory()->create(['name' => 'public_gymnasium']);
    $section = Section::factory()->create();

    $stall1 = Stall::factory()->create([
        'section_id' => $section->section_id,
        'stall_number' => 'GYM-001',
        'establishment_id' => $establishment->id,
        'status' => 'available',
        'rental_rate' => 1000.00,
        'svg_cell_id' => 'gym_cell_1',
    ]);

    $stall2 = Stall::factory()->create([
        'section_id' => $section->section_id,
        'stall_number' => 'GYM-002',
        'establishment_id' => $establishment->id,
        'status' => 'available',
        'rental_rate' => 1000.00,
        'svg_cell_id' => 'gym_cell_2',
    ]);

    $payload = [
        'stall_ids' => ['gym_cell_1', 'gym_cell_2'],
        'updates' => [
            'rental_rate' => 2500.00,
            'status' => 'maintenance',
        ],
    ];

    $response = putJson('/api/stalls/bulk-update', $payload);

    $response->assertStatus(200)
        ->assertJsonPath('updated_count', 2);

    assertDatabaseHas('stalls', [
        'stall_id' => $stall1->stall_id,
        'rental_rate' => 2500.00,
        'status' => 'maintenance',
    ]);

    assertDatabaseHas('stalls', [
        'stall_id' => $stall2->stall_id,
        'rental_rate' => 2500.00,
        'status' => 'maintenance',
    ]);
});
