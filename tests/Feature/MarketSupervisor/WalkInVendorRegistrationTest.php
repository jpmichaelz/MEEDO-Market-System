<?php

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
