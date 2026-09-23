<?php

use App\Enums\UserRole;
use App\Models\OfflineSyncLog;
use App\Models\StallRental;
use App\Models\User;
use App\Services\OfflineSyncService;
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

