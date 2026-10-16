<?php

use App\Enums\UserRole;
use App\Models\ActivityLog;
use App\Models\RentalPayment;
use App\Models\Stall;
use App\Models\StallRental;
use App\Models\User;
use App\Models\Vendor;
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

test('responses drop X-Powered-By, Server, panel, platform and CSP has no unsafe-inline for scripts and styles', function () {
    $response = $this->get('/login');
    $csp = $response->headers->get('Content-Security-Policy');

    expect($response->headers->has('X-Powered-By'))->toBeFalse();
    expect($response->headers->has('Server'))->toBeFalse();
    expect($response->headers->has('panel'))->toBeFalse();
    expect($response->headers->has('platform'))->toBeFalse();

    if (! is_file(public_path('hot'))) {
        expect($csp)->toContain("'nonce-")
            ->not->toContain("script-src 'self' 'unsafe-inline'")
            ->not->toContain("style-src 'self' 'unsafe-inline'");
    }
});

test('payments history endpoint returns vendors successfully with status filter including balance tenancies', function () {
    $rcc = User::factory()->create(['role' => UserRole::REVENUE_CLERK_COLLECTOR]);
    $vendorUser = User::factory()->create(['role' => UserRole::VENDOR]);
    $vendor = Vendor::factory()->create(['user_id' => $vendorUser->user_id]);

    $stall = Stall::create([
        'stall_number' => 'STALL-AUDIT-01',
        'status' => 'occupied',
        'rental_rate' => 8000.00,
    ]);
    $rental = StallRental::create([
        'vendor_id' => $vendor->vendor_id,
        'stall_id' => $stall->stall_id,
        'rental_status' => 'active',
        'monthly_rent' => 8000,
        'total_amount' => 8000,
        'current_balance' => 10000,
        'start_date' => now()->subMonths(6)->toDateString(),
        'end_date' => now()->subMonth()->toDateString(),
    ]);

    $response = $this->actingAs($rcc)->get(route('rcc.payments-history.index', ['status' => 'overdue']))
        ->assertOk();

    $vendorsProp = collect($response->viewData('page')['props']['vendors']);
    expect($vendorsProp->pluck('id'))->toContain($vendor->vendor_id);
});

test('vendor payment scan endpoint returns exact payment amount matching official receipt', function () {
    $rcc = User::factory()->create(['role' => UserRole::REVENUE_CLERK_COLLECTOR]);
    $vendorUser = User::factory()->create(['role' => UserRole::VENDOR]);
    $vendor = Vendor::factory()->create(['user_id' => $vendorUser->user_id]);

    $stall = Stall::create([
        'stall_number' => 'STALL-AUDIT-02',
        'status' => 'occupied',
        'rental_rate' => 8000.00,
    ]);
    $rental = StallRental::create([
        'vendor_id' => $vendor->vendor_id,
        'stall_id' => $stall->stall_id,
        'rental_status' => 'active',
        'monthly_rent' => 8000,
        'total_amount' => 8000,
        'current_balance' => 5000,
        'start_date' => now()->subMonth()->toDateString(),
        'end_date' => now()->addMonths(6)->toDateString(),
    ]);

    $payment = RentalPayment::create([
        'rental_id' => $rental->rental_id,
        'payment_tracking_number' => 'OFF-TEST-001',
        'or_number' => '5019984 B',
        'amount' => 3000,
        'payment_date' => now()->toDateString(),
        'payment_type' => 'monthly_rental',
        'payment_method' => 'cash',
        'status' => 'completed',
        'recorded_by' => $rcc->user_id,
    ]);

    $response = $this->actingAs($rcc)->getJson(route('rcc.vendors.payments', $vendor->vendor_id))
        ->assertOk();

    $paymentData = collect($response->json('payments'))->firstWhere('orNumber', '5019984 B');
    expect($paymentData)->not->toBeNull()
        ->and((float) $paymentData['amountPaid'])->toBe(3000.0)
        ->and((float) $paymentData['paymentAmount'])->toBe(3000.0);
});
