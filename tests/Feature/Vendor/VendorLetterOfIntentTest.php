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
        'approval_status' => 'pending',
        'account_status' => 'active',
    ]);
});

test('unapproved vendor can view pending approval page', function () {
    $loi = LetterOfIntent::create([
        'vendor_id' => $this->vendor->vendor_id,
        'file_name' => 'loi_sample.jpg',
        'file_path' => 'letter-of-intent/loi_sample.jpg',
        'file_size' => 10240,
        'approval_status' => 'pending',
    ]);

    $response = $this->actingAs($this->vendorUser->fresh())->get(route('vendor.pending-approval'));

    $response->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Vendor/PendingApproval')
            ->where('vendor.approval_status', 'pending')
            ->where('loi.file_name', 'loi_sample.jpg')
            ->where('loi.approval_status', 'pending')
        );
});

test('vendor can retrieve LOI status via JSON endpoint', function () {
    $loi = LetterOfIntent::create([
        'vendor_id' => $this->vendor->vendor_id,
        'file_name' => 'loi_doc.png',
        'file_path' => 'letter-of-intent/loi_doc.png',
        'file_size' => 20480,
        'approval_status' => 'pending',
    ]);

    $response = $this->actingAs($this->vendorUser->fresh())->getJson(route('vendor.letter-of-intent.status'));

    $response->assertSuccessful()
        ->assertJson([
            'success' => true,
            'data' => [
                'loi' => [
                    'loi_id' => $loi->loi_id,
                    'file_name' => 'loi_doc.png',
                    'approval_status' => 'pending',
                ],
                'vendor_approval_status' => 'pending',
            ],
        ]);
});

test('pending vendor can cancel their pending LOI submission', function () {
    $filePath = 'letter-of-intent/sample_loi.jpg';
    Storage::disk('public')->put($filePath, 'fake content');

    $loi = LetterOfIntent::create([
        'vendor_id' => $this->vendor->vendor_id,
        'file_name' => 'sample_loi.jpg',
        'file_path' => $filePath,
        'file_size' => 100,
        'approval_status' => 'pending',
    ]);

    $response = $this->actingAs($this->vendorUser->fresh())->deleteJson(route('vendor.letter-of-intent.cancel'));

    $response->assertSuccessful()
        ->assertJson([
            'success' => true,
            'message' => 'LOI cancelled successfully',
        ]);

    $this->assertDatabaseHas('letter_of_intent', [
        'loi_id' => $loi->loi_id,
        'approval_status' => 'cancelled',
    ]);

    Storage::disk('public')->assertMissing($filePath);
});

test('vendor can clear cancelled LOI for resubmission', function () {
    $loi = LetterOfIntent::create([
        'vendor_id' => $this->vendor->vendor_id,
        'file_name' => 'cancelled_loi.jpg',
        'file_path' => 'letter-of-intent/cancelled_loi.jpg',
        'file_size' => 100,
        'approval_status' => 'cancelled',
    ]);

    $response = $this->actingAs($this->vendorUser->fresh())->postJson(route('vendor.letter-of-intent.resubmit'));

    $response->assertSuccessful()
        ->assertJson([
            'success' => true,
            'message' => 'LOI cleared for resubmission',
        ]);

    $this->assertDatabaseMissing('letter_of_intent', [
        'loi_id' => $loi->loi_id,
    ]);
});

test('vendor can upload new LOI image', function () {
    $file = UploadedFile::fake()->image('my_new_loi.jpg', 600, 800);

    $response = $this->actingAs($this->vendorUser->fresh())->post(route('vendor.letter-of-intent.upload'), [
        'file' => $file,
    ], ['Accept' => 'application/json']);

    $response->assertSuccessful()
        ->assertJson([
            'success' => true,
            'message' => 'File uploaded successfully',
        ]);

    $this->assertDatabaseHas('letter_of_intent', [
        'vendor_id' => $this->vendor->vendor_id,
        'file_name' => 'my_new_loi.jpg',
        'approval_status' => 'pending',
    ]);
});

test('guest can download public LOI wizard template as word document', function () {
    $response = $this->get(route('public.loi-wizard.download', [
        'recipient' => 'Market Administrator',
        'address' => 'Balingasag Public Market Office',
        'subject' => 'Letter of Intent for Stall Rental',
        'body' => 'I would like to apply for a stall in the dry goods section.',
        'format' => 'docx',
    ]));

    $response->assertSuccessful()
        ->assertHeader('Content-Type', 'application/msword');
});

test('public LOI wizard pdf generation generates in under 2 seconds', function () {
    $startTime = microtime(true);

    $response = $this->get(route('public.loi-wizard.download', [
        'recipient' => 'Market Administrator',
        'address' => 'Balingasag Public Market Office',
        'subject' => 'Letter of Intent for Stall Rental',
        'body' => 'I would like to apply for a stall in the dry goods section.',
    ]));

    $duration = microtime(true) - $startTime;

    $response->assertSuccessful()
        ->assertHeader('Content-Type', 'application/pdf');

    expect($duration)->toBeLessThan(2.0);
});

test('vendor LOI preview pdf generates in under 2 seconds', function () {
    $this->vendor->update(['approval_status' => 'approved']);
    $startTime = microtime(true);

    $response = $this->actingAs($this->vendorUser->fresh())->get(route('vendor.letter-of-intent.preview', [
        'recipient' => 'Market Administrator',
        'address' => 'Balingasag Public Market Office',
        'subject' => 'Letter of Intent for Stall Rental',
        'body' => 'I would like to apply for a stall in the dry goods section.',
    ]));

    $duration = microtime(true) - $startTime;

    $response->assertSuccessful()
        ->assertHeader('Content-Type', 'application/pdf');

    expect($duration)->toBeLessThan(2.0);
});
