<?php

use App\Actions\Fortify\CreateNewUser;
use App\Http\Controllers\ActivityLogController;
use App\Http\Controllers\Auth\ForcePasswordChangeController;
use App\Http\Controllers\Auth\NewPasswordController;
use App\Http\Controllers\Auth\PasswordResetLinkController;
// === HEAD ===
use App\Http\Controllers\Head\CreateUserController;
use App\Http\Controllers\Head\DashboardController;
use App\Http\Controllers\Head\DeleteUserController;
use App\Http\Controllers\Head\UpdateUserController;
use App\Http\Controllers\Head\UserManagement\ShowUserController;
use App\Http\Controllers\Head\UserManagement\ViewUsersController;
// === VENDOR ===
use App\Http\Controllers\HelpSupportController;
use App\Http\Controllers\MarketSupervisor\DashboardController as MarketSupervisorDashboardController;
use App\Http\Controllers\MarketSupervisor\MaintenanceTicketController as SupervisorMaintenanceTicketController;
use App\Http\Controllers\MarketSupervisor\PaymentController\PaymentController;
use App\Http\Controllers\MarketSupervisor\PaymentController\PaymentReportsController;
use App\Http\Controllers\MarketSupervisor\PaymentController\RentBillController;
use App\Http\Controllers\MarketSupervisor\RentalApplication\ApproveRentalApplicationController;
use App\Http\Controllers\MarketSupervisor\RentalApplication\RejectRentalApplicationController;
use App\Http\Controllers\MarketSupervisor\RentalApplication\ScheduleRaffleController;
use App\Http\Controllers\MarketSupervisor\RentalApplication\UpdateRentalApplicationController;
use App\Http\Controllers\MarketSupervisor\RentalApplication\ViewRentalApplicationsController;
use App\Http\Controllers\MarketSupervisor\StallMappingController;
use App\Http\Controllers\MarketSupervisor\StallRental\ContractTerminationController;
use App\Http\Controllers\MarketSupervisor\StallRental\HandleTerminationRequestController;
use App\Http\Controllers\MarketSupervisor\StallRental\TerminateStallRentalController;
use App\Http\Controllers\MarketSupervisor\UpdateApprovalController;
use App\Http\Controllers\MarketSupervisor\VendorManagement\DeleteVendorController;
use App\Http\Controllers\MarketSupervisor\VendorManagement\VendorController;
use App\Http\Controllers\MarketSupervisor\VendorManagement\VendorDetailsController;
use App\Http\Controllers\MarketSupervisor\VendorManagement\VendorRentBillController;
use App\Http\Controllers\MarketSupervisor\VendorManagement\VendorReviewController;
use App\Http\Controllers\MarketSupervisor\VendorManagement\WalkIn\WalkInController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\RevenueClerkCollectorController\Dashboard\DashboardController as RCCDashboardController;
use App\Http\Controllers\RevenueClerkCollectorController\PaymentsHistory\PaymentsHistoryController;
use App\Http\Controllers\RevenueClerkCollectorController\PaymentTransaction\GetVendorPaymentsController;
use App\Http\Controllers\RevenueClerkCollectorController\PaymentTransaction\IndexPaymentRecordController;
use App\Http\Controllers\RevenueClerkCollectorController\PaymentTransaction\PaymentReceiptController;
use App\Http\Controllers\RevenueClerkCollectorController\PaymentTransaction\RecordPaymentController;
use App\Http\Controllers\RevenueClerkCollectorController\PaymentTransaction\RecordSecurityDepositController;
use App\Http\Controllers\RevenueClerkCollectorController\PaymentTransaction\VoidPaymentController;
use App\Http\Controllers\RevenueClerkCollectorController\RecordPayment\RecordPaymentPageController;
use App\Http\Controllers\Vendor\BillingController;
use App\Http\Controllers\Vendor\DocumentController as VendorDocumentController;
use App\Http\Controllers\Vendor\LetterOfIntent\LetterOfIntentController;
// === REVENUE CLERK COLLECTOR ===
use App\Http\Controllers\Vendor\MaintenanceTicketController as VendorMaintenanceTicketController;
use App\Http\Controllers\Vendor\MyStall\GetQRCodeController;
use App\Http\Controllers\Vendor\MyStall\GetQRCodeImageController;
use App\Http\Controllers\Vendor\MyStall\MyStallController;
use App\Http\Controllers\Vendor\PendingApprovalController;
use App\Http\Controllers\Vendor\RentalApplication\DeleteRentalApplicationController;
use App\Http\Controllers\Vendor\RentalApplication\ShowRentalApplicationController;
use App\Http\Controllers\Vendor\RentalApplication\StoreRentalApplicationController;
use App\Http\Controllers\Vendor\StallRental\RequestTerminationController;
use App\Http\Controllers\Vendor\VendorPaymentController\PaymentHistoryController;
use App\Models\StallRental;
use App\Models\User;
use App\Models\Vendor;
use App\Services\Cache\ReferenceDataCacheService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Route;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Laravel\Fortify\Features;

