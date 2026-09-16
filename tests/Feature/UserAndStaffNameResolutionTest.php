<?php

use App\Models\Establishment;
use App\Models\LetterOfIntent;
use App\Models\RentalPayment;
use App\Models\Section;
use App\Models\Staff;
use App\Models\Stall;
use App\Models\StallRental;
use App\Models\User;
use App\Models\Vendor;
use App\Services\HttpSmsService;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('user full_name accessor resolves staff or vendor name properly', function () {
    // 1. Staff user
    $staffUser = User::factory()->create(['role' => 'market_supervisor', 'username' => 'ms_juan']);
    Staff::create([
        'user_id' => $staffUser->user_id,
        'first_name' => 'Juan',
        'last_name' => 'Dela Cruz',
        'position' => 'Market Supervisor',
    ]);

    expect($staffUser->fresh()->full_name)->toBe('Juan Dela Cruz');
    expect($staffUser->fresh()->name)->toBe('Juan Dela Cruz');

    // 2. Vendor user
    $vendorUser = User::factory()->create(['role' => 'vendor', 'username' => 'vendor_maria']);
    Vendor::create([
        'user_id' => $vendorUser->user_id,
        'first_name' => 'Maria',
        'last_name' => 'Santos',
        'email' => 'maria.santos@example.com',
    ]);

    expect($vendorUser->fresh()->full_name)->toBe('Maria Santos');
    expect($vendorUser->fresh()->name)->toBe('Maria Santos');

    // 3. Fallback user without staff or vendor
    $plainUser = User::factory()->create(['username' => 'plain_admin']);
    expect($plainUser->full_name)->toBe('plain_admin');
});

test('letter of intent vendor_name accessor resolves directly from vendor profile', function () {
    $vendorUser = User::factory()->create(['role' => 'vendor']);
    $vendor = Vendor::factory()->create([
        'user_id' => $vendorUser->user_id,
        'first_name' => 'Elena',
        'last_name' => 'Reyes',
    ]);

    $loi = LetterOfIntent::create([
        'vendor_id' => $vendor->vendor_id,
        'file_path' => 'letters/test.pdf',
        'file_name' => 'test.pdf',
        'file_size' => 1024,
        'approval_status' => 'pending',
    ]);

    expect($loi->vendor_name)->toBe('Elena Reyes');
});

test('approving vendor notifies with actual vendor name in SMS and notification', function () {
    $supervisor = User::factory()->create(['role' => 'market_supervisor']);
    $staff = Staff::create([
        'user_id' => $supervisor->user_id,
        'first_name' => 'Supervisor',
        'last_name' => 'Boss',
    ]);

    $vendorUser = User::factory()->create(['role' => 'vendor']);
    $vendor = Vendor::factory()->create([
        'user_id' => $vendorUser->user_id,
        'first_name' => 'Roberto',
        'last_name' => 'Gomez',
        'contact_number' => '09171112233',
        'approval_status' => 'pending',
    ]);

    $loi = LetterOfIntent::create([
        'vendor_id' => $vendor->vendor_id,
        'file_path' => 'letters/roberto.pdf',
        'file_name' => 'roberto.pdf',
        'file_size' => 1024,
        'approval_status' => 'pending',
    ]);

    $smsMock = Mockery::mock(HttpSmsService::class);
    $smsMock->shouldReceive('send')
        ->once()
        ->withArgs(function ($to, $message) {
            return $to === '09171112233' && str_contains($message, 'Hello Roberto!');
        });
    app()->instance(HttpSmsService::class, $smsMock);

    $response = $this->actingAs($supervisor)->patchJson(
        route('market-supervisor.vendors.approve', $vendorUser->user_id),
        ['approval_status' => 'approved']
    );

    $response->assertStatus(200)->assertJsonPath('success', true);
    expect($vendor->fresh()->approval_status)->toBe('approved');
});

test('printed official receipt Form 51 displays actual collector name and position', function () {
    $rccUser = User::factory()->create(['role' => 'revenue_clerk_collector']);
    $rccStaff = Staff::create([
        'user_id' => $rccUser->user_id,
        'first_name' => 'Eniego',
        'last_name' => 'Cagampang Jr.',
        'position' => 'Revenue Clerk III',
    ]);

    $vendorUser = User::factory()->create(['role' => 'vendor']);
    $vendor = Vendor::factory()->create([
        'user_id' => $vendorUser->user_id,
        'first_name' => 'Clara',
        'last_name' => 'Soriano',
    ]);

    $establishment = Establishment::factory()->create(['name' => 'public_market']);
    $section = Section::factory()->create();
    $stall = Stall::factory()->create([
        'establishment_id' => $establishment->id,
        'section_id' => $section->section_id,
        'stall_number' => 'PM-01',
    ]);

    $rental = StallRental::create([
        'vendor_id' => $vendor->vendor_id,
        'stall_id' => $stall->stall_id,
        'intended_start_date' => '2026-01-01',
        'start_date' => '2026-01-01',
        'end_date' => '2026-02-01',
        'rental_status' => 'active',
        'monthly_rent' => 1500.00,
        'total_amount' => 1500.00,
    ]);

    $payment = RentalPayment::create([
        'rental_id' => $rental->rental_id,
        'vendor_id' => $vendor->vendor_id,
        'recorded_by' => $rccUser->user_id,
        'amount' => 1500.00,
        'payment_date' => now(),
        'payment_type' => 'monthly_rental',
        'payment_method' => 'cash',
        'or_number' => 'OR-1234567',
        'status' => 'completed',
    ]);

    $response = $this->actingAs($rccUser)->get(route('rcc.payment-transaction.receipt.preview', $payment->payment_id));

    $response->assertStatus(200);
    expect($response->viewData('collectionOfficer'))->toBe('ENIEGO CAGAMPANG JR. - REVENUE CLERK III');
    expect($response->viewData('payorName'))->toBe('CLARA SORIANO');
});
