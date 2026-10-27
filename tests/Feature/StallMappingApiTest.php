<?php

use App\Enums\RentalPaymentStatus;
use App\Models\Establishment;
use App\Models\RentalApplication;
use App\Models\RentalBill;
use App\Models\RentalPayment;
use App\Models\Section;
use App\Models\Stall;
use App\Models\StallRental;
use App\Models\User;
use App\Models\Vendor;
use App\Services\StallService;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\assertDatabaseHas;
use function Pest\Laravel\get;
use function Pest\Laravel\post;
use function Pest\Laravel\put;
use function Pest\Laravel\putJson;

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
        'stall_number' => 'Lambago-6',
        'status' => 'maintenance',
        'rental_rate' => 1200.00,
        'establishment' => 'public_gymnasium',
        'section_id' => $section->section_id,
    ];

    $response = put("/api/stalls/{$stall->stall_id}", $updateData);

    $response->assertStatus(200)
        ->assertJsonPath('stall_number', 'Lambago-6')
        ->assertJsonPath('status', 'maintenance');

    assertDatabaseHas('stalls', [
        'stall_id' => $stall->stall_id,
        'stall_number' => 'Lambago-6',
        'status' => 'maintenance',
        'rental_rate' => 1200.00,
    ]);

    // Verify stall can be updated back to available from maintenance
    $restoreData = [
        'stall_number' => 'Lambago-6',
        'status' => 'available',
        'rental_rate' => 1200.00,
        'establishment' => 'public_gymnasium',
        'section_id' => $section->section_id,
    ];

    $responseRestore = put("/api/stalls/{$stall->stall_id}", $restoreData);
    $responseRestore->assertStatus(200)
        ->assertJsonPath('status', 'available');

    // Verify manual assignment of occupied or reserved is rejected
    $rejectOccupied = putJson("/api/stalls/{$stall->stall_id}", array_merge($restoreData, ['status' => 'occupied']));
    $rejectOccupied->assertStatus(422)
        ->assertJsonValidationErrors(['status']);

    $rejectReserved = putJson("/api/stalls/{$stall->stall_id}", array_merge($restoreData, ['status' => 'reserved']));
    $rejectReserved->assertStatus(422)
        ->assertJsonValidationErrors(['status']);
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

