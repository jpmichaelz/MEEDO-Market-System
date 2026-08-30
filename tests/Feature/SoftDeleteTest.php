<?php

use App\Enums\UserRole;
use App\Models\Establishment;
use App\Models\RentalBill;
use App\Models\RentalPayment;
use App\Models\Section;
use App\Models\Stall;
use App\Models\StallRental;
use App\Models\User;
use App\Models\Vendor;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->section = Section::factory()->create();
    $this->establishment = Establishment::factory()->create();
    $this->stall = Stall::factory()->create([
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'status' => 'occupied',
        'rental_rate' => 1500.00,
        'stall_number' => 'TEST-SOFT-01',
    ]);

    $this->supervisor = User::factory()->create(['role' => UserRole::SUPERVISOR]);
    $this->head = User::factory()->create(['role' => UserRole::HEAD]);

    $this->vendorUser = User::factory()->create(['role' => UserRole::VENDOR]);
    $this->vendor = Vendor::factory()->create([
        'user_id' => $this->vendorUser->user_id,
        'supervisor_id' => $this->supervisor->user_id,
        'approval_status' => 'approved',
    ]);

    $this->stallRental = StallRental::create([
        'vendor_id' => $this->vendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'start_date' => now()->toDateString(),
        'end_date' => now()->addYear()->toDateString(),
        'rental_status' => 'active',
        'monthly_rent' => 1500.00,
        'total_amount' => 18000.00,
        'payment_status' => 'unpaid',
        'current_balance' => 1500.00,
    ]);

    $this->bill = RentalBill::create([
        'rental_id' => $this->stallRental->rental_id,
        'bill_number' => 'BILL-SOFT-01',
        'billing_month' => now()->startOfMonth()->toDateString(),
        'due_date' => now()->addDays(15)->toDateString(),
        'amount_due' => 1500.00,
        'amount_paid' => 1500.00,
        'status' => 'paid',
    ]);

    $this->payment = RentalPayment::create([
        'rental_id' => $this->stallRental->rental_id,
        'bill_id' => $this->bill->bill_id,
        'amount' => 1500.00,
        'payment_date' => now()->toDateString(),
        'payment_method' => 'cash',
        'recorded_by' => $this->supervisor->user_id,
    ]);
});

test('supervisor soft-deleting a vendor archives records and preserves payments and bills', function () {
    $response = $this->actingAs($this->supervisor)
        ->delete(route('market-supervisor.vendors.destroy', ['id' => $this->vendorUser->user_id]));

    $response->assertRedirect();

    // User and Vendor should be soft deleted (deleted_at is NOT NULL)
    expect(User::find($this->vendorUser->user_id))->toBeNull();
    expect(User::withTrashed()->find($this->vendorUser->user_id)->deleted_at)->not->toBeNull();
    expect(Vendor::find($this->vendor->vendor_id))->toBeNull();
    expect(Vendor::withTrashed()->find($this->vendor->vendor_id)->deleted_at)->not->toBeNull();

    // Rental bills and payments must NOT be permanently erased
    expect(RentalBill::withTrashed()->find($this->bill->bill_id))->not->toBeNull();
    expect(RentalPayment::withTrashed()->find($this->payment->payment_id))->not->toBeNull();
    expect(RentalPayment::withTrashed()->where('payment_id', $this->payment->payment_id)->exists())->toBeTrue();
});

test('supervisor can restore an archived vendor', function () {
    // Soft delete first
    $this->actingAs($this->supervisor)
        ->delete(route('market-supervisor.vendors.destroy', ['id' => $this->vendorUser->user_id]));

    expect(User::find($this->vendorUser->user_id))->toBeNull();

    // Restore vendor
    $response = $this->actingAs($this->supervisor)
        ->post(route('market-supervisor.vendors.restore', ['id' => $this->vendorUser->user_id]));

    $response->assertRedirect();

    // Vendor and user should be restored
    expect(User::find($this->vendorUser->user_id))->not->toBeNull();
    expect(Vendor::find($this->vendor->vendor_id))->not->toBeNull();
});

test('supervisor and head can permanently delete an archived vendor', function () {
    // Soft delete first
    $this->actingAs($this->supervisor)
        ->delete(route('market-supervisor.vendors.destroy', ['id' => $this->vendorUser->user_id]));

    // Permanently force delete
    $response = $this->actingAs($this->supervisor)
        ->delete(route('market-supervisor.vendors.force-delete', ['id' => $this->vendorUser->user_id]));

    $response->assertRedirect();

    // Vendor and user should be completely purged
    expect(User::withTrashed()->find($this->vendorUser->user_id))->toBeNull();
    expect(Vendor::withTrashed()->find($this->vendor->vendor_id))->toBeNull();
});

test('archived vendors are displayed in the archive repository page', function () {
    // Soft delete vendor
    $this->actingAs($this->supervisor)
        ->delete(route('market-supervisor.vendors.destroy', ['id' => $this->vendorUser->user_id]));

    $response = $this->actingAs($this->supervisor)->get(route('archive'));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('Archive/Index')
        ->has('archivedVendors')
    );
});
