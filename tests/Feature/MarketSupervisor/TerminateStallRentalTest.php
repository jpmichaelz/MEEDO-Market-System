<?php

use App\Enums\UserRole;
use App\Models\Establishment;
use App\Models\RentalBill;
use App\Models\Section;
use App\Models\Stall;
use App\Models\StallRental;
use App\Models\User;
use App\Models\Vendor;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->supervisor = User::factory()->create([
        'role' => UserRole::SUPERVISOR,
    ]);

    $this->vendorUser = User::factory()->create([
        'role' => UserRole::VENDOR,
    ]);

    $this->vendor = Vendor::factory()->create([
        'user_id' => $this->vendorUser->user_id,
        'supervisor_id' => $this->supervisor->user_id,
        'approval_status' => 'approved',
    ]);

    $this->establishment = Establishment::create([
        'name' => 'public_market',
    ]);

    $this->section = Section::create([
        'section_name' => 'Dry Goods',
    ]);

    $this->stall = Stall::create([
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'stall_number' => 'STALL-TEST-101',
        'rental_rate' => 1000.00,
        'status' => 'occupied',
    ]);

    $this->rental = StallRental::create([
        'vendor_id' => $this->vendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'rental_status' => 'active',
        'occupancy_start_date' => now()->subMonth()->format('Y-m-d'),
        'start_date' => now()->subMonth()->format('Y-m-d'),
        'end_date' => now()->addMonth()->format('Y-m-d'),
        'monthly_rent' => 1000.00,
        'total_amount' => 1000.00,
        'current_balance' => 0.00,
        'payment_status' => 'paid',
    ]);
});

test('market supervisor can terminate an active stall rental contract', function () {
    $response = $this->actingAs($this->supervisor)
        ->from('/market-supervisor/manage-vendors/1')
        ->patch(route('market-supervisor.stall-rentals.terminate', $this->rental->rental_id), [
            'termination_reason' => 'voluntary',
            'termination_notes' => 'Vendor voluntary surrender.',
        ]);

    $response->assertStatus(302);
    $response->assertSessionHas('success');

    $this->rental->refresh();
    $this->stall->refresh();

    expect($this->rental->rental_status)->toBe('terminated');
    expect($this->rental->termination_reason)->toBe('voluntary');
    expect($this->rental->terminated_by)->toBe($this->supervisor->user_id);
    expect($this->stall->status)->toBe('available');
});

test('market supervisor cannot terminate rental with unpaid balance without override', function () {
    RentalBill::create([
        'rental_id' => $this->rental->rental_id,
        'bill_number' => 'BILL-TEST-001',
        'billing_month' => now()->startOfMonth()->format('Y-m-d'),
        'due_date' => now()->addDays(5)->format('Y-m-d'),
        'amount_due' => 500.00,
        'amount_paid' => 0.00,
        'status' => 'pending',
    ]);

    $this->rental->update(['current_balance' => 500.00]);

    $response = $this->actingAs($this->supervisor)
        ->from('/market-supervisor/manage-vendors/1')
        ->patch(route('market-supervisor.stall-rentals.terminate', $this->rental->rental_id), [
            'termination_reason' => 'voluntary',
            'balance_override' => 0,
        ]);

    $response->assertStatus(302);
    $response->assertSessionHas('error');

    $this->rental->refresh();
    expect($this->rental->rental_status)->toBe('active');
});

test('market supervisor can terminate rental with balance when override and notes are provided', function () {
    RentalBill::create([
        'rental_id' => $this->rental->rental_id,
        'bill_number' => 'BILL-TEST-002',
        'billing_month' => now()->startOfMonth()->format('Y-m-d'),
        'due_date' => now()->addDays(5)->format('Y-m-d'),
        'amount_due' => 500.00,
        'amount_paid' => 0.00,
        'status' => 'pending',
    ]);

    $response = $this->actingAs($this->supervisor)
        ->from('/market-supervisor/manage-vendors/1')
        ->patch(route('market-supervisor.stall-rentals.terminate', $this->rental->rental_id), [
            'termination_reason' => 'voluntary',
            'balance_override' => 1,
            'balance_override_notes' => 'Vendor paid cash directly to supervisor.',
        ]);

    $response->assertStatus(302);
    $response->assertSessionHas('success');

    $this->rental->refresh();
    expect($this->rental->rental_status)->toBe('terminated');
    expect($this->rental->balance_override)->toBeTrue();
    expect($this->rental->balance_override_notes)->toBe('Vendor paid cash directly to supervisor.');
});

