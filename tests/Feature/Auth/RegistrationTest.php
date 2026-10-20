<?php

use App\Models\LetterOfIntent;
use App\Models\User;
use App\Models\Vendor;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\RateLimiter;

beforeEach(function () {
    RateLimiter::clear(md5('registration:127.0.0.1'));
    RateLimiter::clear(md5('registration'.'127.0.0.1'));
    RateLimiter::clear(md5('127.0.0.1'));
});

test('registration screen can be rendered', function () {
    $response = $this->get(route('register'));

    $response->assertOk();
});

test('new users can register', function () {
    $file = UploadedFile::fake()->image('loi.jpg');

    $response = $this->post(route('register.store'), [
        'username' => 'testuser',
        'email' => 'test@example.com',
        'first_name' => 'Test',
        'last_name' => 'User',
        'address' => 'Barangay Test, Test City, Test Province, Region X',
        'contact_number' => '09123456789',
        'password' => 'Password123!',
        'password_confirmation' => 'Password123!',
        'birthdate' => '1995-05-15',
        'sex' => 'male',
        'occupation' => 'Vendor',
        'loi_file' => $file,
    ]);

    $this->assertAuthenticated();

    // Verify user was created in users table
    $user = User::where('username', 'testuser')->first();
    expect($user)->not->toBeNull()
        ->and($user->role->value)->toBe('vendor');

    // Verify vendor was created in vendors table
    $vendor = Vendor::where('user_id', $user->user_id)->first();
    expect($vendor)->not->toBeNull()
        ->and($vendor->email)->toBe('test@example.com')
        ->and($vendor->first_name)->toBe('Test')
        ->and($vendor->last_name)->toBe('User')
        ->and($vendor->address)->toBe('Barangay Test, Test City, Test Province, Region X')
        ->and($vendor->contact_number)->toBe('09123456789')
        ->and($vendor->birthdate)->toBe('1995-05-15')
        ->and($vendor->sex)->toBe('male')
        ->and($vendor->occupation)->toBe('Vendor')
        ->and($vendor->approval_status)->toBe('pending');

    // Verify LOI record was created
    $loi = LetterOfIntent::where('vendor_id', $vendor->vendor_id)->first();
    expect($loi)->not->toBeNull()
        ->and($loi->approval_status)->toBe('pending')
        ->and($loi->file_name)->toBe('loi.jpg');
});

test('registration requires all mandatory fields', function () {
    $response = $this->post(route('register.store'), []);

    $response->assertSessionHasErrors([
        'username',
        'email',
        'first_name',
        'last_name',
        'password',
        'contact_number',
        'birthdate',
        'sex',
        'occupation',
        'loi_file',
    ]);
});

test('registration requires a unique username', function () {
    User::factory()->create(['username' => 'existinguser']);

    $response = $this->post(route('register.store'), [
        'username' => 'existinguser',
        'email' => 'new@example.com',
        'first_name' => 'New',
        'last_name' => 'User',
        'address' => 'Test Address',
        'contact_number' => '09123456789',
        'password' => 'Password123!',
        'password_confirmation' => 'Password123!',
        'birthdate' => '1995-05-15',
        'sex' => 'male',
        'occupation' => 'Vendor',
    ]);

    $response->assertSessionHasErrors('username');
});

test('registration requires password confirmation to match', function () {
    $response = $this->post(route('register.store'), [
        'username' => 'testuser',
        'email' => 'test@example.com',
        'first_name' => 'Test',
        'last_name' => 'User',
        'address' => 'Test Address',
        'contact_number' => '09123456789',
        'password' => 'Password123!',
        'password_confirmation' => 'DifferentPassword123!',
        'birthdate' => '1995-05-15',
        'sex' => 'male',
        'occupation' => 'Vendor',
    ]);

    $response->assertSessionHasErrors('password');
});

test('registration enforces password symbols requirement', function () {
    $response = $this->post(route('register.store'), [
        'username' => 'testuser',
        'email' => 'test@example.com',
        'first_name' => 'Test',
        'last_name' => 'User',
        'address' => 'Test Address',
        'contact_number' => '09123456789',
        'password' => 'Password12345',
        'password_confirmation' => 'Password12345',
        'birthdate' => '1995-05-15',
        'sex' => 'male',
        'occupation' => 'Vendor',
    ]);

    $response->assertSessionHasErrors('password');
});

test('registration enforces valid Philippine contact number format', function () {
    $response = $this->post(route('register.store'), [
        'username' => 'testuser',
        'email' => 'test@example.com',
        'first_name' => 'Test',
        'last_name' => 'User',
        'address' => 'Test Address',
        'contact_number' => '08123456789', // Invalid prefix
        'password' => 'Password123!',
        'password_confirmation' => 'Password123!',
        'birthdate' => '1995-05-15',
        'sex' => 'male',
        'occupation' => 'Vendor',
    ]);

    $response->assertSessionHasErrors('contact_number');
});
