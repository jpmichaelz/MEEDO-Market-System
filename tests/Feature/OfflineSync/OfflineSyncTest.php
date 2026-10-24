<?php

use App\Enums\UserRole;
use App\Models\Establishment;
use App\Models\OfflineSyncLog;
use App\Models\Section;
use App\Models\Stall;
use App\Models\StallRental;
use App\Models\User;
use App\Models\Vendor;
use Illuminate\Support\Str;

test('offline sync endpoint validates and processes batches', function () {
    $user = User::factory()->create(['role' => UserRole::REVENUE_CLERK_COLLECTOR]);
    $clientUuid = (string) Str::uuid();

    $response = $this->actingAs($user)
        ->postJson('/api/v1/sync/batch', [
            'items' => [
                [
                    'client_uuid' => $clientUuid,
                    'action_type' => 'rcc_payment',
                    'payload' => [
                        'rental_id' => 999999,
                        'amount' => 500,
                    ],
                ],
            ],
        ]);

    $response->assertStatus(207);
    $data = $response->json();
    expect($data['total'])->toBe(1)
        ->and($data['results'][0]['client_uuid'])->toBe($clientUuid);
});

test('offline sync rejects actions not permitted for user role', function () {
    $rccUser = User::factory()->create(['role' => UserRole::REVENUE_CLERK_COLLECTOR]);
    $clientUuid = (string) Str::uuid();

    $response = $this->actingAs($rccUser)
        ->postJson('/api/v1/sync/batch', [
            'items' => [
                [
                    'client_uuid' => $clientUuid,
                    'action_type' => 'supervisor_termination_approval',
                    'payload' => [
                        'rental_id' => 1,
                        'action' => 'approve',
                    ],
                ],
            ],
        ]);

    $response->assertStatus(207);
    $data = $response->json();
    expect($data['results'][0]['status'])->toBe('failed')
        ->and($data['results'][0]['error'])->toContain('Unauthorized: Role');
});

test('offline sync rejects items belonging to a different user', function () {
    $user = User::factory()->create(['role' => UserRole::REVENUE_CLERK_COLLECTOR]);
    $otherUserId = $user->user_id + 999;
    $clientUuid = (string) Str::uuid();

    $response = $this->actingAs($user)
        ->postJson('/api/v1/sync/batch', [
            'items' => [
                [
                    'client_uuid' => $clientUuid,
                    'action_type' => 'rcc_payment',
                    'user_id' => $otherUserId,
                    'payload' => [
                        'rental_id' => 1,
                        'amount' => 100,
                    ],
                ],
            ],
        ]);

    $response->assertStatus(207);
    $data = $response->json();
    expect($data['results'][0]['status'])->toBe('failed')
        ->and($data['results'][0]['error'])->toContain('User ID mismatch');
});

test('offline sync returns conflict when payment is attempted on non-active tenancy', function () {
    $user = User::factory()->create(['role' => UserRole::REVENUE_CLERK_COLLECTOR]);
    $vendorUser = User::factory()->create(['role' => UserRole::VENDOR]);
    $vendor = Vendor::factory()->create(['user_id' => $vendorUser->user_id]);
    $establishment = Establishment::create(['name' => 'public_market']);
    $section = Section::create([
        'section_name' => 'Test Section',
        'establishment_id' => $establishment->id,
    ]);
    $stall = Stall::create([
        'stall_number' => 'TEST-OFF-01',
        'section_id' => $section->section_id,
        'establishment_id' => $establishment->id,
        'status' => 'reserved',
        'rental_rate' => 1500.00,
    ]);

    $rental = StallRental::create([
        'vendor_id' => $vendor->vendor_id,
        'stall_id' => $stall->stall_id,
        'monthly_rent' => 1500.00,
        'total_amount' => 1500.00,
        'current_balance' => 1500.00,
        'rental_status' => 'pending',
        'payment_status' => 'unpaid',
        'start_date' => now()->startOfMonth()->toDateString(),
        'end_date' => now()->addYear()->toDateString(),
    ]);
    $clientUuid = (string) Str::uuid();

    $response = $this->actingAs($user)
        ->postJson('/api/v1/sync/batch', [
            'items' => [
                [
                    'client_uuid' => $clientUuid,
                    'action_type' => 'rcc_payment',
                    'payload' => [
                        'rental_id' => $rental->rental_id,
                        'amount' => 250,
                    ],
                ],
            ],
        ]);

    $response->assertStatus(207);
    $data = $response->json();
    expect($data['results'][0]['status'])->toBe('conflict')
        ->and($data['conflict_count'])->toBe(1)
        ->and($data['results'][0]['error'])->toContain('active tenancies');

    $log = OfflineSyncLog::where('client_uuid', $clientUuid)->first();
    expect($log)->not->toBeNull()
        ->and($log->status)->toBe('conflict');
});

test('offline sync returns already_synced for previously processed client uuid', function () {
    $user = User::factory()->create(['role' => UserRole::REVENUE_CLERK_COLLECTOR]);
    $clientUuid = (string) Str::uuid();

    OfflineSyncLog::create([
        'client_uuid' => $clientUuid,
        'user_id' => $user->user_id,
        'action_type' => 'rcc_payment',
        'status' => 'processed',
        'payload' => ['rental_id' => 1],
        'response_data' => ['payment_id' => 42],
    ]);

    $response = $this->actingAs($user)
        ->postJson('/api/v1/sync/batch', [
            'items' => [
                [
                    'client_uuid' => $clientUuid,
                    'action_type' => 'rcc_payment',
                    'payload' => ['rental_id' => 1],
                ],
            ],
        ]);

    $response->assertStatus(200);

    $data = $response->json();
    expect($data['results'][0]['status'])->toBe('already_synced')
        ->and($data['results'][0]['data']['payment_id'])->toBe(42);
});

test('masterlist endpoint succeeds for supervisor and rcc roles', function () {
    $supervisor = User::factory()->create(['role' => UserRole::SUPERVISOR]);
    $rcc = User::factory()->create(['role' => UserRole::REVENUE_CLERK_COLLECTOR]);

    $supResponse = $this->actingAs($supervisor)->getJson('/api/v1/sync/masterlist');
    $supResponse->assertOk()
        ->assertJsonStructure(['timestamp', 'role', 'stalls_directory', 'pending_lois', 'pending_applications', 'open_tickets']);

    $rccResponse = $this->actingAs($rcc)->getJson('/api/v1/sync/masterlist');
    $rccResponse->assertOk()
        ->assertJsonStructure(['timestamp', 'role', 'rcc_roster', 'next_or_number']);
});
