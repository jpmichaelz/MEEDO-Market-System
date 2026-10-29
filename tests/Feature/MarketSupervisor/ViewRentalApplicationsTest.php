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

    $this->stallConflict = Stall::factory()->create([
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'status' => 'available',
        'stall_number' => 'CONFLICT-01',
    ]);

    $this->stallNormal = Stall::factory()->create([
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'status' => 'available',
        'stall_number' => 'NORMAL-01',
    ]);
});

test('market supervisor can view rental applications and conflict stalls are excluded from main applications table list', function () {
    $supervisor = User::factory()->create(['role' => 'market_supervisor']);

    // Stalls with conflict: 2 applications for $stallConflict
    $vendor1 = Vendor::factory()->create(['user_id' => User::factory()->create(['role' => 'vendor'])->user_id]);
    $vendor2 = Vendor::factory()->create(['user_id' => User::factory()->create(['role' => 'vendor'])->user_id]);

    $conflictApp1 = RentalApplication::create([
        'vendor_id' => $vendor1->vendor_id,
        'stall_id' => $this->stallConflict->stall_id,
        'application_status' => 'pending',
        'submitted_at' => now(),
    ]);

    $conflictApp2 = RentalApplication::create([
        'vendor_id' => $vendor2->vendor_id,
        'stall_id' => $this->stallConflict->stall_id,
        'application_status' => 'pending',
        'submitted_at' => now(),
    ]);

    // Normal stall with single application
    $vendor3 = Vendor::factory()->create(['user_id' => User::factory()->create(['role' => 'vendor'])->user_id]);

    $normalApp = RentalApplication::create([
        'vendor_id' => $vendor3->vendor_id,
        'stall_id' => $this->stallNormal->stall_id,
        'application_status' => 'pending',
        'submitted_at' => now(),
    ]);

    $response = $this->actingAs($supervisor)
        ->get(route('market-supervisor.rental-applications.index'));

    $response->assertStatus(200);

    // Verify via JSON AJAX request (which evaluates $applications pagination and $conflictGroups)
    $jsonResponse = $this->actingAs($supervisor)
        ->withHeaders(['X-Requested-With' => 'XMLHttpRequest'])
        ->get(route('market-supervisor.rental-applications.index').'?page=1');

    $jsonResponse->assertStatus(200);
    $data = $jsonResponse->json();

    $appIdsInTable = collect($data['applications']['data'])->pluck('application_id')->toArray();

    expect($appIdsInTable)->toContain($normalApp->application_id);
    expect($appIdsInTable)->not()->toContain($conflictApp1->application_id);
    expect($appIdsInTable)->not()->toContain($conflictApp2->application_id);

    // Verify conflictGroups contains stallConflict
    $conflictStallIds = collect($data['conflictGroups'])->pluck('stall_id')->toArray();
    expect($conflictStallIds)->toContain($this->stallConflict->stall_id);
    expect($conflictStallIds)->not()->toContain($this->stallNormal->stall_id);
});

test('view rental applications does not load non-conflict applications into conflict groups', function () {
    $supervisor = User::factory()->create(['role' => 'market_supervisor']);

    // Create 10 normal stalls with 1 application each (no conflicts)
    foreach (range(1, 10) as $i) {
        $stall = Stall::factory()->create([
            'section_id' => $this->section->section_id,
            'establishment_id' => $this->establishment->id,
            'status' => 'available',
            'stall_number' => "TEST-NORM-{$i}",
        ]);

        $vendor = Vendor::factory()->create(['user_id' => User::factory()->create(['role' => 'vendor'])->user_id]);

        RentalApplication::create([
            'vendor_id' => $vendor->vendor_id,
            'stall_id' => $stall->stall_id,
            'application_status' => 'pending',
            'submitted_at' => now(),
        ]);
    }

    $response = $this->actingAs($supervisor)
        ->withHeaders(['X-Requested-With' => 'XMLHttpRequest'])
        ->get(route('market-supervisor.rental-applications.index').'?page=1');

    $response->assertStatus(200);
    $data = $response->json();

    // When there are no conflicts, conflictGroups must be empty without querying vendor/stall models for them
    expect($data['conflictGroups'])->toBeEmpty();
    expect($data['applications']['data'])->toHaveCount(10);
});

test('view rental applications loads all applications so in-memory client filtering finds older applications', function () {
    $supervisor = User::factory()->create(['role' => 'market_supervisor']);

    // Create 15 normal stalls with 1 application each
    $createdApps = [];
    foreach (range(1, 15) as $i) {
        $stall = Stall::factory()->create([
            'section_id' => $this->section->section_id,
            'establishment_id' => $this->establishment->id,
            'status' => 'available',
            'stall_number' => "ALL-APP-{$i}",
        ]);

        $vendorUser = User::factory()->create(['role' => 'vendor']);
        $vendor = Vendor::factory()->create([
            'user_id' => $vendorUser->user_id,
            'first_name' => $i === 15 ? 'Emerson' : "Vendor{$i}",
            'last_name' => $i === 15 ? 'Cagalawan' : 'Tester',
        ]);

        $app = RentalApplication::create([
            'vendor_id' => $vendor->vendor_id,
            'stall_id' => $stall->stall_id,
            'application_status' => 'pending',
            'submitted_at' => now()->subDays(16 - $i),
        ]);

        $createdApps[] = $app;
    }

    $response = $this->actingAs($supervisor)
        ->get(route('market-supervisor.rental-applications.index'));

    $response->assertOk();
    $data = $response->viewData('page')['props']['initialApplications']['data'] ?? [];

    expect($data)->toHaveCount(15);

    // Oldest application (Emerson Cagalawan) must be present in the in-memory data
    $emersonApp = collect($data)->first(fn ($item) => ($item['vendor']['first_name'] ?? '') === 'Emerson');
    expect($emersonApp)->not()->toBeNull()
        ->and($emersonApp['vendor']['last_name'])->toBe('Cagalawan');
});
