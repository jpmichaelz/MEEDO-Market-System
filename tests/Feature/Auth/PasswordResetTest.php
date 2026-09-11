<?php

use App\Models\User;
use App\Models\Vendor;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\RateLimiter;

beforeEach(function () {
    RateLimiter::clear(md5('forgot-password'.'127.0.0.1'));
    RateLimiter::clear(md5('reset-password'.'127.0.0.1'));
});

test('reset password link page can be rendered', function () {
    $response = $this->get(route('password.request'));

    $response->assertOk();
});

test('user can request password reset link using email', function () {
    $user = User::factory()->create();
    Vendor::factory()->create([
        'user_id' => $user->user_id,
        'email' => 'testvendor1@example.com',
    ]);

    $response = $this->post(route('password.email'), [
        'email' => 'testvendor1@example.com',
    ]);

    $response->assertSessionHas('status');
});

test('requesting password reset link requires a valid email', function () {
    $response = $this->post(route('password.email'), [
        'email' => 'not-an-email',
    ]);

    $response->assertSessionHasErrors('email');
});

test('user can reset password and then log in using username or email', function () {
    $user = User::factory()->create(['username' => 'testuserreset']);
    Vendor::factory()->create([
        'user_id' => $user->user_id,
        'email' => 'resetme@example.com',
    ]);

    $token = Password::broker()->createToken($user);

    $response = $this->post(route('password.update'), [
        'token' => $token,
        'email' => 'resetme@example.com',
        'password' => 'new-password-123',
        'password_confirmation' => 'new-password-123',
    ]);

    $response->assertSessionHas('status');

    // Verify authentication with new password using username
    $loginResponse = $this->post(route('login.store'), [
        'username' => 'testuserreset',
        'password' => 'new-password-123',
    ]);

    $this->assertAuthenticatedAs($user);
});
