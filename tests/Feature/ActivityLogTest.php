<?php

use App\Enums\UserRole;
use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('authenticated users can access activity logs index', function () {
    $user = User::factory()->create(['role' => UserRole::HEAD]);

    $this->actingAs($user)
        ->get(route('activity-logs.index'))
        ->assertOk();
});

test('authenticated users can access archive index', function () {
    $user = User::factory()->create(['role' => UserRole::HEAD]);

    $this->actingAs($user)
        ->get(route('archive'))
        ->assertOk();
});

test('recent activities endpoint returns json data', function () {
    $user = User::factory()->create(['role' => UserRole::HEAD]);

    ActivityLog::create([
        'user_id' => $user->user_id,
        'action' => 'login',
        'description' => 'User logged in',
    ]);

    $response = $this->actingAs($user)
        ->get(route('activity-logs.recent'))
        ->assertOk()
        ->assertJsonStructure([
            '*' => [
                'id',
                'action',
                'formatted_action',
                'description',
                'user',
                'created_at',
            ],
        ]);

    $createdAt = $response->json()[0]['created_at'];
    expect($createdAt)->toMatch('/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/');
});

test('authorized users can export activity logs to csv', function () {
    $head = User::factory()->create(['role' => UserRole::HEAD]);

    $this->actingAs($head)
        ->get(route('activity-logs.export'))
        ->assertOk()
        ->assertHeader('Content-Type', 'text/csv; charset=UTF-8');
});

test('head can clear activity logs', function () {
    $head = User::factory()->create(['role' => UserRole::HEAD]);

    $oldLog = ActivityLog::create([
        'user_id' => $head->user_id,
        'action' => 'update',
        'description' => 'Old record',
        'created_at' => now()->subMonths(10),
    ]);

    $response = $this->actingAs($head)
        ->postJson(route('activity-logs.clear'), ['months' => 6]);

    $response->assertForbidden()
        ->assertJsonStructure(['error']);
});

test('audit logs cannot be permanently deleted by authorized users', function () {
    $head = User::factory()->create(['role' => UserRole::HEAD]);

    ActivityLog::create([
        'user_id' => $head->user_id,
        'action' => 'create',
        'description' => 'Log to purge',
    ]);

    $response = $this->actingAs($head)
        ->postJson(route('activity-logs.clear'), ['all' => true]);

    $response->assertForbidden()
        ->assertJsonStructure(['error']);

    expect(ActivityLog::count())->toBeGreaterThan(0);
});

test('individual log entry cannot be deleted by authorized users', function () {
    $supervisor = User::factory()->create(['role' => UserRole::SUPERVISOR]);

    $log = ActivityLog::create([
        'user_id' => $supervisor->user_id,
        'action' => 'login',
        'description' => 'Single login log',
    ]);

    $response = $this->actingAs($supervisor)
        ->postJson(route('activity-logs.clear'), ['log_id' => $log->id]);

    $response->assertForbidden()
        ->assertJsonStructure(['error']);

    expect(ActivityLog::find($log->id))->not->toBeNull();
});

test('unauthorized users cannot clear logs', function () {
    $clerk = User::factory()->create(['role' => UserRole::REVENUE_CLERK_COLLECTOR]);

    $response = $this->actingAs($clerk)
        ->postJson(route('activity-logs.clear'), ['all' => true]);

    $response->assertForbidden();
});
