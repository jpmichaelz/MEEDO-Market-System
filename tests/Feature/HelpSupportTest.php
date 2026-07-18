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

test('revenue clerk help content focuses on recording payments', function () {
    $user = User::factory()->create([
        'role' => UserRole::REVENUE_CLERK_COLLECTOR,
    ]);

    $this->actingAs($user)
        ->get(route('help'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->where('help.role_label', 'Revenue Clerk Collector')
            ->where('help.overview', fn (string $overview) => str_contains($overview, 'collect and record'))
        );
});
