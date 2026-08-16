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
    $this->section = Section::factory()->create();
    $this->establishment = Establishment::factory()->create();
    $this->stall = Stall::factory()->create([
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'status' => 'available',
        'rental_rate' => 1500.00,
        'stall_number' => 'GYM-TEST-100',
    ]);
});

test('market supervisor can schedule a raffle draw for competing applications', function () {
    $supervisor = User::factory()->create(['role' => 'market_supervisor']);

    $user1 = User::factory()->create(['role' => 'vendor']);
    $vendor1 = Vendor::factory()->create(['user_id' => $user1->user_id]);

    $user2 = User::factory()->create(['role' => 'vendor']);
    $vendor2 = Vendor::factory()->create(['user_id' => $user2->user_id]);

    $app1 = RentalApplication::create([
        'vendor_id' => $vendor1->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'application_status' => 'pending',
        'submitted_at' => now(),
    ]);

    $app2 = RentalApplication::create([
        'vendor_id' => $vendor2->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'application_status' => 'pending',
        'submitted_at' => now(),
    ]);

    $futureDate = now()->addDays(2)->format('Y-m-d H:i:s');

    $response = $this->actingAs($supervisor)
        ->post(route('market-supervisor.rental-applications.schedule-raffle'), [
            'stall_id' => $this->stall->stall_id,
            'scheduled_raffle_at' => $futureDate,
        ]);

    $response->assertStatus(302);
    $response->assertSessionHas('success');

    expect($app1->fresh()->scheduled_raffle_at->toDateTimeString())->toBe($futureDate);
    expect($app2->fresh()->scheduled_raffle_at->toDateTimeString())->toBe($futureDate);
});

test('scheduling raffle requires at least 2 competing applications', function () {
    $supervisor = User::factory()->create(['role' => 'market_supervisor']);

    $user1 = User::factory()->create(['role' => 'vendor']);
    $vendor1 = Vendor::factory()->create(['user_id' => $user1->user_id]);

    $app1 = RentalApplication::create([
        'vendor_id' => $vendor1->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'application_status' => 'pending',
        'submitted_at' => now(),
    ]);

    $futureDate = now()->addDays(2)->format('Y-m-d H:i:s');

    $response = $this->actingAs($supervisor)
        ->post(route('market-supervisor.rental-applications.schedule-raffle'), [
            'stall_id' => $this->stall->stall_id,
            'scheduled_raffle_at' => $futureDate,
        ]);

    $response->assertStatus(302);
    $response->assertSessionHas('error', 'There must be at least 2 competing applications to schedule a raffle.');
    expect($app1->fresh()->scheduled_raffle_at)->toBeNull();
});

test('scheduled raffle date must be in the future', function () {
    $supervisor = User::factory()->create(['role' => 'market_supervisor']);

    $user1 = User::factory()->create(['role' => 'vendor']);
    $vendor1 = Vendor::factory()->create(['user_id' => $user1->user_id]);

    $user2 = User::factory()->create(['role' => 'vendor']);
    $vendor2 = Vendor::factory()->create(['user_id' => $user2->user_id]);

    RentalApplication::create([
        'vendor_id' => $vendor1->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'application_status' => 'pending',
        'submitted_at' => now(),
    ]);

    RentalApplication::create([
        'vendor_id' => $vendor2->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'application_status' => 'pending',
        'submitted_at' => now(),
    ]);

    $pastDate = now()->subDays(1)->format('Y-m-d H:i:s');

    $response = $this->actingAs($supervisor)
        ->post(route('market-supervisor.rental-applications.schedule-raffle'), [
            'stall_id' => $this->stall->stall_id,
            'scheduled_raffle_at' => $pastDate,
        ]);

    $response->assertStatus(302);
    $response->assertSessionHasErrors(['scheduled_raffle_at']);
});

test('non-supervisor roles cannot schedule a raffle draw', function () {
    $vendorUser = User::factory()->create(['role' => 'vendor']);

    $futureDate = now()->addDays(2)->format('Y-m-d H:i:s');

    $response = $this->actingAs($vendorUser)
        ->post(route('market-supervisor.rental-applications.schedule-raffle'), [
            'stall_id' => $this->stall->stall_id,
            'scheduled_raffle_at' => $futureDate,
        ]);

    $response->assertStatus(403);
});
