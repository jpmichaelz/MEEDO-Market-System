<?php

use App\Models\User;
use App\Models\Vendor;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\RateLimiter;

beforeEach(function () {
    RateLimiter::clear(md5('forgot-password:127.0.0.1'));
    RateLimiter::clear(md5('forgot-password'.'127.0.0.1'));
    RateLimiter::clear(md5('reset-password:127.0.0.1'));
    RateLimiter::clear(md5('reset-password'.'127.0.0.1'));
    RateLimiter::clear(md5('127.0.0.1'));
});

test('reset password link page can be rendered', function () {
    $response = $this->get(route('password.request'));

    $response->assertOk();
});

test('user can request password reset link using email', function () {
    Notification::fake();

    $email = 'testvendor_'.uniqid().'@example.com';
    $user = User::factory()->create();
    Vendor::factory()->create([
        'user_id' => $user->user_id,
        'email' => $email,
    ]);

    $response = $this->post(route('password.email'), [
        'email' => $email,
    ]);

    $response->assertSessionHas('status');
    Notification::assertSentTo($user, ResetPassword::class);
});

test('requesting password reset link requires a valid email', function () {
    $response = $this->post(route('password.email'), [
        'email' => 'not-an-email',
    ]);

    $response->assertSessionHasErrors('email');
});

test('user can reset password and then log in using username or email', function () {
    $username = 'testuser_'.uniqid();
    $email = 'reset_'.uniqid().'@example.com';

    $user = User::factory()->create(['username' => $username]);
    Vendor::factory()->create([
        'user_id' => $user->user_id,
        'email' => $email,
    ]);

    $token = Password::broker()->createToken($user);

    $response = $this->post(route('password.update'), [
        'token' => $token,
        'email' => $email,
        'password' => 'new-password-123',
        'password_confirmation' => 'new-password-123',
    ]);

    $response->assertSessionHas('status');

    // Verify authentication with new password using username
    $loginResponse = $this->post(route('login.store'), [
        'username' => $username,
        'password' => 'new-password-123',
    ]);

    $this->assertAuthenticatedAs($user);
});
