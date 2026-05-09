<?php

use App\Models\Establishment;
use App\Models\Section;
use App\Models\Stall;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('stall management service availability check works', function () {
    // Create required dependencies first
    $section = Section::factory()->create();
    $establishment = Establishment::factory()->create();

    $stall = Stall::factory()->create([
        'section_id' => $section->section_id,
        'establishment_id' => $establishment->id,
        'status' => 'available',
        'stall_number' => 'GYM-TEST-1',
    ]);

    $service = new \App\Http\Controllers\Vendor\RentalApplication\Services\StallManagementService;

    $result = $service->checkRealTimeAvailability($stall->stall_id);

    expect($result['available'])->toBeTrue();
    expect($result['status'])->toBe('available');
    expect($result['stall']['stall_number'])->toBe('GYM-TEST-1');
});

test('stall management service returns false for occupied stall', function () {
    // Create required dependencies first
    $section = Section::factory()->create();
    $establishment = Establishment::factory()->create();

    $stall = Stall::factory()->create([
        'section_id' => $section->section_id,
        'establishment_id' => $establishment->id,
        'status' => 'occupied',
        'stall_number' => 'GYM-TEST-2',
    ]);

    $service = new \App\Http\Controllers\Vendor\RentalApplication\Services\StallManagementService;

    $result = $service->checkRealTimeAvailability($stall->stall_id);

    expect($result['available'])->toBeFalse();
    expect($result['status'])->toBe('occupied');
});

test('api endpoint returns stall availability correctly', function () {
    // Create required dependencies first
    $user = User::factory()->create(['role' => 'market_supervisor']);
    $section = Section::factory()->create();
    $establishment = Establishment::factory()->create();

    $stall = Stall::factory()->create([
        'section_id' => $section->section_id,
        'establishment_id' => $establishment->id,
        'status' => 'available',
        'stall_number' => 'GYM-API-TEST',
    ]);

    $response = $this->actingAs($user)->getJson("/api/stalls/{$stall->stall_id}/availability");

    $response->assertStatus(200)
        ->assertJsonPath('success', true)
        ->assertJsonPath('available', true)
        ->assertJsonPath('status', 'available')
        ->assertJsonPath('stall_number', 'GYM-API-TEST');
});

test('api endpoint returns 404 for non-existent stall', function () {
    $user = User::factory()->create(['role' => 'market_supervisor']);
    $response = $this->actingAs($user)->getJson('/api/stalls/99999/availability');

    $response->assertStatus(404)
        ->assertJsonPath('success', false)
        ->assertJsonPath('available', false)
        ->assertJsonPath('message', 'Stall not found');
});
