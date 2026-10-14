<?php

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('head can create a market supervisor account', function () {
    $head = User::factory()->create([
        'role' => UserRole::HEAD,
    ]);

    $userData = [
        'first_name' => 'John',
        'last_name' => 'Doe',
        'username' => 'supervisor_john',
        'email' => 'john.supervisor@example.com',
        'contact_number' => '09123456789',
        'password' => 'Password123!',
        'password_confirmation' => 'Password123!',
        'role' => UserRole::SUPERVISOR->value,
    ];

    $response = $this->actingAs($head)
        ->post(route('head.users.store'), $userData);

    $response->assertRedirect(route('head.manage-users'));
    $response->assertSessionHas('success', 'Supervisor created successfully');

    $this->assertDatabaseHas('users', [
        'username' => 'supervisor_john',
        'role' => UserRole::SUPERVISOR->value,
    ]);

    $user = User::where('username', 'supervisor_john')->first();

    $this->assertDatabaseHas('staff', [
        'user_id' => $user->user_id,
        'first_name' => 'John',
        'last_name' => 'Doe',
        'email' => 'john.supervisor@example.com',
        'contact_number' => '09123456789',
        'position' => 'Market Supervisor',
        'employment_status' => 'active',
    ]);
});

test('head can create a revenue clerk collector account', function () {
    $head = User::factory()->create([
        'role' => UserRole::HEAD,
    ]);

    $userData = [
        'first_name' => 'Jane',
        'last_name' => 'Smith',
        'username' => 'rcc_jane',
        'email' => 'jane.rcc@example.com',
        'contact_number' => '09987654321',
        'password' => 'Password123!',
        'password_confirmation' => 'Password123!',
        'role' => UserRole::REVENUE_CLERK_COLLECTOR->value,
    ];

    $response = $this->actingAs($head)
        ->post(route('head.users.store'), $userData);

    $response->assertRedirect(route('head.manage-users'));
    $response->assertSessionHas('success', 'Supervisor created successfully');

    $this->assertDatabaseHas('users', [
        'username' => 'rcc_jane',
        'role' => UserRole::REVENUE_CLERK_COLLECTOR->value,
    ]);

    $user = User::where('username', 'rcc_jane')->first();

    $this->assertDatabaseHas('staff', [
        'user_id' => $user->user_id,
        'first_name' => 'Jane',
        'last_name' => 'Smith',
        'email' => 'jane.rcc@example.com',
        'contact_number' => '09987654321',
        'position' => 'Revenue Clerk Collector',
        'employment_status' => 'active',
    ]);
});

test('non-head users cannot create supervisor or rcc accounts', function () {
    $supervisor = User::factory()->create([
        'role' => UserRole::SUPERVISOR,
    ]);

    $userData = [
        'first_name' => 'Unauthorized',
        'last_name' => 'User',
        'username' => 'unauthorized_user',
        'email' => 'unauthorized@example.com',
        'contact_number' => '09000000000',
        'password' => 'Password123!',
        'password_confirmation' => 'Password123!',
        'role' => UserRole::SUPERVISOR->value,
    ];

    $response = $this->actingAs($supervisor)
        ->post(route('head.users.store'), $userData);

    $response->assertStatus(403);
    $this->assertDatabaseMissing('users', [
        'username' => 'unauthorized_user',
    ]);
});

test('creating user fails validation if required fields are missing', function () {
    $head = User::factory()->create([
        'role' => UserRole::HEAD,
    ]);

    $response = $this->actingAs($head)
        ->post(route('head.users.store'), []);

    $response->assertSessionHasErrors([
        'first_name',
        'last_name',
        'username',
        'email',
        'contact_number',
        'password',
        'role',
    ]);
});
