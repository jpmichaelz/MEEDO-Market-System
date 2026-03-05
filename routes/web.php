<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;
use App\Http\Controllers\Head\DashboardController;
use App\Http\Controllers\Head\ManageUserController;
use App\Http\Controllers\Vendor\LetterOfIntentController;
use App\Http\Controllers\MarketSupervisor\DashboardController as MarketSupervisorDashboardController;
use App\Http\Controllers\MarketSupervisor\ManageVendorController;
use App\Http\Controllers\MarketSupervisor\PaymentController\PaymentController;
use App\Http\Controllers\MarketSupervisor\PaymentController\PaymentReportsController;

Route::get('/', function () {
    return Inertia::render('welcome', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');

// General Dashboard Route
Route::get('/dashboard', function () {
    return Inertia::render('dashboard');
})->middleware('auth')->name('dashboard');

// For Head Routing
Route::middleware(['auth', 'role:head'])->prefix('head')->name('head.')->group(function () {

    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // Manage user Controller and routing
    Route::get('/manage-users', [ManageUserController::class, 'index'])->name('manage-users');
    Route::post('/users', [ManageUserController::class, 'store'])->name('users.store');
    Route::get('/users/{user}/edit', [ManageUserController::class, 'edit'])->name('users.edit');
    Route::put('/users/{user}', [ManageUserController::class, 'update'])->name('users.update');
    Route::delete('/users/{user}', [ManageUserController::class, 'destroy'])->name('users.destroy');
});

// For Vendor Routing
Route::middleware(['auth', 'role:vendor'])->prefix('vendor')->name('vendor.')->group(function () {

    Route::get('/dashboard', function () {
        return Inertia::render('Vendor/Dashboard');
    })->name('dashboard');

    Route::get('LetterOfIntent/letter-of-intent', [LetterOfIntentController::class, 'index'])->name('letter-of-intent.index');

    // Letter Of Intent Route Process
    // The actual PDF generation route
    Route::get('/letter-of-intent/download', [LetterOfIntentController::class, 'download'])->name('letter-of-intent.download');
    // The PDF preview route
    Route::get('/letter-of-intent/preview', [LetterOfIntentController::class, 'preview'])->name('letter-of-intent.preview');
    // Get LOI status route
    Route::get('/letter-of-intent/status', [LetterOfIntentController::class, 'getStatus'])->name('letter-of-intent.status');
    // File upload route
    Route::post('/letter-of-intent/upload', [LetterOfIntentController::class, 'upload'])->name('letter-of-intent.upload');
});


// For Market Supervisor Routing
Route::middleware(['auth', 'role:market_supervisor'])->prefix('market-supervisor')->name('market-supervisor.')->group(function () {

    Route::get('/dashboard', [MarketSupervisorDashboardController::class, 'index'])->name('dashboard');

    // Manage Vendors controller and routing
    Route::get('manage-vendors', [ManageVendorController::class, 'index'])->name('manage-vendors.index');
    Route::get('manage-vendors/{id}', [ManageVendorController::class, 'show'])->name('manage-vendors.show');
    Route::patch('manage-vendors/{id}/approval', [ManageVendorController::class, 'updateApproval'])->name('manage-vendors.updateApproval');

    // Manage Payments and routing
    Route::get('manage-payments', [PaymentController::class, 'index'])->name('payment.index');

    // Payments Reports and routing
    Route::get('payment-reports', [PaymentReportsController::class, 'index'])->name('payment-reports.index');
});

// For Revenue Clerk Collector Routing
Route::middleware(['auth', 'role:revenue_clerk_collector'])->prefix('rcc')->name('rcc.')->group(function () {

    Route::get('/dashboard', function () {
        return Inertia::render('RCC/Dashboard');
    })->name('dashboard');
});

// Landing Page Route
Route::get('/mission', function () {
    return Inertia::render('Landing-Page/AboutDropdown/Mission');
});
Route::get('/vision', function () {
    return Inertia::render('Landing-Page/AboutDropdown/Vision');;
});
Route::get('/about', function () {
    return Inertia::render('Landing-Page/About');;
});

require __DIR__ . '/settings.php';
