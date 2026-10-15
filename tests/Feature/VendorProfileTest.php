<?php

use App\Enums\UserRole;
use App\Models\User;
use App\Models\Vendor;

test('vendor profile update succeeds without 500 column error', function () {
    $user = User::factory()->create(['role' => UserRole::VENDOR]);
    $vendor = Vendor::factory()->create(['user_id' => $user->user_id]);

    $this->actingAs($user)->patch(route('profile.update'), [
        'username' => $user->username,
        'first_name' => $vendor->first_name,
        'last_name' => $vendor->last_name,
        'email' => $vendor->email,
        'contact_number' => $vendor->contact_number,
    ])->assertRedirect(route('profile.edit'))
        ->assertSessionHasNoErrors();
});

test('vendor profile update preserves vendor fields when unchanged', function () {
    $user = User::factory()->create(['role' => UserRole::VENDOR]);
    $vendor = Vendor::factory()->create([
        'user_id' => $user->user_id,
        'first_name' => 'OriginalFirst',
        'last_name' => 'OriginalLast',
        'contact_number' => '09123456789',
    ]);

    $this->actingAs($user)->patch(route('profile.update'), [
        'username' => $user->username,
        'first_name' => $vendor->first_name,
        'last_name' => $vendor->last_name,
        'email' => $vendor->email,
        'contact_number' => $vendor->contact_number,
    ])->assertRedirect(route('profile.edit'))
        ->assertSessionHasNoErrors();

    $vendor->refresh();
    expect($vendor->first_name)->toBe('OriginalFirst')
        ->and($vendor->last_name)->toBe('OriginalLast')
        ->and($vendor->contact_number)->toBe('09123456789');
});