test('vendor role cannot terminate contract directly', function () {
    $response = $this->actingAs($this->vendorUser)
        ->patch(route('market-supervisor.stall-rentals.terminate', $this->rental->rental_id), [
            'termination_reason' => 'voluntary',
        ]);

    $response->assertStatus(403);
});

test('vendor can submit contract termination request', function () {
    $response = $this->actingAs($this->vendorUser)
        ->post(route('vendor.stall-rentals.request-termination', $this->rental->rental_id), [
            'termination_reason' => 'business_closure',
            'termination_notes' => 'Closing business due to relocation.',
        ]);

    $response->assertRedirect();
    $response->assertSessionHas('success');

    $this->rental->refresh();
    expect($this->rental->termination_request_status)->toBe('pending');
    expect($this->rental->termination_requested_by)->toBe($this->vendorUser->user_id);
    expect($this->rental->termination_reason)->toBe('business_closure');
});

test('vendor can submit contract termination request with bankruptcy reason', function () {
    $response = $this->actingAs($this->vendorUser)
        ->post(route('vendor.stall-rentals.request-termination', $this->rental->rental_id), [
            'termination_reason' => 'bankruptcy',
            'termination_notes' => 'Unable to sustain operations due to financial insolvency.',
        ]);

    $response->assertRedirect();
    $response->assertSessionHas('success');

    $this->rental->refresh();
    expect($this->rental->termination_request_status)->toBe('pending');
    expect($this->rental->termination_reason)->toBe('bankruptcy');
});

test('vendor can submit contract termination request with specified other reason', function () {
    $response = $this->actingAs($this->vendorUser)
        ->post(route('vendor.stall-rentals.request-termination', $this->rental->rental_id), [
            'termination_reason' => 'other',
            'other_reason_details' => 'Family medical emergency and emergency relocation',
            'termination_notes' => 'Handover keys next week.',
        ]);

    $response->assertRedirect();
    $response->assertSessionHas('success');

    $this->rental->refresh();
    expect($this->rental->termination_request_status)->toBe('pending');
    expect($this->rental->termination_reason)->toBe('other');
    expect($this->rental->termination_notes)->toContain('[Specified Reason: Family medical emergency and emergency relocation]');
    expect($this->rental->termination_notes)->toContain('Handover keys next week.');
});

test('vendor fails validation when submitting other reason without specifying details', function () {
    $response = $this->actingAs($this->vendorUser)
        ->post(route('vendor.stall-rentals.request-termination', $this->rental->rental_id), [
            'termination_reason' => 'other',
            'other_reason_details' => '',
        ]);

    $response->assertSessionHasErrors(['other_reason_details']);
});

test('blacklisted vendor terminated for non_payment cannot submit new rental application', function () {
    $this->rental->update([
        'rental_status' => 'terminated',
        'termination_reason' => 'non_payment',
    ]);

    $newStall = Stall::create([
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'stall_number' => 'STALL-TEST-102',
        'rental_rate' => 1000.00,
        'status' => 'available',
    ]);

    $response = $this->actingAs($this->vendorUser)
        ->postJson(route('vendor.rental-application.store'), [
            'selectedStall' => $newStall->stall_id,
            'name' => 'John Doe',
            'address' => 'Sample Address',
            'birthdate' => '1990-01-01',
            'sex' => 'male',
            'residence' => 'Sample Residence',
            'civilStatus' => 'single',
            'occupation' => 'Vendor',
            'annualGrossIncome' => 50000,
            'contact_number' => '09123456789',
        ]);

    $response->assertStatus(422);
    $response->assertJsonValidationErrors(['selectedStall']);
});
