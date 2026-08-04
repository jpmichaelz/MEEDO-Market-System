<?php

use App\Models\LetterOfIntent;
use App\Services\NavigationBadgeService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Tests\TestCase;

uses(TestCase::class, RefreshDatabase::class);

it('clears navigation badge cache when a LetterOfIntent is created or updated', function () {
    // Seed initial cache key for market supervisor
    Cache::put('nav_badges_role_market_supervisor', ['manageVendors' => 10], 60);

    expect(Cache::has('nav_badges_role_market_supervisor'))->toBeTrue();

    $vendor = \App\Models\Vendor::factory()->create();

    // Create a new LOI record
    $loi = new LetterOfIntent();
    $loi->vendor_id = $vendor->vendor_id;
    $loi->file_name = 'sample.pdf';
    $loi->file_path = 'sample.pdf';
    $loi->file_size = 1024;
    $loi->approval_status = 'pending';
    $loi->save();

    // Assert observer cleared role badge cache
    expect(Cache::has('nav_badges_role_market_supervisor'))->toBeFalse();
});
