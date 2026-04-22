<?php

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

use App\Http\Controllers\MarketSupervisor\StallMappingController;
use App\Http\Controllers\MarketSupervisor\Stall\CreateStallController;
use App\Http\Controllers\Vendor\StallMapController;
use Illuminate\Support\Facades\Route;

// Stall Management API Routes
Route::get('/stalls/occupied', [StallMappingController::class, 'getOccupiedStalls']);
Route::get('/stalls/by-svg-cell/{svgCellId}', [StallMappingController::class, 'getStallBySvgCellId']);
Route::get('/stalls/{stall}/availability', [StallMappingController::class, 'checkStallAvailability']);
Route::post('/stalls', CreateStallController::class);
Route::put('/stalls/{stall}', [StallMappingController::class, 'updateStall']);
Route::put('/stalls/bulk-update', [StallMappingController::class, 'bulkUpdateStalls'])->name('stalls.bulk-update');

// Add your API routes here
