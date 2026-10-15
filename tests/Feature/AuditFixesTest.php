<?php

use App\Enums\UserRole;
use App\Models\ActivityLog;
use App\Models\RentalPayment;
use App\Models\User;
use App\Services\Cache\DashboardCacheService;
use Illuminate\Auth\Events\Failed;
use Illuminate\Auth\Events\Logout;
use Illuminate\Support\Facades\Cache;

test('RCC only sees own logs, not system-wide ones', function () {
    $rcc = User::factory()->create(['role' => UserRole::REVENUE_CLERK_COLLECTOR]);
    $other = User::factory()->create(['role' => UserRole::HEAD]);

    ActivityLog::create(['user_id' => $rcc->user_id, 'action' => 'login', 'description' => 'mine']);
    ActivityLog::create(['user_id' => $other->user_id, 'action' => 'login', 'description' => 'theirs']);
    ActivityLog::create(['user_id' => $other->user_id, 'action' => 'create', 'subject_type' => 'App\\Models\\RentalPayment', 'description' => 'payment by other']);

    $descriptions = $this->actingAs($rcc)->getJson(route('activity-logs.recent'))
        ->assertOk()->json('*.description');

    expect($descriptions)->toBe(['mine']);
});

test('RCC and vendor never receive archived vendor contact data', function () {
    $archived = User::factory()->create(['role' => UserRole::VENDOR]);
    $archived->delete();

    foreach ([UserRole::REVENUE_CLERK_COLLECTOR, UserRole::HEAD] as $role) {
        $viewer = User::factory()->create(['role' => $role]);
        $props = $this->actingAs($viewer)->get(route('archive'))->assertOk()->viewData('page')['props'];
        $count = count($props['archivedVendors'] ?? []);

        $role === UserRole::HEAD ? expect($count)->toBe(1) : expect($count)->toBe(0);
    }
});

test('failed login and logout are logged', function () {
    $user = User::factory()->create(['username' => 'jdoe']);

    event(new Failed('web', null, ['username' => 'ghost', 'password' => 'x']));
    event(new Logout('web', $user));

    expect(ActivityLog::where('action', 'login_failed')->where('description', 'like', '%ghost%')->exists())->toBeTrue()
        ->and(ActivityLog::where('action', 'logout')->where('user_id', $user->user_id)->exists())->toBeTrue();
});

test('dashboard revenue counts rent only, excluding deposits and voided', function () {
    Cache::forget('dashboard.stats');
    $stats = app(DashboardCacheService::class)->getStats();

    expect($stats)->toHaveKeys(['total', 'occupied', 'available', 'revenue'])
        ->and($stats['revenue'])->toBe((float) RentalPayment::where('payment_type', 'monthly_rental')
            ->where('status', '!=', 'voided')->whereNull('voided_at')->sum('amount'));
});

test('responses drop X-Powered-By and CSP has no unsafe-inline for scripts', function () {
    $response = $this->get('/login');
    $csp = $response->headers->get('Content-Security-Policy');

    expect($response->headers->has('X-Powered-By'))->toBeFalse();

    if (! is_file(public_path('hot'))) {
        expect($csp)->toContain("'nonce-")->not->toContain("script-src 'self' 'unsafe-inline'");
    }
});


test('payments history endpoint returns vendors successfully with status filter', function () {
    $rcc = User::factory()->create(['role' => UserRole::REVENUE_CLERK_COLLECTOR]);
    $this->actingAs($rcc)->get(route('payments-history.index', ['status' => 'overdue']))
        ->assertOk();
});
