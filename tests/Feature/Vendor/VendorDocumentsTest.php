<?php

use App\Enums\UserRole;
use App\Models\LetterOfIntent;
use App\Models\User;
use App\Models\Vendor;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

uses(RefreshDatabase::class);

beforeEach(function () {
    Storage::fake('public');

    $this->vendorUser = User::factory()->create([
        'role' => UserRole::VENDOR,
    ]);

    $this->vendor = Vendor::factory()->create([
        'user_id' => $this->vendorUser->user_id,
        'approval_status' => 'approved',
        'account_status' => 'active',
    ]);
});

test('guest cannot access vendor documents page', function () {
    $response = $this->get(route('vendor.documents.index'));
    $response->assertRedirect(route('login'));
});

test('unapproved vendor is redirected away from approved portal', function () {
    $this->vendor->update(['approval_status' => 'pending']);

    $response = $this->actingAs($this->vendorUser->fresh())->get(route('vendor.documents.index'));
    $response->assertRedirect(route('vendor.pending-approval'));
});

test('approved vendor can view documents page with submitted LOI', function () {
    $file = UploadedFile::fake()->create('signed_loi.pdf', 500, 'application/pdf');
    $path = $file->store('letter-of-intent', 'public');

    $loi = LetterOfIntent::create([
        'vendor_id' => $this->vendor->vendor_id,
        'file_name' => 'signed_loi.pdf',
        'file_path' => $path,
        'file_size' => 512000,
        'approval_status' => 'approved',
        'review_date' => now(),
    ]);

    $response = $this->actingAs($this->vendorUser->fresh())->get(route('vendor.documents.index'));

    $response->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Vendor/Documents/Index')
            ->where('hasSubmitted', true)
            ->where('primaryDocument.file_name', 'signed_loi.pdf')
            ->where('primaryDocument.approval_status', 'approved')
            ->where('primaryDocument.is_pdf', true)
        );
});

test('approved vendor can view documents page even if no LOI submitted yet', function () {
    $response = $this->actingAs($this->vendorUser->fresh())->get(route('vendor.documents.index'));

    $response->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Vendor/Documents/Index')
            ->where('hasSubmitted', false)
            ->where('primaryDocument', null)
        );
});

test('vendor can stream/preview their submitted LOI file', function () {
    $file = UploadedFile::fake()->image('submitted_loi.jpg');
    $path = $file->store('letter-of-intent', 'public');

    $loi = LetterOfIntent::create([
        'vendor_id' => $this->vendor->vendor_id,
        'file_name' => 'submitted_loi.jpg',
        'file_path' => $path,
        'file_size' => 10240,
        'approval_status' => 'approved',
    ]);

    $response = $this->actingAs($this->vendorUser->fresh())->get(route('vendor.documents.file', ['id' => $loi->loi_id]));

    $response->assertSuccessful();
    $this->assertStringContainsString('image/', $response->headers->get('content-type'));
});

test('vendor can download their submitted LOI file', function () {
    $file = UploadedFile::fake()->create('my_loi.pdf', 300, 'application/pdf');
    $path = $file->store('letter-of-intent', 'public');

    $loi = LetterOfIntent::create([
        'vendor_id' => $this->vendor->vendor_id,
        'file_name' => 'my_loi.pdf',
        'file_path' => $path,
        'file_size' => 307200,
        'approval_status' => 'approved',
    ]);

    $response = $this->actingAs($this->vendorUser->fresh())->get(route('vendor.documents.download', ['id' => $loi->loi_id]));

    $response->assertSuccessful();
    $this->assertStringContainsString('attachment; filename=my_loi.pdf', $response->headers->get('content-disposition'));
});

test('vendor cannot access another vendor document', function () {
    $otherUser = User::factory()->create(['role' => UserRole::VENDOR]);
    $otherVendor = Vendor::factory()->create([
        'user_id' => $otherUser->user_id,
        'approval_status' => 'approved',
    ]);

    $file = UploadedFile::fake()->image('other_vendor.jpg');
    $path = $file->store('letter-of-intent', 'public');

    $otherLoi = LetterOfIntent::create([
        'vendor_id' => $otherVendor->vendor_id,
        'file_name' => 'other_vendor.jpg',
        'file_path' => $path,
        'file_size' => 10240,
        'approval_status' => 'approved',
    ]);

    // Current vendor tries to access other vendor's LOI
    $response = $this->actingAs($this->vendorUser->fresh())->get(route('vendor.documents.file', ['id' => $otherLoi->loi_id]));

    $response->assertNotFound();
});

test('documents index renders focused LOI inspector with vendor status', function () {
    $response = $this->actingAs($this->vendorUser->fresh())->get(route('vendor.documents.index'));

    $response->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Vendor/Documents/Index')
            ->where('hasSubmitted', false)
            ->where('primaryDocument', null)
            ->where('vendor.approval_status', 'approved')
        );
});
