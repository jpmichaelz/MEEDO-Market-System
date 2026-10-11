<?php

use App\Models\StallRental;
use App\Models\User;
use Database\Seeders\DelinquentVendorSeeder;
use Database\Seeders\EstablishmentSeeder;
use Database\Seeders\SectionSeeder;
use Database\Seeders\StallSeeder;

beforeEach(function () {
    $this->seed([
        EstablishmentSeeder::class,
        SectionSeeder::class,
        StallSeeder::class,
        DelinquentVendorSeeder::class,
    ]);
});

test('delinquent vendor seeder creates vendor with 3 overdue bills and accurate delinquent status', function () {
    $user = User::where('username', 'overdue_vendor')->first();
    expect($user)->not->toBeNull();

    $vendor = $user->vendor;
    expect($vendor)->not->toBeNull()
        ->and($vendor->approval_status)->toBe('approved')
        ->and($vendor->account_status)->toBe('active');

    $rental = StallRental::where('vendor_id', $vendor->vendor_id)
        ->where('rental_status', 'active')
        ->first();

    expect($rental)->not->toBeNull()
        ->and($rental->payment_status)->toBe('overdue')
        ->and((float) $rental->current_balance)->toBe(4500.00);

    $overdueBills = $rental->rentalBills()->where('status', 'overdue')->get();
    expect($overdueBills)->toHaveCount(3);

    // Verify vendor can view billing dashboard with 3 overdue bills
    $this->actingAs($user)
        ->get(route('vendor.billing.dashboard'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Vendor/Billing/Dashboard')
            ->where('summary.overdue_bills_count', 3)
            ->where('summary.current_balance', 4500)
        );
});
