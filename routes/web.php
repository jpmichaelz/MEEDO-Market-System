<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

// === HEAD ===
use App\Http\Controllers\Head\DashboardController;
use App\Http\Controllers\Head\UserManagement\ViewUsersController;
use App\Http\Controllers\Head\UserManagement\ShowUserController;
use App\Http\Controllers\Head\CreateUserController;
use App\Http\Controllers\Head\UpdateUserController;
use App\Http\Controllers\Head\DeleteUserController;

// === VENDOR ===
use App\Http\Controllers\Vendor\LetterOfIntent\LetterOfIntentController;
use App\Http\Controllers\Vendor\RentalApplication\ShowRentalApplicationController;
use App\Http\Controllers\Vendor\RentalApplication\StoreRentalApplicationController;
use App\Http\Controllers\Vendor\VendorPaymentController\PaymentHistoryController;
use App\Http\Controllers\Vendor\MyStall\MyStallController;

// === MARKET SUPERVISOR ===
use App\Http\Controllers\MarketSupervisor\DashboardController as MarketSupervisorDashboardController;
use App\Http\Controllers\MarketSupervisor\VendorManagement\VendorController;
use App\Http\Controllers\MarketSupervisor\UpdateApprovalController;
use App\Http\Controllers\MarketSupervisor\VendorManagement\VendorDetailsController;
use App\Http\Controllers\MarketSupervisor\VendorManagement\DeleteVendorController;
use App\Http\Controllers\MarketSupervisor\PaymentController\PaymentController;
use App\Http\Controllers\MarketSupervisor\PaymentController\PaymentReportsController;
use App\Http\Controllers\MarketSupervisor\RentalApplication\ViewRentalApplicationsController;
use App\Http\Controllers\MarketSupervisor\RentalApplication\UpdateRentalApplicationController;
use App\Http\Controllers\MarketSupervisor\StallMappingController;

// === REVENUE CLERK COLLECTOR ===
use App\Http\Controllers\RevenueClerkCollectorController\PaymentTransaction\PaymentTransactionController;
use App\Http\Controllers\RevenueClerkCollectorController\PaymentsHistory\PaymentsHistoryController;
use App\Http\Controllers\RevenueClerkCollectorController\Dashboard\DashboardController as RCCDashboardController;

// === SHARED ===
use App\Http\Controllers\NotificationController;

