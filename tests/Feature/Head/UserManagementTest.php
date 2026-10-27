<?php

use App\Enums\UserRole;
use App\Models\User;
use App\Models\Vendor;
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

test('head can search users by numeric user id and with hashtag', function () {
    $head = User::factory()->create([
        'role' => UserRole::HEAD,
        'username' => 'head_search_tester',
    ]);

    $targetUser = User::factory()->create([
        'role' => UserRole::VENDOR,
        'username' => 'vendor_target_unique',
    ]);

    $otherUser = User::factory()->create([
        'role' => UserRole::VENDOR,
        'username' => 'vendor_other_unique',
    ]);

    $response = $this->actingAs($head)
        ->get(route('head.manage-users', ['search' => (string) $targetUser->user_id]));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('Head/Manage-Users/Index')
        ->has('initialUsers.data', 1)
        ->where('initialUsers.data.0.user_id', $targetUser->user_id)
    );

    // Also with # prefix
    $responseHash = $this->actingAs($head)
        ->get(route('head.manage-users', ['search' => '#'.$targetUser->user_id]));

    $responseHash->assertOk();
    $responseHash->assertInertia(fn ($page) => $page
        ->where('initialUsers.data.0.user_id', $targetUser->user_id)
    );

    // Also via client AJAX filter request
    $responseJson = $this->actingAs($head)
        ->withHeaders([
            'X-Requested-With' => 'XMLHttpRequest',
            'Accept' => 'application/json',
        ])
        ->get(route('head.manage-users', ['search' => (string) $targetUser->user_id]));

    $responseJson->assertOk();
    $responseJson->assertJsonPath('data.0.user_id', $targetUser->user_id);
    $responseJson->assertJsonCount(1, 'data');
});

test('head user search handles array search input safely without crashing', function () {
    $head = User::factory()->create([
        'role' => UserRole::HEAD,
    ]);

    $response = $this->actingAs($head)
        ->get(route('head.manage-users', ['search' => ['malformed', 'array']]));

    $response->assertOk();
});

test('head can filter users by supervisor', function () {
    $head = User::factory()->create([
        'role' => UserRole::HEAD,
    ]);

    $supervisor = User::factory()->create([
        'role' => UserRole::SUPERVISOR,
    ]);

    $otherSupervisor = User::factory()->create([
        'role' => UserRole::SUPERVISOR,
    ]);

    $vendorAssigned = User::factory()->create([
        'role' => UserRole::VENDOR,
    ]);
    Vendor::factory()->create([
        'user_id' => $vendorAssigned->user_id,
        'supervisor_id' => $supervisor->user_id,
    ]);

    $vendorOther = User::factory()->create([
        'role' => UserRole::VENDOR,
    ]);
    Vendor::factory()->create([
        'user_id' => $vendorOther->user_id,
        'supervisor_id' => $otherSupervisor->user_id,
    ]);

    $response = $this->actingAs($head)
        ->get(route('head.manage-users', ['supervisor_id' => $supervisor->user_id]));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('Head/Manage-Users/Index')
        // Should contain supervisor himself and assigned vendor
        ->has('initialUsers.data', 2)
    );
});

test('head creating user requires symbols in password', function () {
    $head = User::factory()->create([
        'role' => UserRole::HEAD,
    ]);

    $userData = [
        'first_name' => 'John',
        'last_name' => 'Doe',
        'username' => 'supervisor_nosymbol',
        'email' => 'nosymbol@example.com',
        'contact_number' => '09123456789',
        'password' => 'Password12345', // Missing symbol
        'password_confirmation' => 'Password12345',
        'role' => UserRole::SUPERVISOR->value,
    ];

    $response = $this->actingAs($head)
        ->post(route('head.users.store'), $userData);

    $response->assertSessionHasErrors('password');
});

test('head creating user validates Philippine contact number format', function () {
    $head = User::factory()->create([
        'role' => UserRole::HEAD,
    ]);

    $userData = [
        'first_name' => 'John',
        'last_name' => 'Doe',
        'username' => 'supervisor_badphone',
        'email' => 'badphone@example.com',
        'contact_number' => '08123456789', // Invalid prefix
        'password' => 'Password123!',
        'password_confirmation' => 'Password123!',
        'role' => UserRole::SUPERVISOR->value,
    ];

    $response = $this->actingAs($head)
        ->post(route('head.users.store'), $userData);

    $response->assertSessionHasErrors('contact_number');
});
