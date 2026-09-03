<?php

use App\Models\Establishment;
use App\Models\Section;
use App\Models\Stall;
use App\Models\User;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\assertDatabaseHas;
use function Pest\Laravel\postJson;

test('market supervisor can bulk assign svg cells as new gymnasium stalls', function () {
    $user = User::factory()->create(['role' => 'market_supervisor']);
    actingAs($user);

    $establishment = Establishment::factory()->create(['name' => 'public_gymnasium']);

    $payload = [
        'establishment' => 'public_gymnasium',
        'rental_rate' => 1500.00,
        'status' => 'available',
        'cells' => [
            ['svg_cell_id' => 'gym_rect_10', 'stall_number' => 'GYM-1'],
            ['svg_cell_id' => 'gym_rect_11', 'stall_number' => 'GYM-2'],
            ['svg_cell_id' => 'gym_rect_12', 'stall_number' => 'GYM-3'],
        ],
    ];

    $response = postJson('/api/stalls/bulk-assign-stalls', $payload);

    $response->assertStatus(200)
        ->assertJsonPath('status', 'success')
        ->assertJsonPath('count', 3);

    assertDatabaseHas('stalls', [
        'svg_cell_id' => 'gym_rect_10',
        'stall_number' => 'GYM-1',
        'establishment_id' => $establishment->id,
        'rental_rate' => '1500.00',
        'status' => 'available',
    ]);

    assertDatabaseHas('stalls', [
        'svg_cell_id' => 'gym_rect_11',
        'stall_number' => 'GYM-2',
        'establishment_id' => $establishment->id,
        'rental_rate' => '1500.00',
        'status' => 'available',
    ]);

    assertDatabaseHas('stalls', [
        'svg_cell_id' => 'gym_rect_12',
        'stall_number' => 'GYM-3',
        'establishment_id' => $establishment->id,
        'rental_rate' => '1500.00',
        'status' => 'available',
    ]);
});

test('market supervisor can bulk assign public market stalls with required section', function () {
    $user = User::factory()->create(['role' => 'market_supervisor']);
    actingAs($user);

    $establishment = Establishment::factory()->create(['name' => 'public_market']);
    $section = Section::factory()->create(['section_name' => 'Meat Section']);

    $payload = [
        'establishment' => 'public_market',
        'section_id' => $section->section_id,
        'rental_rate' => 2000.00,
        'status' => 'available',
        'cells' => [
            ['svg_cell_id' => 'pm_cell_1', 'stall_number' => 'MARKET-1'],
            ['svg_cell_id' => 'pm_cell_2', 'stall_number' => 'MARKET-2'],
        ],
    ];

    $response = postJson('/api/stalls/bulk-assign-stalls', $payload);

    $response->assertStatus(200)
        ->assertJsonPath('status', 'success')
        ->assertJsonPath('count', 2);

    assertDatabaseHas('stalls', [
        'svg_cell_id' => 'pm_cell_1',
        'stall_number' => 'MARKET-1',
        'section_id' => $section->section_id,
        'establishment_id' => $establishment->id,
        'rental_rate' => '2000.00',
    ]);
});

test('public market allows identical stall numbers across different sections', function () {
    $user = User::factory()->create(['role' => 'market_supervisor']);
    actingAs($user);

    $establishment = Establishment::factory()->create(['name' => 'public_market']);
    $meatSection = Section::factory()->create(['section_name' => 'Meat Section']);
    $fishSection = Section::factory()->create(['section_name' => 'Fish Section']);

    // Create MARKET-1 & MARKET-2 in Meat Section
    $payload1 = [
        'establishment' => 'public_market',
        'section_id' => $meatSection->section_id,
        'rental_rate' => 2000.00,
        'status' => 'available',
        'cells' => [
            ['svg_cell_id' => 'meat_cell_1', 'stall_number' => 'MARKET-1'],
            ['svg_cell_id' => 'meat_cell_2', 'stall_number' => 'MARKET-2'],
        ],
    ];
    $response1 = postJson('/api/stalls/bulk-assign-stalls', $payload1);
    $response1->assertStatus(200);

    // Create MARKET-1 & MARKET-2 in Fish Section (same stall numbers, different section)
    $payload2 = [
        'establishment' => 'public_market',
        'section_id' => $fishSection->section_id,
        'rental_rate' => 1800.00,
        'status' => 'available',
        'cells' => [
            ['svg_cell_id' => 'fish_cell_1', 'stall_number' => 'MARKET-1'],
            ['svg_cell_id' => 'fish_cell_2', 'stall_number' => 'MARKET-2'],
        ],
    ];
    $response2 = postJson('/api/stalls/bulk-assign-stalls', $payload2);
    $response2->assertStatus(200);

    assertDatabaseHas('stalls', [
        'svg_cell_id' => 'meat_cell_1',
        'stall_number' => 'MARKET-1',
        'section_id' => $meatSection->section_id,
    ]);

    assertDatabaseHas('stalls', [
        'svg_cell_id' => 'fish_cell_1',
        'stall_number' => 'MARKET-1',
        'section_id' => $fishSection->section_id,
    ]);
});

test('public market assignment rejects if section is missing', function () {
    $user = User::factory()->create(['role' => 'market_supervisor']);
    actingAs($user);

    Establishment::factory()->create(['name' => 'public_market']);

    $payload = [
        'establishment' => 'public_market',
        'rental_rate' => 2000.00,
        'status' => 'available',
        'cells' => [
            ['svg_cell_id' => 'pm_cell_1', 'stall_number' => 'MARKET-1'],
        ],
    ];

    $response = postJson('/api/stalls/bulk-assign-stalls', $payload);

    $response->assertStatus(422)
        ->assertJsonValidationErrors(['section_id']);
});