Route::get('/', function () {
    return Inertia::render('welcome', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');

// General Dashboard Route
Route::get('/dashboard', function () {
    return Inertia::render('dashboard');
})->middleware('auth')->name('dashboard');

// API Routes (accessible without auth for frontend)
Route::get('api/stalls/occupied', [StallMappingController::class, 'getOccupiedStalls'])->name('api.stalls.occupied');

// Notification Routes
Route::middleware(['auth'])->prefix('notifications')->name('notifications.')->group(function () {
    Route::get('/', [NotificationController::class, 'index'])->name('index');
    Route::get('/unread-count', [NotificationController::class, 'unreadCount'])->name('unread-count');
    Route::patch('/{notificationId}/read', [NotificationController::class, 'markAsRead'])->name('mark-read');
    Route::patch('/mark-all-read', [NotificationController::class, 'markAllAsRead'])->name('mark-all-read');
});

// For Head Routing
Route::middleware(['auth', 'role:head'])->prefix('head')->name('head.')->group(function () {

    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // Manage user Controller and routing
    Route::get('/manage-users', ViewUsersController::class)->name('manage-users');
    Route::get('/users/{id}', ShowUserController::class)->name('users.show');
    
    // User Creation
    Route::post('/users', [CreateUserController::class, 'store'])->name('users.store');
    
    // User Updates
    Route::get('/users/{user}/edit', [UpdateUserController::class, 'edit'])->name('users.edit');
    Route::put('/users/{user}', [UpdateUserController::class, 'update'])->name('users.update');
    
    // User Deletion
    Route::delete('/users/{user_id}', [DeleteUserController::class, 'destroy'])->name('users.destroy');
    
    // Reports
    Route::get('/reports', function () {
        return Inertia::render('Head/Reports');
    })->name('reports.index');
});

// For Market Supervisor Routing
Route::middleware(['auth', 'role:market_supervisor'])->prefix('market-supervisor')->name('market-supervisor.')->group(function () {

    Route::get('/dashboard', [MarketSupervisorDashboardController::class, 'index'])->name('dashboard');

    // Manage Vendors controller and routing
    Route::get('manage-vendors', [VendorController::class, 'index'])->name('manage-vendors.index');
    Route::get('manage-vendors/{id}', [VendorController::class, 'show'])->name('manage-vendors.show');
    
    // Vendor Approval
    Route::patch('vendors/{id}/approve', [UpdateApprovalController::class, 'update'])->name('vendors.approve');
    Route::patch('vendors/{id}/reject', [VendorController::class, 'rejectLetterOfIntent'])->name('vendors.reject');
    
    // Debug route
    Route::get('debug-vendors', function() {
        $vendors = \App\Models\User::with(['vendor', 'vendor.letterOfIntent.reviewer'])->where('role', 'vendor')->get();
        return response()->json([
            'count' => $vendors->count(),
            'vendors' => $vendors->take(3)->map(function($vendor) {
                return [
                    'user_id' => $vendor->user_id,
                    'first_name' => $vendor->first_name,
                    'last_name' => $vendor->last_name,
                    'email' => $vendor->email,
                    'vendor_info' => $vendor->vendor ? [
                        'vendor_id' => $vendor->vendor->vendor_id,
                        'approval_status' => $vendor->vendor->approval_status,
                        'account_status' => $vendor->vendor->account_status,
                    ] : null
                ];
            })
        ]);
    });
    
    // Vendor Details
    Route::get('vendors/{id}/edit', [VendorDetailsController::class, 'edit'])->name('vendors.edit');
    Route::patch('vendors/{id}/details', [VendorDetailsController::class, 'update'])->name('vendors.update');
    
    // Delete Vendor
    Route::delete('vendors/{id}', [DeleteVendorController::class, 'destroy'])->name('vendors.destroy');

    // Manage Payments and routing
    Route::get('manage-payments', [PaymentController::class, 'index'])->name('payment.index');

    // Payments Reports and routing
    Route::get('payment-reports', [PaymentReportsController::class, 'index'])->name('payment-reports.index');

    // Stall Mapping
    Route::get('stall-mapping', [StallMappingController::class, 'index'])->name('stall-mapping');
    Route::get('stall-mapping/vendor-payment/{userId}', [StallMappingController::class, 'getVendorPayment'])->name('stall-mapping.vendor-payment');

    // Rental Applications
    Route::get('rental-applications', ViewRentalApplicationsController::class)->name('rental-applications.index');
    Route::patch('rental-applications/{id}', [UpdateRentalApplicationController::class, '__invoke'])->name('rental-applications.update');

    // Vendor Compliance
    Route::get('vendor-compliance', function () {
        return Inertia::render('Market-Supervisor/Vendor-compliance/VendorCompliance');
    })->name('vendor-compliance.index');

    // Notifications
    Route::get('notifications', function () {
        return Inertia::render('Market-Supervisor/Notifications/Notifications');
    })->name('notifications.index');

});

// Test route outside auth middleware to test controller directly
Route::post('test-rental-application', [StoreRentalApplicationController::class, '__invoke'])->name('test.rental-application.store');

// Simple test route to verify server is receiving requests
Route::post('ping-test', function() {
    Log::info('🏓 PING TEST ROUTE CALLED!');
    Log::info('Request data: ' . json_encode(request()->all()));
    return response()->json(['message' => 'Server received request!', 'timestamp' => now()]);
})->name('ping.test');

// Simple GET test route (no CSRF needed)
Route::get('ping-test-get', function() {
    Log::info('🏓 GET PING TEST ROUTE CALLED!');
    return response()->json(['message' => 'GET test works!', 'timestamp' => now()]);
})->name('ping.test.get');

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

    // Application Form and routing
    Route::get('rental-application', ShowRentalApplicationController::class)->name('rental-application.index');
    Route::post('rental-application', StoreRentalApplicationController::class)->name('rental-application.store');
    
    // Simple test route for rental application
    Route::post('rental-application/test', function() {
        Log::info('🧪 RENTAL APPLICATION TEST ROUTE CALLED');
        Log::info('Request data: ' . json_encode(request()->all()));
        
        return response()->json([
            'message' => 'Test route working!',
            'data' => request()->all(),
            'timestamp' => now()
        ]);
    })->name('rental-application.test');
    
    // Debug route for testing rental application
    Route::get('rental-application/debug', function() {
        return response()->json([
            'message' => 'Debug route working',
            'authenticated' => Auth::check(),
            'user' => Auth::user(),
            'vendor' => Auth::user() ? \App\Models\Vendor::where('user_id', Auth::user()->user_id)->first() : null,
            'available_stalls' => \App\Models\Stall::where('status', 'available')->count(),
            'your_rental_apps' => Auth::user() ? \App\Models\StallRental::where('vendor_id', Auth::user()->vendor?->vendor_id)->count() : 0,
        ]);
    })->name('rental-application.debug');
    
    // Test route without auth middleware
    Route::post('rental-application/test', function() {
        Log::info('🧪 TEST ROUTE CALLED WITHOUT AUTH');
        return response()->json(['message' => 'Test route works!']);
    })->name('rental-application.test');

    // Payment History and routing
    Route::get('payment-history', [PaymentHistoryController::class, 'index'])->name('payment-history.index');

    // My Stall Routing
    Route::get('mystall', [MyStallController::class, 'index'])->name('mystall.index');
    
    // Debug route for MyStall
    Route::get('mystall/debug', function() {
        $user = Auth::user();
        if (!$user) {
            return response()->json(['error' => 'No authenticated user']);
        }
        
        $vendor = Vendor::where('user_id', $user->user_id)->first();
        if (!$vendor) {
            return response()->json(['error' => 'No vendor found for user', 'user_id' => $user->user_id]);
        }
        
        $allRentals = $vendor->stallRentals()
            ->with('stall.section')
            ->get();
            
        $stallsData = [];
        foreach ($allRentals as $rental) {
            if ($rental && $rental->stall) {
                $stallsData[] = [
                    'rental_id' => $rental->rental_id,
                    'stall_id' => $rental->stall_id,
                    'stall_number' => $rental->stall->stall_number ?? null,
                    'status' => $rental->stall->status ?? null,
                    'rental_status' => $rental->rental_status,
                    'start_date' => $rental->start_date,
                    'end_date' => $rental->end_date,
                    'is_active' => $rental->rental_status === 'active' && $rental->end_date >= now(),
                ];
            }
        }
            
        return response()->json([
            'user_id' => $user->user_id,
            'vendor_id' => $vendor->vendor_id,
            'total_rentals' => $allRentals->count(),
            'stalls' => $stallsData
        ]);
    })->name('mystall.debug');
});

// Test route without auth middleware (outside vendor group)
Route::post('vendor/rental-application/test', function() {
    Log::info('🧪 TEST ROUTE CALLED WITHOUT AUTH');
    return response()->json(['message' => 'Test route works!']);
})->name('rental-application.test');

// Test route for payment controller
Route::get('/test-payment-controller', [PaymentTransactionController::class, 'index']);

// For Revenue Clerk Collector Routing
Route::middleware(['auth', 'role:revenue_clerk_collector'])->prefix('rcc')->name('rcc.')->group(function () {

    Route::get('/dashboard', [RCCDashboardController::class, 'index'])->name('dashboard');

    // Payment Transaction Routes for RCC
    Route::get('/payment-transaction', [PaymentTransactionController::class, 'index'])->name('payment-transaction.index');

    Route::get('/payment-transaction/create', function () {
        return Inertia::render('Revenue-clerk-collector/payment-transaction/Create');
    })->name('payment-transaction.create');

    Route::get('/payment-transaction/{id}', function ($id) {
        return Inertia::render('Revenue-clerk-collector/payment-transaction/Show', ['id' => $id]);
    })->name('payment-transaction.show');

    Route::get('/payment-transaction/{id}/edit', function ($id) {
        return Inertia::render('Revenue-clerk-collector/payment-transaction/Edit', ['id' => $id]);
    })->name('payment-transaction.edit');

    Route::get('/payments-history', [PaymentsHistoryController::class, 'index'])->name('payments-history.index');
});

// Landing Page Route
Route::get('/mission', function () {
    return Inertia::render('Landing-Page/AboutDropdown/Mission');
})->name('mission');
Route::get('/vision', function () {
    return Inertia::render('Landing-Page/AboutDropdown/Vision');
})->name('vision');
Route::get('/about', function () {
    return Inertia::render('Landing-Page/About');
})->name('about');

require __DIR__ . '/settings.php';
