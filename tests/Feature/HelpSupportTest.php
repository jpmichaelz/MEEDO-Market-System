<?php

use App\Enums\UserRole;
use App\Models\User;

test('guests cannot view help and support', function () {
    $this->get(route('help'))->assertRedirect(route('login'));
});

test('each role can view their help and support page', function (UserRole $role) {
    $user = User::factory()->create([
        'role' => $role,
    ]);

    $this->actingAs($user)
        ->get(route('help'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Help/Index')
            ->has('help')
            ->where('help.role', $role->value)
            ->has('help.steps')
            ->has('help.faqs')
            ->has('help.reminders')
            ->has('help.quick_links')
        );
})->with([
    UserRole::VENDOR,
    UserRole::SUPERVISOR,
    UserRole::REVENUE_CLERK_COLLECTOR,
    UserRole::HEAD,
]);

test('vendor help content mentions letter of intent', function () {
    $user = User::factory()->create([
        'role' => UserRole::VENDOR,
    ]);

    $this->actingAs($user)
        ->get(route('help'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('help.role_label', 'Vendor')
            ->where('help.overview', fn (string $overview) => str_contains($overview, 'Letter of Intent'))
        );
});

test('vendor help content specifies jpg png only, 3 steps, and 5000 deposit', function () {
    $user = User::factory()->create([
        'role' => UserRole::VENDOR,
    ]);

    $response = $this->actingAs($user)
        ->get(route('help'))
        ->assertOk();

    $help = $response->viewData('page')['props']['help'];
    $json = json_encode($help);

    expect($json)
        ->toContain('JPG or PNG')
        ->toContain('3 steps')
        ->toContain('5,000');
});

test('rcc help content specifies where voids occur and 100000 cap', function () {
    $user = User::factory()->create([
        'role' => UserRole::REVENUE_CLERK_COLLECTOR,
    ]);

    $response = $this->actingAs($user)
        ->get(route('help'))
        ->assertOk();

    $help = $response->viewData('page')['props']['help'];
    $json = json_encode($help);

    expect($json)
        ->toContain('Payments History')
        ->toContain('100,000');
});

test('supervisor help content specifies current tab names', function () {
    $user = User::factory()->create([
        'role' => UserRole::SUPERVISOR,
    ]);

    $response = $this->actingAs($user)
        ->get(route('help'))
        ->assertOk();

    $help = $response->viewData('page')['props']['help'];
    $json = json_encode($help);

    expect($json)
        ->toContain('Payment Ledgers')
        ->toContain('Analytics & Performance')
        ->toContain('Reports Generator');
});
