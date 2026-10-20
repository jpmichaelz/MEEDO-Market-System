<?php

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('unauthenticated access to head users routes redirects to login without 500 error', function () {
    $response = $this->get('/head/manage-users');
    $response->assertRedirect('/login');

    $responseAlias = $this->get('/head/users');
    $responseAlias->assertRedirect('/login');
});

test('authenticated non-head user receives 403 on head users routes', function () {
    $vendor = User::factory()->create([
        'role' => UserRole::VENDOR,
    ]);

    $response = $this->actingAs($vendor)->get('/head/manage-users');
    $response->assertStatus(403);
});

test('unsupported HTTP method returns 405 error response', function () {
    // GET /logout is not supported (Fortify uses POST /logout)
    $response = $this->get('/logout');
    $response->assertStatus(405);
});

test('malformed query array does not crash vendor search', function () {
    $supervisor = User::factory()->create([
        'role' => UserRole::SUPERVISOR,
    ]);

    $response = $this->actingAs($supervisor)
        ->get(route('market-supervisor.manage-vendors.index', ['search' => ['bad', 'array']]));

    $response->assertOk();
});

test('malformed query array does not crash activity log search', function () {
    $supervisor = User::factory()->create([
        'role' => UserRole::SUPERVISOR,
    ]);

    $response = $this->actingAs($supervisor)
        ->get(route('activity-logs.index', ['search' => ['bad', 'array']]));

    $response->assertOk();
});
