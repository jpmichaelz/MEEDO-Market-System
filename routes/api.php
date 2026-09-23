<?php

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

use App\Http\Controllers\MarketSupervisor\Stall\CreateStallController;
use App\Http\Controllers\MarketSupervisor\StallMappingController;
use App\Http\Controllers\Vendor\RentalApplication\GetEstablishmentController;
use Illuminate\Support\Facades\Route;

// Read-only Stall Data API Routes (Accessible by Market Supervisor & Vendors)
Route::middleware(['auth', 'role:market_supervisor,vendor'])->group(function () {
    Route::get('/stalls/occupied', [StallMappingController::class, 'getOccupiedStalls']);
    Route::get('/stalls/by-svg-cell/{svgCellId}', [StallMappingController::class, 'getStallBySvgCellId']);
    Route::get('/stalls/{stall}/availability', [StallMappingController::class, 'checkStallAvailability']);
});

// Market Supervisor Stall Management API Routes (Create & Modify Stalls)
Route::middleware(['auth', 'role:market_supervisor'])->group(function () {
    Route::post('/stalls', CreateStallController::class);
    Route::put('/stalls/bulk-update', [StallMappingController::class, 'bulkUpdateStalls'])->name('stalls.bulk-update');
    Route::post('/stalls/bulk-assign-stalls', [StallMappingController::class, 'bulkAssignStalls'])->name('stalls.bulk-assign-stalls');
    Route::put('/stalls/{stall}', [StallMappingController::class, 'updateStall']);
});

// Offline Sync Engine API Routes (RCC, Supervisor, Head, Admin)
Route::middleware(['auth', 'role:revenue_clerk_collector,market_supervisor,head,admin'])->prefix('v1/sync')->group(function () {
    Route::post('/batch', [\App\Http\Controllers\Api\OfflineSyncController::class, 'syncBatch'])->name('api.sync.batch');
    Route::get('/masterlist', [\App\Http\Controllers\Api\OfflineSyncController::class, 'getMasterlist'])->name('api.sync.masterlist');
});

// Vendor API Routes (Requires Approved Vendor)
Route::middleware(['auth', 'role:vendor', 'vendor.approved'])->group(function () {
    Route::get('/vendor/establishments', [GetEstablishmentController::class, 'getEstablishment']);
});

// Public Heartbeat endpoint for network connectivity detection
Route::get('/ping', function () {
    return response()->json([
        'ok' => true,
        'ts' => now()->timestamp,
    ]);
})->name('api.ping');
