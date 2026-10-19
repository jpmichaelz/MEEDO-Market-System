<?php

use App\Models\LetterOfIntent;
use App\Models\User;
use App\Models\Vendor;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;

uses(RefreshDatabase::class);

test('market supervisor can successfully register a single walk-in vendor without schema crashes', function () {
    Storage::fake('public');

    $supervisor = User::factory()->create(['role' => 'market_supervisor']);

    $response = $this->actingAs($supervisor)
        ->from(route('market-supervisor.manage-vendors.index'))
        ->post(route('market-supervisor.walk-in.register'), [
            'first_name' => 'Pedro',
            'last_name' => 'Penduko',
            'email' => 'pedro.penduko@example.com',
            'contact_number' => '09171234567',
            'address' => 'Barangay 1, Balingasag, Misamis Oriental',
        ]);

    $response->assertSessionHasNoErrors();
    $response->assertRedirect(route('market-supervisor.manage-vendors.index'));

    // Assert Vendor was created
    $vendor = Vendor::where('email', 'pedro.penduko@example.com')->first();
    expect($vendor)->not->toBeNull();
    expect($vendor->first_name)->toBe('Pedro');
    expect($vendor->last_name)->toBe('Penduko');
    expect($vendor->record_source)->toBe('walk_in_digital');

    // Assert User was created without crashing
    $user = User::where('user_id', $vendor->user_id)->first();
    expect($user)->not->toBeNull();
    expect($user->role->value)->toBe('vendor');
    expect($user->username)->toBe('pedropenduko');
});

test('market supervisor walk-in registration rejects duplicate vendor email', function () {
    $supervisor = User::factory()->create(['role' => 'market_supervisor']);

    // Existing vendor with this email
    Vendor::factory()->create([
        'email' => 'existing.vendor@example.com',
    ]);

    $response = $this->actingAs($supervisor)->post(route('market-supervisor.walk-in.register'), [
        'first_name' => 'Juan',
        'last_name' => 'Dela Cruz',
        'email' => 'existing.vendor@example.com',
        'contact_number' => '09179876543',
        'address' => 'Barangay 2, Balingasag',
    ]);

    $response->assertSessionHasErrors(['email']);
});

test('market supervisor walk-in registration normalizes contact numbers with country code or missing leading zero', function () {
    $supervisor = User::factory()->create(['role' => 'market_supervisor']);

    $response = $this->actingAs($supervisor)->post(route('market-supervisor.walk-in.register'), [
        'first_name' => 'Maria',
        'last_name' => 'Makiling',
        'email' => 'maria.makiling@example.com',
        'contact_number' => '639181234567', // 639... format
        'address' => 'Barangay 3, Balingasag',
    ]);

    $response->assertSessionHasNoErrors();
    $vendor = Vendor::where('email', 'maria.makiling@example.com')->first();
    expect($vendor)->not->toBeNull();
    expect($vendor->contact_number)->toBe('09181234567');
});

test('market supervisor walk-in registration rejects invalid contact numbers', function () {
    $supervisor = User::factory()->create(['role' => 'market_supervisor']);

    $response = $this->actingAs($supervisor)->post(route('market-supervisor.walk-in.register'), [
        'first_name' => 'Invalid',
        'last_name' => 'Phone',
        'email' => 'invalid.phone@example.com',
        'contact_number' => '12345',
        'address' => 'Barangay 4, Balingasag',
    ]);

    $response->assertSessionHasErrors(['contact_number']);
});

test('market supervisor walk-in registration succeeds without email and generates fallback email', function () {
    $supervisor = User::factory()->create(['role' => 'market_supervisor']);

    $response = $this->actingAs($supervisor)->post(route('market-supervisor.walk-in.register'), [
        'first_name' => 'Nanay',
        'last_name' => 'Rosa',
        'email' => '', // No email provided
        'contact_number' => '09171112222',
        'address' => 'Barangay 5, Balingasag',
    ]);

    $response->assertSessionHasNoErrors();
    $user = User::where('username', 'nanayrosa')->first();
    expect($user)->not->toBeNull();
    expect($user->vendor)->not->toBeNull();
    expect($user->vendor->email)->toBe('vendor_nanayrosa@balingasag-market.local');
});

test('market supervisor walk-in registration approves immediately when paper LOI verified is checked', function () {
    $supervisor = User::factory()->create(['role' => 'market_supervisor']);

    $response = $this->actingAs($supervisor)->post(route('market-supervisor.walk-in.register'), [
        'first_name' => 'Cardo',
        'last_name' => 'Dalisay',
        'email' => 'cardo@example.com',
        'contact_number' => '09173334444',
        'address' => 'Barangay 6, Balingasag',
        'paper_loi_verified' => true,
    ]);

    $response->assertSessionHasNoErrors();
    $vendor = Vendor::where('email', 'cardo@example.com')->first();
    expect($vendor)->not->toBeNull();
    expect($vendor->approval_status)->toBe('approved');
    expect($vendor->loi_required_by)->toBeNull();

    $loi = LetterOfIntent::where('vendor_id', $vendor->vendor_id)->first();
    expect($loi)->not->toBeNull();
    expect($loi->approval_status)->toBe('approved');
});
