<?php

use App\Models\User;
use App\Models\Vendor;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->supervisor = User::factory()->create(['role' => 'market_supervisor']);

    $this->user = User::factory()->create([
        'role' => 'vendor',
    ]);

    $this->vendor = Vendor::create([
        'user_id' => $this->user->user_id,
        'first_name' => 'OriginalFirst',
        'last_name' => 'OriginalLast',
        'email' => 'original@example.com',
        'contact_number' => '09111111111',
        'address' => 'Old Address 123',
        'approval_status' => 'approved',
    ]);
});

test('market supervisor editing vendor profile updates vendors table directly', function () {
    $response = $this->actingAs($this->supervisor)->patch(
        route('market-supervisor.vendors.update', $this->vendor->vendor_id),
        [
            'first_name' => 'UpdatedFirst',
            'last_name' => 'UpdatedLast',
            'email' => 'updated@example.com',
            'contact_number' => '09999999999',
            'address' => 'New Modern Address 456',
        ]
    );

    $response->assertSessionHasNoErrors();
    $response->assertRedirect();

    // Verify vendors table
    $this->vendor->refresh();
    expect($this->vendor->first_name)->toBe('UpdatedFirst')
        ->and($this->vendor->last_name)->toBe('UpdatedLast')
        ->and($this->vendor->email)->toBe('updated@example.com')
        ->and($this->vendor->contact_number)->toBe('09999999999')
        ->and($this->vendor->address)->toBe('New Modern Address 456');
});

test('market supervisor editing vendor profile using user_id also updates vendors table', function () {
    $response = $this->actingAs($this->supervisor)->patch(
        route('market-supervisor.vendors.update', $this->user->user_id),
        [
            'first_name' => 'SecondUpdateFirst',
            'last_name' => 'SecondUpdateLast',
            'email' => 'second@example.com',
            'contact_number' => '09888888888',
            'address' => 'Second Address 789',
        ]
    );

    $response->assertSessionHasNoErrors();
    $response->assertRedirect();

    // Verify vendors table
    $this->vendor->refresh();
    expect($this->vendor->first_name)->toBe('SecondUpdateFirst')
        ->and($this->vendor->last_name)->toBe('SecondUpdateLast')
        ->and($this->vendor->email)->toBe('second@example.com')
        ->and($this->vendor->contact_number)->toBe('09888888888')
        ->and($this->vendor->address)->toBe('Second Address 789');
});
