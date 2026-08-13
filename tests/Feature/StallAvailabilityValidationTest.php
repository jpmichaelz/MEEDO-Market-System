<?php

use App\Http\Controllers\Vendor\RentalApplication\Services\StallManagementService;
use App\Models\Stall;
use App\Models\User;
use App\Models\Vendor;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('stall availability api returns correct status for available stall', function () {
    $user = User::factory()->create(['role' => 'market_supervisor']);
    $stall = Stall::factory()->create([
        'status' => 'available',
        'stall_number' => 'GYM-1',
    ]);

    $response = $this->actingAs($user)->getJson("/api/stalls/{$stall->stall_id}/availability");

    $response->assertStatus(200)
        ->assertJsonPath('success', true)
        ->assertJsonPath('available', true)
        ->assertJsonPath('status', 'available')
        ->assertJsonPath('stall_number', 'GYM-1');
});

test('stall availability api returns correct status for occupied stall', function () {
    $user = User::factory()->create(['role' => 'market_supervisor']);
    $stall = Stall::factory()->create([
        'status' => 'occupied',
        'stall_number' => 'GYM-2',
    ]);

    $response = $this->actingAs($user)->getJson("/api/stalls/{$stall->stall_id}/availability");

    $response->assertStatus(200)
        ->assertJsonPath('success', true)
        ->assertJsonPath('available', false)
        ->assertJsonPath('status', 'occupied')
        ->assertJsonPath('stall_number', 'GYM-2');
});

test('stall availability api returns 404 for non-existent stall', function () {
    $user = User::factory()->create(['role' => 'market_supervisor']);
    $response = $this->actingAs($user)->getJson('/api/stalls/99999/availability');

    $response->assertStatus(404)
        ->assertJson([
            'success' => false,
            'available' => false,
            'message' => 'Stall not found',
        ]);
});

test('rental application fails for occupied stall with double-check validation', function () {
    $user = User::factory()->create(['role' => 'vendor']);
    $vendor = Vendor::factory()->create(['user_id' => $user->user_id]);
    $stall = Stall::factory()->create([
        'status' => 'occupied',
        'stall_number' => 'GYM-3',
    ]);

    $response = $this->actingAs($user)->withoutMiddleware()->postJson(route('vendor.rental-application.store'), [
        'selectedStall' => $stall->stall_id,
        'name' => $vendor->first_name.' '.$vendor->last_name,
        'address' => '123 Test St',
        'birthdate' => '1990-01-01',
        'sex' => 'male',
        'residence' => 'Test City',
        'civilStatus' => 'single',
        'occupation' => 'Test Occupation',
        'annualGrossIncome' => '50000',
        'contact_number' => '09123456789',
    ]);

    $response->assertStatus(409)
        ->assertJson([
            'success' => false,
            'message' => 'Stall is no longer available. Another vendor may have just rented it. Please select a different stall.',
        ]);
});

test('rental application succeeds for available stall', function () {
    $user = User::factory()->create(['role' => 'vendor']);
    $vendor = Vendor::factory()->create(['user_id' => $user->user_id]);
    $stall = Stall::factory()->create([
        'status' => 'available',
        'stall_number' => 'GYM-4',
    ]);

    $response = $this->actingAs($user)->withoutMiddleware()->postJson(route('vendor.rental-application.store'), [
        'selectedStall' => $stall->stall_id,
        'name' => $vendor->first_name.' '.$vendor->last_name,
        'address' => '123 Test St',
        'birthdate' => '1990-01-01',
        'sex' => 'male',
        'residence' => 'Test City',
        'civilStatus' => 'single',
        'occupation' => 'Test Occupation',
        'annualGrossIncome' => '50000',
        'contact_number' => '09123456789',
    ]);

    $response->assertStatus(200)
        ->assertJson([
            'success' => true,
            'message' => 'Application submitted successfully!',
        ]);

    // Verify stall status remains available after submission (allows competing applications)
    $this->assertDatabaseHas('stalls', [
        'stall_id' => $stall->stall_id,
        'status' => 'available',
    ]);

    // Verify rental application was created
    $this->assertDatabaseHas('rental_applications', [
        'vendor_id' => $vendor->vendor_id,
        'stall_id' => $stall->stall_id,
        'application_status' => 'pending',
    ]);
});

test('stall management service returns correct availability', function () {
    $availableStall = Stall::factory()->create(['status' => 'available']);
    $occupiedStall = Stall::factory()->create(['status' => 'occupied']);

    $service = new StallManagementService;

    $availableResult = $service->checkRealTimeAvailability($availableStall->stall_id);
    expect($availableResult['available'])->toBeTrue();
    expect($availableResult['status'])->toBe('available');

    $occupiedResult = $service->checkRealTimeAvailability($occupiedStall->stall_id);
    expect($occupiedResult['available'])->toBeFalse();
    expect($occupiedResult['status'])->toBe('occupied');
});
