<?php

use App\Models\Establishment;
use App\Models\Section;
use App\Models\Stall;
use App\Models\StallRental;
use App\Models\User;
use App\Models\Vendor;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->establishment = Establishment::create([
        'name' => 'public_market',
    ]);

    $this->section = Section::create([
        'section_name' => 'Meat Section',
        'establishment_id' => $this->establishment->id,
    ]);

    $this->stall = Stall::create([
        'stall_number' => 'STALL-MEAT-05',
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'status' => 'occupied',
        'rental_rate' => 2200.00,
    ]);

    $this->vendorUser = User::factory()->create([
        'role' => 'vendor',
    ]);

    $this->vendor = Vendor::factory()->create([
        'user_id' => $this->vendorUser->user_id,
        'approval_status' => 'approved',
        'account_status' => 'active',
        'qr_code' => 'vendor_qr_12345.png',
    ]);

    $this->rental = StallRental::create([
        'vendor_id' => $this->vendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'monthly_rent' => 2200.00,
        'total_amount' => 2200.00,
        'current_balance' => 0.00,
        'rental_status' => 'active',
        'payment_status' => 'paid',
        'start_date' => now()->startOfMonth()->toDateString(),
        'end_date' => now()->addYear()->toDateString(),
    ]);
});

test('approved vendor can view mystall page with active rentals and qr code', function () {
    $response = $this->actingAs($this->vendorUser)->get(route('vendor.mystall.index'));

    $expectedQr = asset('storage/qrcodes/vendor_'.$this->vendor->vendor_id.'.svg');

    $response->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Vendor/Stall/MyStall')
            ->has('stalls', 1)
            ->where('stalls.0.stall_number', 'STALL-MEAT-05')
            ->where('stalls.0.rental_rate', '2200.00')
            ->where('stalls.0.is_active', true)
            ->where('qr_code', $expectedQr)
            ->where('vendor_name', trim($this->vendor->first_name.' '.$this->vendor->last_name))
        );
});

test('vendor can retrieve qr code endpoint', function () {
    $response = $this->actingAs($this->vendorUser)->getJson(route('vendor.vendorqrcode.index'));

    $response->assertSuccessful()
        ->assertJson([
            'qr_code' => asset('storage/qrcodes/vendor_'.$this->vendor->vendor_id.'.svg'),
        ]);
});

test('vendor returns 404 when retrieving non-existent qr code', function () {
    // A user with vendor role but without an associated vendor record returns 404
    $userWithoutVendor = User::factory()->create(['role' => 'vendor']);

    $response = $this->actingAs($userWithoutVendor)->getJson(route('vendor.vendorqrcode.index'));

    $response->assertNotFound()
        ->assertJson([
            'message' => 'Vendor not found',
        ]);
});

test('unapproved vendor is redirected away from mystall to pending approval', function () {
    $unapprovedUser = User::factory()->create(['role' => 'vendor']);
    Vendor::factory()->create([
        'user_id' => $unapprovedUser->user_id,
        'approval_status' => 'pending',
    ]);

    $response = $this->actingAs($unapprovedUser)->get(route('vendor.mystall.index'));

    $response->assertRedirect(route('vendor.pending-approval'));
});
