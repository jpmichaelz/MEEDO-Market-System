<?php

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

use App\Http\Controllers\MarketSupervisor\StallMappingController;
use App\Http\Controllers\MarketSupervisor\Stall\CreateStallController;
use App\Http\Controllers\Vendor\RentalApplication\GetEstablishmentController;
use Illuminate\Support\Facades\Route;

// Market Supervisor API Routes
Route::middleware(['auth', 'role:market_supervisor'])->group(function () {
    // Stall Management API Routes
    Route::get('/stalls/occupied', [StallMappingController::class, 'getOccupiedStalls']);
    Route::get('/stalls/by-svg-cell/{svgCellId}', [StallMappingController::class, 'getStallBySvgCellId']);
    Route::get('/stalls/{stall}/availability', [StallMappingController::class, 'checkStallAvailability']);
    Route::post('/stalls', CreateStallController::class);
    Route::put('/stalls/{stall}', [StallMappingController::class, 'updateStall']);
    Route::put('/stalls/bulk-update', [StallMappingController::class, 'bulkUpdateStalls'])->name('stalls.bulk-update');
});

// Vendor API Routes
Route::middleware(['auth', 'role:vendor'])->group(function () {
    Route::get('/vendor/establishments', [GetEstablishmentController::class, 'getEstablishment']);
});

// Add your API routes here