test('stall rental rate cannot be zero', function () {
    $user = User::factory()->create(['role' => 'market_supervisor']);
    actingAs($user);

    $response = post('/api/stalls', [
        'stall_number' => 'TEST-0',
        'status' => 'available',
        'rental_rate' => 0,
        'establishment' => 'bus_terminal',
        'svg_cell_id' => 'cell_test_0',
    ], ['Accept' => 'application/json']);

    $response->assertStatus(422)
        ->assertJsonValidationErrors(['rental_rate' => 'Monthly rental rate must be at least ₱0.01.']);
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

    RentalApplication::create([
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

    $payment = RentalPayment::create([
        'rental_id' => $rental->rental_id,
        'or_number' => 'REF-12345',
        'amount' => 1500.00,
        'payment_method' => 'cash',
        'status' => RentalPaymentStatus::COMPLETED,
        'payment_date' => now(),
    ]);

    $response = get(route('market-supervisor.stall-mapping.vendor-payment', ['userId' => $vendorUser->user_id]));

    $response->assertStatus(200)
        ->assertJsonPath('vendor_id', $vendor->vendor_id)
        ->assertJsonPath('reference_number', 'REF-12345')
        ->assertJsonPath('vendor.first_name', 'Juan')
        ->assertJsonPath('rental_id', $rental->rental_id);
});

test('stall mapping service sets missed_payments status and overdue balance for delinquent rentals', function () {
    $vendorUser = User::factory()->create(['role' => 'vendor']);
    $vendor = Vendor::factory()->approved()->create([
        'user_id' => $vendorUser->user_id,
        'first_name' => 'Maria',
        'last_name' => 'Santos',
    ]);

    $section = Section::factory()->create();
    $establishment = Establishment::factory()->create();
    $stall = Stall::factory()->create([
        'section_id' => $section->section_id,
        'establishment_id' => $establishment->id,
        'status' => 'occupied',
        'svg_cell_id' => 'cell-delinquent-1',
    ]);

    RentalApplication::create([
        'vendor_id' => $vendor->vendor_id,
        'stall_id' => $stall->stall_id,
        'application_status' => 'approved',
        'submitted_at' => now(),
    ]);

    $rental = StallRental::create([
        'vendor_id' => $vendor->vendor_id,
        'stall_id' => $stall->stall_id,
        'start_date' => now()->subMonths(3),
        'end_date' => now()->addMonths(9),
        'rental_status' => 'active',
        'monthly_rent' => 2000,
        'total_amount' => 24000,
    ]);

    // Create an overdue bill
    RentalBill::create([
        'rental_id' => $rental->rental_id,
        'bill_number' => 'BILL-OVERDUE-01',
        'billing_month' => now()->subMonth()->startOfMonth(),
        'due_date' => now()->subDays(10)->toDateString(),
        'amount_due' => 2000.00,
        'amount_paid' => 0.00,
        'status' => 'overdue',
    ]);

    $stallService = app(StallService::class);
    $mappingStalls = $stallService->getStallsForMapping();

    $mappedStall = $mappingStalls->firstWhere('id', $stall->stall_id);

    expect($mappedStall)->not->toBeNull();
    expect($mappedStall['status'])->toBe('missed_payments');
    expect($mappedStall['raw_status'])->toBe('occupied');
    expect($mappedStall['payment_status'])->toBe('overdue');
    expect((float) $mappedStall['overdue_balance'])->toBe(2000.0);
    expect((float) $mappedStall['outstanding_balance'])->toBe(2000.0);
    expect($mappedStall['days_overdue'])->toBeGreaterThanOrEqual(10);
    expect($mappedStall['rental_id'])->toBe($rental->rental_id);
});

test('getVendorPayment filters by stall_id for multi-stall vendors', function () {
    $supervisor = User::factory()->create(['role' => 'market_supervisor']);
    actingAs($supervisor);

    $vendorUser = User::factory()->create(['role' => 'vendor']);
    $vendor = Vendor::factory()->approved()->create([
        'user_id' => $vendorUser->user_id,
    ]);

    $section = Section::factory()->create();
    $establishment = Establishment::factory()->create();

    $stallA = Stall::factory()->create([
        'section_id' => $section->section_id,
        'establishment_id' => $establishment->id,
        'status' => 'occupied',
        'svg_cell_id' => 'cell-A',
    ]);
    $stallB = Stall::factory()->create([
        'section_id' => $section->section_id,
        'establishment_id' => $establishment->id,
        'status' => 'occupied',
        'svg_cell_id' => 'cell-B',
    ]);

    RentalApplication::create([
        'vendor_id' => $vendor->vendor_id,
        'stall_id' => $stallA->stall_id,
        'application_status' => 'approved',
        'submitted_at' => now(),
    ]);
    RentalApplication::create([
        'vendor_id' => $vendor->vendor_id,
        'stall_id' => $stallB->stall_id,
        'application_status' => 'approved',
        'submitted_at' => now(),
    ]);

    $rentalA = StallRental::create([
        'vendor_id' => $vendor->vendor_id,
        'stall_id' => $stallA->stall_id,
        'start_date' => now()->subMonth(),
        'end_date' => now()->addMonths(11),
        'rental_status' => 'active',
        'monthly_rent' => 1000,
        'total_amount' => 12000,
    ]);

    $rentalB = StallRental::create([
        'vendor_id' => $vendor->vendor_id,
        'stall_id' => $stallB->stall_id,
        'start_date' => now()->subMonth(),
        'end_date' => now()->addMonths(11),
        'rental_status' => 'active',
        'monthly_rent' => 2500,
        'total_amount' => 30000,
    ]);

    RentalPayment::create([
        'rental_id' => $rentalB->rental_id,
        'or_number' => 'REF-STALL-B',
        'amount' => 2500.00,
        'payment_method' => 'cash',
        'status' => RentalPaymentStatus::COMPLETED,
        'payment_date' => now(),
    ]);

    $response = get(route('market-supervisor.stall-mapping.vendor-payment', [
        'userId' => $vendorUser->user_id,
        'stall_id' => $stallB->stall_id,
    ]));

    $response->assertStatus(200)
        ->assertJsonPath('rental_id', $rentalB->rental_id)
        ->assertJsonPath('stall_id', $stallB->stall_id)
        ->assertJsonPath('reference_number', 'REF-STALL-B')
        ->assertJsonPath('amount', 2500);
});

test('allows same stall number in different sections of public market but rejects duplicates in same section', function () {
    $user = User::factory()->create(['role' => 'market_supervisor']);
    actingAs($user);

    $establishment = Establishment::factory()->create(['name' => 'public_market']);
    $eatery = Section::factory()->create(['section_name' => 'Eatery']);
    $cafeteria = Section::factory()->create(['section_name' => 'Cafeteria']);

    // Create MARKET-5 in Eatery
    Stall::factory()->create([
        'stall_number' => 'MARKET-5',
        'establishment_id' => $establishment->id,
        'section_id' => $eatery->section_id,
        'svg_cell_id' => 'cell_eatery_5',
    ]);

    // Create MARKET-5 in Cafeteria should succeed
    $response = post('/api/stalls', [
        'stall_number' => 'MARKET-5',
        'establishment' => 'public_market',
        'section_id' => $cafeteria->section_id,
        'rental_rate' => 4500.00,
        'status' => 'available',
        'svg_cell_id' => 'cell_cafeteria_5',
    ], ['Accept' => 'application/json']);

    $response->assertStatus(201)
        ->assertJsonPath('stall_number', 'MARKET-5');

    // Duplicate MARKET-5 in Cafeteria should fail with 422
    $duplicateResponse = post('/api/stalls', [
        'stall_number' => 'MARKET-5',
        'establishment' => 'public_market',
        'section_id' => $cafeteria->section_id,
        'rental_rate' => 4500.00,
        'status' => 'available',
        'svg_cell_id' => 'cell_cafeteria_5_dup',
    ], ['Accept' => 'application/json']);

    $duplicateResponse->assertStatus(422)
        ->assertJsonValidationErrors(['stall_number']);
});

test('stall mapping returns reservation and deposit details for reserved stalls', function () {
    $user = User::factory()->create(['role' => 'market_supervisor']);
    actingAs($user);

    $establishment = Establishment::factory()->create(['name' => 'public_gymnasium']);
    $section = Section::factory()->create();
    $vendorUser = User::factory()->create(['role' => 'vendor']);
    $vendor = Vendor::factory()->create([
        'user_id' => $vendorUser->user_id,
        'first_name' => 'Juan',
        'last_name' => 'Dela Cruz',
    ]);

    $stall = Stall::factory()->create([
        'stall_number' => 'GYM-27',
        'establishment_id' => $establishment->id,
        'section_id' => $section->section_id,
        'status' => 'reserved',
        'rental_rate' => 5000.00,
        'svg_cell_id' => 'cell_gym_27',
    ]);

    $application = RentalApplication::create([
        'stall_id' => $stall->stall_id,
        'vendor_id' => $vendor->vendor_id,
        'application_status' => 'approved',
        'submitted_at' => now(),
    ]);

    $rental = StallRental::create([
        'stall_id' => $stall->stall_id,
        'vendor_id' => $vendor->vendor_id,
        'application_id' => $application->application_id,
        'start_date' => now(),
        'end_date' => now()->addMonth(),
        'rental_status' => 'pending',
        'monthly_rent' => 5000.00,
        'total_amount' => 5000.00,
        'security_deposit_due_at' => now()->addDays(5),
    ]);

    $response = get("/api/stalls/by-svg-cell/{$stall->svg_cell_id}");

    $response->assertStatus(200)
        ->assertJsonPath('stall_number', 'GYM-27')
        ->assertJsonPath('status', 'reserved')
        ->assertJsonPath('vendor.name', 'Juan Dela Cruz')
        ->assertJsonPath('application_id', $application->application_id)
        ->assertJsonPath('is_deposit_expired', false);

    expect($response->json('deposit_expiry_days'))->toBeGreaterThanOrEqual(4);

    // Also verify StallService::getStallsForMapping
    $service = app(StallService::class);
    $mappingData = $service->getStallsForMapping();
    $mappedStall = $mappingData->firstWhere('stall_number', 'GYM-27');

    expect($mappedStall)->not->toBeNull();
    expect($mappedStall['status'])->toBe('reserved');
    expect($mappedStall['payment_status'])->toBe('pending_deposit');
    expect($mappedStall['vendor']['name'])->toBe('Juan Dela Cruz');
    expect($mappedStall['application_id'])->toBe($application->application_id);
    expect($mappedStall['deposit_expiry_days'])->toBeGreaterThanOrEqual(4);
});