Route::get('/', function () {
    return Inertia::render('welcome', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');

// Public LOI Generator Wizard & Download (Unauthenticated access for guest vendors)
Route::get('/loi-wizard', function (ReferenceDataCacheService $cache) {
    return Inertia::render('Landing-Page/LOI/LoiGenerator', [
        'establishments' => $cache->getEstablishments(),
        'sections' => $cache->getSections(),
    ]);
})->name('public.loi-wizard');
Route::get('/loi-wizard/download', [LetterOfIntentController::class, 'download'])->middleware('throttle:10,1')->name('public.loi-wizard.download');
Route::redirect('/loi-generator', '/loi-wizard');

// Real-time check endpoints for registration uniqueness validation
Route::get('/check-email', function (Request $request) {
    $email = trim((string) $request->query('email', ''));
    if (! $email || ! filter_var($email, FILTER_VALIDATE_EMAIL)) {
        return response()->json(['available' => true]);
    }
    $exists = Vendor::where('email', $email)->exists();

    return response()->json([
        'available' => ! $exists,
        'message' => $exists ? 'The email has already been taken.' : null,
    ]);
})->middleware('throttle:60,1')->name('check-email');

Route::get('/check-username', function (Request $request) {
    $username = trim((string) $request->query('username', ''));
    if (! $username || strlen($username) < 3) {
        return response()->json(['available' => true]);
    }
    $exists = User::where('username', $username)->exists();

    return response()->json([
        'available' => ! $exists,
        'message' => $exists ? 'The username has already been taken.' : null,
    ]);
})->middleware('throttle:60,1')->name('check-username');

// Custom Register POST route to ensure uploaded files (loi_file) are properly passed to CreateNewUser action
Route::post('/register', function (Request $request, CreateNewUser $creator) {
    $input = array_merge($request->all(), $request->allFiles());

    try {
        $user = $creator->create($input);
    } catch (ValidationException $e) {
        Log::error('REGISTER VALIDATION FAILED', [
            'errors' => $e->errors(),
        ]);
        throw $e;
    }

    Auth::guard('web')->login($user);
    if ($request->hasSession()) {
        $request->session()->regenerate();
    }

    return redirect()->route('vendor.pending-approval');
})->middleware(['guest', 'throttle:registration'])->name('register.store');

// Override Fortify password reset routes to allow Username or Email
Route::post('/forgot-password', [PasswordResetLinkController::class, 'store'])
    ->middleware('throttle:forgot-password')
    ->name('password.email');
Route::post('/reset-password', [NewPasswordController::class, 'store'])
    ->middleware('throttle:reset-password')
    ->name('password.update');

// Forced Password Change Routes (For Imported Vendors on First Login)
Route::middleware(['auth'])->group(function () {
    Route::get('/change-password', [ForcePasswordChangeController::class, 'show'])->name('password.change');
    Route::post('/change-password', [ForcePasswordChangeController::class, 'update'])->name('password.change.update');
});

// User authentication check endpoint
Route::get('/user', function () {
    if (Auth::check()) {
        return response()->json([
            'user' => Auth::user(),
            'authenticated' => true,
        ]);
    }

    return response()->json(['authenticated' => false], 401);
})->middleware('auth');

// Session Keep-Alive Endpoint for warning modal & extending session
Route::get('/session/keep-alive', function () {
    return response()->json([
        'status' => 'active',
        'refreshed_at' => now()->toIso8601String(),
    ]);
})->middleware('auth')->name('session.keep-alive');

// General Dashboard Route
Route::get('/dashboard', function () {
    return Inertia::render('dashboard/index');
})->middleware('auth')->name('dashboard');

// Notification Routes
Route::middleware(['auth'])->prefix('notifications')->name('notifications.')->group(function () {
    Route::get('/', [NotificationController::class, 'index'])->name('index');
    Route::get('/page', function () {
        return Inertia::render('Notifications/Index');
    })->name('page');
    Route::get('/unread-count', [NotificationController::class, 'unreadCount'])->name('unread-count');
    Route::patch('/mark-all-read', [NotificationController::class, 'markAllAsRead'])->name('mark-all-read');
    Route::patch('/{id}/read', [NotificationController::class, 'markAsRead'])->name('mark-read');
    Route::delete('/{id}', [NotificationController::class, 'delete'])->name('delete');
    Route::post('/send-vendor-notification', [NotificationController::class, 'sendVendorNotification'])->name('send-vendor-notification');
    if (app()->environment('local')) {
        Route::post('/test', [NotificationController::class, 'createTest'])->name('test');
    }
});

// Activity Log & Archive Routes (Protected by role and vendor approval)
Route::middleware(['auth', 'role:head,market_supervisor,vendor,revenue_clerk_collector', 'vendor.approved'])->prefix('activity-logs')->name('activity-logs.')->group(function () {
    Route::get('/', [ActivityLogController::class, 'index'])->name('index');
    Route::get('/recent', [ActivityLogController::class, 'recent'])->name('recent');
    Route::get('/export', [ActivityLogController::class, 'export'])->name('export');
    Route::post('/clear', [ActivityLogController::class, 'clear'])->name('clear');
});

// Dedicated Archive Route
Route::middleware(['auth', 'role:head,market_supervisor,vendor,revenue_clerk_collector', 'vendor.approved'])->get('/archive', [ActivityLogController::class, 'archive'])->name('archive');

// Help & Support
Route::middleware(['auth'])->get('/help', HelpSupportController::class)->name('help');

// For Head Routing
Route::middleware(['auth', 'role:head'])->prefix('head')->name('head.')->group(function () {

    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // Manage user Controller and routing
    Route::get('/users', fn () => redirect()->route('head.manage-users'));
    Route::get('/manage-users', ViewUsersController::class)->name('manage-users');
    Route::get('/users/{id}', ShowUserController::class)->name('users.show');
    Route::post('/users/{id}/privileged-details', [ShowUserController::class, 'privilegedDetails'])->name('users.privileged-details');

    // User Creation
    Route::post('/users', [CreateUserController::class, 'store'])->name('users.store');

    // User Updates
    Route::get('/users/{user}/edit', [UpdateUserController::class, 'edit'])->name('users.edit');
    Route::put('/users/{user}', [UpdateUserController::class, 'update'])->name('users.update');
    Route::put('/users/{user_id}/reset-password', [UpdateUserController::class, 'resetPassword'])->name('users.reset-password');

    // User Deletion / Restore / Force Delete
    Route::delete('/users/{user_id}', [DeleteUserController::class, 'destroy'])->name('users.destroy');
    Route::post('/users/{user_id}/restore', [DeleteUserController::class, 'restore'])->name('users.restore');
    Route::delete('/users/{user_id}/force-delete', [DeleteUserController::class, 'forceDelete'])->name('users.force-delete');

    // Reports
    Route::get('/reports', [PaymentReportsController::class, 'index'])->name('reports.index');
    Route::get('/reports/print-rcd', [PaymentReportsController::class, 'printRcd'])->name('reports.print-rcd');
});

// For Market Supervisor Routing
Route::middleware(['auth', 'role:market_supervisor'])->prefix('market-supervisor')->name('market-supervisor.')->group(function () {

    Route::get('/dashboard', [MarketSupervisorDashboardController::class, 'index'])->name('dashboard');

    // Manage Vendors controller and routing
    Route::get('manage-vendors', [VendorController::class, 'index'])->name('manage-vendors.index');
    Route::get('manage-vendors/{id}/qr-image', [VendorController::class, 'qrImage'])->name('manage-vendors.qr-image');
    Route::get('manage-vendors/{id}/loi-file', [VendorController::class, 'loiFile'])->name('manage-vendors.loi-file');
    Route::get('manage-vendors/{id}', [VendorController::class, 'show'])->name('manage-vendors.show');

    // Vendor Rent Bills
    Route::get('manage-vendors/{vendorId}/rent-bills', [VendorRentBillController::class, 'index'])->name('manage-vendors.rent-bills');

    // Vendor Approval
    Route::patch('vendors/{id}/approve', [UpdateApprovalController::class, 'update'])->name('vendors.approve');
    Route::patch('vendors/{id}/reject', [VendorController::class, 'rejectLetterOfIntent'])->name('vendors.reject');

    // Vendor Stepper Review Process (Step 1: Profile, Step 2: LOI)
    Route::post('vendors/{id}/review/approve-profile', [VendorReviewController::class, 'approveProfile'])->name('vendors.review.approve-profile');
    Route::post('vendors/{id}/review/send-back-profile', [VendorReviewController::class, 'sendBackProfile'])->name('vendors.review.send-back-profile');
    Route::post('vendors/{id}/review/approve-loi', [VendorReviewController::class, 'approveLoi'])->name('vendors.review.approve-loi');
    Route::post('vendors/{id}/review/send-back-loi', [VendorReviewController::class, 'sendBackLoi'])->name('vendors.review.send-back-loi');
    Route::post('vendors/{id}/review/reset-loi-attempts', [VendorReviewController::class, 'resetLoiAttempts'])->name('vendors.review.reset-loi-attempts');

    // Vendor Details
    Route::get('vendors/{id}/edit', [VendorDetailsController::class, 'edit'])->name('vendors.edit');
    Route::patch('vendors/{id}/details', [VendorDetailsController::class, 'update'])->name('vendors.update');

    // Delete / Archive Vendor
    Route::delete('vendors/{id}', [DeleteVendorController::class, 'destroy'])->name('vendors.destroy');
    Route::post('vendors/{id}/restore', [DeleteVendorController::class, 'restore'])->name('vendors.restore');
    Route::delete('vendors/{id}/force-delete', [DeleteVendorController::class, 'forceDelete'])->name('vendors.force-delete');

    // Manage Payments and routing
    Route::get('manage-payments', [PaymentController::class, 'index'])->name('payment.index');
    Route::get('manage-payments/vendor/{vendorId}', [PaymentController::class, 'vendorStalls'])->name('payment.vendor');
    Route::get('manage-payments/rental/{rentalId}', [PaymentController::class, 'ledger'])->name('payment.ledger');

    // Payments Reports and routing
    Route::get('payment-reports', [PaymentReportsController::class, 'index'])->name('payment-reports.index');
    Route::get('payment-reports/print-rcd', [PaymentReportsController::class, 'printRcd'])->name('payment-reports.print-rcd');

    // Rent Bills (All)
    Route::get('rent-bills', [RentBillController::class, 'index'])->name('rent-bills.index');
    Route::get('rent-bills/{billId}', [RentBillController::class, 'show'])->name('rent-bills.show');

    // Stall Mapping
    Route::get('stall-mapping', [StallMappingController::class, 'index'])->name('stall-mapping');
    Route::get('stall-mapping/vendor-payment/{userId}', [StallMappingController::class, 'getVendorPayment'])->name('stall-mapping.vendor-payment');

    Route::get('rental-applications', ViewRentalApplicationsController::class)->name('rental-applications.index');
    Route::patch('rental-applications/{id}', [UpdateRentalApplicationController::class, '__invoke'])->name('rental-applications.update');
    Route::patch('rental-applications/{id}/approve', ApproveRentalApplicationController::class)->name('rental-applications.approve');
    Route::patch('rental-applications/{id}/reject', RejectRentalApplicationController::class)->name('rental-applications.reject');
    Route::post('rental-applications/schedule-raffle', ScheduleRaffleController::class)->name('rental-applications.schedule-raffle');

    // Walk-in Feature
    Route::get('walk-in/template', [WalkInController::class, 'template'])->name('walk-in.template');
    Route::get('walk-in/export', [WalkInController::class, 'export'])->name('walk-in.export');
    Route::post('walk-in/import', [WalkInController::class, 'import'])->name('walk-in.import');
    Route::post('walk-in/confirm', [WalkInController::class, 'confirmImport'])->name('walk-in.confirm');
    Route::post('walk-in/register', [WalkInController::class, 'registerSingle'])->name('walk-in.register');
    Route::get('walk-in/export-credentials', [WalkInController::class, 'exportCredentials'])->name('walk-in.export-credentials');
    Route::get('walk-in/export-failed/{token}', [WalkInController::class, 'exportFailedRows'])->name('walk-in.export-failed');
    Route::post('walk-in/rollback', [WalkInController::class, 'rollbackBatch'])->name('walk-in.rollback');

    // Contract Termination
    Route::get('contract-terminations', [ContractTerminationController::class, 'index'])->name('contract-terminations.index');
    Route::patch('stall-rentals/{rental}/terminate', TerminateStallRentalController::class)->name('stall-rentals.terminate');
    Route::patch('stall-rentals/{rental}/termination-request', HandleTerminationRequestController::class)->name('stall-rentals.handle-termination-request');

    // Maintenance Incident Management
    Route::get('maintenance-tickets', [SupervisorMaintenanceTicketController::class, 'index'])->name('maintenance-tickets.index');
    Route::patch('maintenance-tickets/{ticket}', [SupervisorMaintenanceTicketController::class, 'update'])->name('maintenance-tickets.update');
});

// Vendor Pending Approval Route (accessible to unapproved vendors)
Route::middleware(['auth', 'role:vendor'])->prefix('vendor')->name('vendor.')->group(function () {
    Route::get('/pending-approval', [PendingApprovalController::class, 'index'])->name('pending-approval');
    Route::post('/profile/resubmit', [PendingApprovalController::class, 'resubmitProfile'])->name('profile.resubmit');

    // LOI operations accessible while pending approval
    Route::get('/letter-of-intent/file', [PendingApprovalController::class, 'loiFile'])->name('letter-of-intent.file');
    Route::delete('/letter-of-intent/cancel', [LetterOfIntentController::class, 'cancelLoi'])->name('letter-of-intent.cancel');
    Route::post('/letter-of-intent/resubmit', [LetterOfIntentController::class, 'resubmitLoi'])->name('letter-of-intent.resubmit');
    Route::post('/letter-of-intent/upload', [LetterOfIntentController::class, 'upload'])->name('letter-of-intent.upload');
    Route::get('/letter-of-intent/status', [LetterOfIntentController::class, 'getStatus'])->name('letter-of-intent.status');
});

// Approved Vendor Portal Routes
Route::middleware(['auth', 'role:vendor', 'vendor.approved'])->prefix('vendor')->name('vendor.')->group(function () {

    Route::get('/dashboard', [App\Http\Controllers\Vendor\DashboardController::class, 'index'])->name('dashboard');

    // Billing Routes
    Route::get('/billing', [BillingController::class, 'dashboard'])->name('billing.dashboard');
    Route::get('/billing/bills', [BillingController::class, 'bills'])->name('billing.bills');
    Route::get('/billing/bills/{billId}', [BillingController::class, 'showBill'])->name('billing.show-bill');
    Route::get('/billing/payment-history', [BillingController::class, 'paymentHistory'])->name('billing.payment-history');

    // Letter Of Intent Route Process
    // The actual PDF generation route
    Route::get('/letter-of-intent/download', [LetterOfIntentController::class, 'download'])->name('letter-of-intent.download');
    // The PDF preview route
    Route::get('/letter-of-intent/preview', [LetterOfIntentController::class, 'preview'])->name('letter-of-intent.preview');

    // My Submitted Documents
    Route::get('/documents', [VendorDocumentController::class, 'index'])->name('documents.index');
    Route::get('/documents/file/{id?}', [VendorDocumentController::class, 'file'])->name('documents.file');
    Route::get('/documents/download/{id?}', [VendorDocumentController::class, 'download'])->name('documents.download');

    // Application Form and routing
    Route::get('rental-application', ShowRentalApplicationController::class)->name('rental-application.index');
    Route::post('rental-application', StoreRentalApplicationController::class)->name('rental-application.store');
    Route::delete('rental-application/{applicationId}', DeleteRentalApplicationController::class)->name('rental-application.destroy');

    // Payment History and routing
    Route::get('payment-history', [PaymentHistoryController::class, 'index'])->name('payment-history.index');
    Route::get('payment-history/{rentalId}', [PaymentHistoryController::class, 'show'])->name('payment-history.show');

    // My Stall and QR Code Routing
    Route::get('mystall', [MyStallController::class, 'index'])->name('mystall.index');
    Route::get('vendorqrcode', GetQRCodeController::class)->name('vendorqrcode.index');

    // Contract Termination Request
    Route::post('stall-rentals/{rental}/request-termination', RequestTerminationController::class)->name('stall-rentals.request-termination');

    // Maintenance Incident Ticketing
    Route::get('maintenance-tickets', [VendorMaintenanceTicketController::class, 'index'])->name('maintenance-tickets.index');
    Route::post('maintenance-tickets', [VendorMaintenanceTicketController::class, 'store'])->name('maintenance-tickets.store');
});

// For Revenue Clerk Collector Routing
Route::middleware(['auth', 'role:revenue_clerk_collector'])->prefix('rcc')->name('rcc.')->group(function () {

    Route::get('/dashboard', [RCCDashboardController::class, 'index'])->name('dashboard');

    // Senior-Friendly Record Payments Routes
    Route::get('/record-payment', [RecordPaymentPageController::class, 'index'])->name('record-payment.index');
    Route::get('/record-payment/search', [RecordPaymentPageController::class, 'search'])->name('record-payment.search');

    // Payment Transaction Routes for RCC
    Route::get('/payment-transaction', IndexPaymentRecordController::class)->name('payment-transaction.index');
    Route::get('/vendors/{vendorId}/payments', GetVendorPaymentsController::class)->name('vendors.payments');
    Route::post('/vendors/{vendorId}/record-payment', RecordPaymentController::class)->name('vendors.record-payment');
    Route::get('/vendors/{vendorId}/record-payment', fn () => redirect()->route('rcc.payment-transaction.index'));
    Route::post('/vendors/{vendorId}/record-security-deposit', RecordSecurityDepositController::class)->name('vendors.record-security-deposit');
    Route::get('/vendors/{vendorId}/record-security-deposit', fn () => redirect()->route('rcc.payment-transaction.index'));
    Route::delete('/payments/{paymentId}/void', VoidPaymentController::class)->name('payments.void');

    Route::get('/payment-transaction/scan-qr', [RecordPaymentPageController::class, 'scanQr'])->name('payment-transaction.scan-qr');

    Route::get('/payment-transaction/next-or-number', [PaymentReceiptController::class, 'getNextOrNumber'])->name('payment-transaction.next-or-number');
    Route::get('/payment-transaction/check-or-number', [PaymentReceiptController::class, 'checkOrNumber'])->name('payment-transaction.check-or-number');
    Route::get('/payment-transaction/{id}', function ($id) {
        $rental = StallRental::with('stall')->find($id);
        if ($rental && $rental->vendor_id) {
            return redirect()->route('rcc.record-payment.index', [
                'vendor_id' => $rental->vendor_id,
                'rentalId' => $rental->rental_id,
                'stall' => $rental->stall?->stall_number,
            ]);
        }
        $vendor = Vendor::find($id);
        if ($vendor) {
            return redirect()->route('rcc.record-payment.index', [
                'vendor_id' => $vendor->vendor_id,
            ]);
        }

        return redirect()->route('rcc.record-payment.index');
    })->name('payment-transaction.show');

    Route::get('/payment-transaction/{paymentId}/receipt', [PaymentReceiptController::class, 'preview'])->name('payment-transaction.receipt.preview');
    Route::get('/payment-transaction/{paymentId}/receipt/pdf', [PaymentReceiptController::class, 'downloadPdf'])->name('payment-transaction.receipt.pdf');

    Route::get('/payments-history', [PaymentsHistoryController::class, 'index'])->name('payments-history.index');
    Route::get('/payments-history/vendor/{vendorId}', [PaymentsHistoryController::class, 'vendorStalls'])->name('payments-history.vendor');
    Route::get('/payments-history/rental/{rentalId}', [PaymentsHistoryController::class, 'ledger'])->name('payments-history.ledger');
});

// Shared Staff & Vendor Routes
Route::middleware(['auth', 'role:revenue_clerk_collector,market_supervisor,head,admin'])->group(function () {
    Route::get('/staff/vendors/{id}/qr-image', [VendorController::class, 'qrImage'])->name('staff.vendor.qr-image');
    Route::get('/staff/vendors/{id}/loi-file', [VendorController::class, 'loiFile'])->name('staff.vendor.loi-file');
});

// Shared Official Receipt Routes (Accountable Form No. 51 preview and PDF download)
Route::middleware(['auth', 'role:revenue_clerk_collector,market_supervisor,head,vendor', 'vendor.approved'])->group(function () {
    Route::get('/payments/{paymentId}/receipt', [PaymentReceiptController::class, 'preview'])->name('payments.receipt.preview');
    Route::get('/payments/{paymentId}/receipt/pdf', [PaymentReceiptController::class, 'downloadPdf'])->name('payments.receipt.pdf');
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
Route::get('/policy', function () {
    return Inertia::render('Landing-Page/Policy');
})->name('policy');
Route::get('/faq', fn () => redirect('/#faq'))->name('faq');
Route::get('/contact', fn () => redirect('/#contact'))->name('contact');

// Dedicated QR Code direct image response for vendors (works even if storage:link symlink is absent)
Route::middleware(['auth', 'role:vendor', 'vendor.approved'])
    ->get('/vendor/vendorqrcode/image', GetQRCodeImageController::class)
    ->name('vendor.vendorqrcode.image');

// Hostinger One-Click Storage Setup & QR Generator (visit in browser once to fix symlink & missing QRs)
Route::get('/hostinger-storage-setup', function () {
    $results = [];

    // 1. Storage symlink creation
    try {
        $publicStorage = public_path('storage');
        $targetStorage = storage_path('app/public');

        if (! file_exists($publicStorage)) {
            if (function_exists('symlink')) {
                @symlink($targetStorage, $publicStorage);
                $results['symlink'] = 'Created via symlink()';
            } else {
                Artisan::call('storage:link');
                $results['symlink'] = trim(Artisan::output());
            }
        } else {
            $results['symlink'] = 'public/storage already exists';
        }
    } catch (Throwable $e) {
        $results['symlink_error'] = $e->getMessage();
    }

    // 2. Ensure qrcodes directory exists
    $qrDir = storage_path('app/public/qrcodes');
    if (! is_dir($qrDir)) {
        mkdir($qrDir, 0755, true);
        $results['qr_dir'] = 'Created storage/app/public/qrcodes';
    } else {
        $results['qr_dir'] = 'storage/app/public/qrcodes exists';
    }

    // 3. Generate QR codes for all vendors
    try {
        Artisan::call('vendors:generate-qr', ['--force' => true]);
        $results['qr_generation'] = trim(Artisan::output());
    } catch (Throwable $e) {
        $results['qr_generation_error'] = $e->getMessage();
    }

    // 4. Optimize clear
    try {
        Artisan::call('optimize:clear');
        $results['optimize_clear'] = 'Caches cleared successfully';
    } catch (Throwable $e) {
        $results['optimize_clear_error'] = $e->getMessage();
    }

    return response()->json([
        'status' => 'success',
        'message' => 'Hostinger setup tasks executed successfully!',
        'details' => $results,
    ]);
});

// Error UI Test Routes (only available in local environment)
if (app()->environment('local')) {
    Route::get('/test-error/{code}', function ($code) {
        abort($code);
    })->where('code', '[0-9]+');

    // Convenience routes for quick testing
    Route::get('/test-403', fn () => abort(403));
    Route::get('/test-404', fn () => abort(404));
    Route::get('/test-500', fn () => abort(500));
    Route::get('/test-503', fn () => abort(503));
}

require __DIR__.'/settings.php';

Route::get('/clear-cache-now', function () {
    Artisan::call('optimize:clear');

    return 'Cache cleared!';
});
