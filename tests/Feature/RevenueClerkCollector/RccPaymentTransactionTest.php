<?php

use App\Enums\RentalPaymentStatus;
use App\Enums\UserRole;
use App\Models\Establishment;
use App\Models\RentalBill;
use App\Models\RentalPayment;
use App\Models\Section;
use App\Models\Stall;
use App\Models\StallRental;
use App\Models\User;
use App\Models\Vendor;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;

uses(RefreshDatabase::class);

beforeEach(function () {
    Notification::fake();

    $this->rcc = User::factory()->create([
        'role' => UserRole::REVENUE_CLERK_COLLECTOR,
        'username' => 'rcc_clerk_01',
    ]);

    $this->establishment = Establishment::create([
        'name' => 'public_market',
    ]);

    $this->section = Section::create([
        'section_name' => 'Dry Goods',
        'establishment_id' => $this->establishment->id,
    ]);

    $this->stall = Stall::create([
        'stall_number' => 'STALL-RCC-01',
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'status' => 'occupied',
        'rental_rate' => 2000.00,
    ]);

    $this->vendorUser = User::factory()->create([
        'role' => UserRole::VENDOR,
    ]);

    $this->vendor = Vendor::factory()->create([
        'user_id' => $this->vendorUser->user_id,
        'first_name' => 'Juana',
        'last_name' => 'Change',
        'approval_status' => 'approved',
        'account_status' => 'active',
    ]);

    $this->rental = StallRental::create([
        'vendor_id' => $this->vendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'monthly_rent' => 2000.00,
        'total_amount' => 2000.00,
        'current_balance' => 2000.00,
        'rental_status' => 'active',
        'payment_status' => 'unpaid',
        'start_date' => now()->startOfMonth()->toDateString(),
        'end_date' => now()->addYear()->toDateString(),
    ]);

    $this->bill = RentalBill::create([
        'rental_id' => $this->rental->rental_id,
        'bill_number' => 'BILL-RCC-001',
        'billing_month' => now()->startOfMonth()->toDateString(),
        'due_date' => now()->addDays(10)->toDateString(),
        'amount_due' => 2000.00,
        'amount_paid' => 0.00,
        'status' => 'pending',
    ]);
});

test('rcc can view payment transactions index page', function () {
    $response = $this->actingAs($this->rcc)->get(route('rcc.payment-transaction.index'));

    $response->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Revenue-clerk-collector/payment-transaction/Index')
            ->has('payments')
            ->has('totalCompleted')
        );
});

test('rcc can record monthly rental payment via http post', function () {
    $response = $this->actingAs($this->rcc)
        ->post(route('rcc.vendors.record-payment', $this->vendor->vendor_id), [
            'rental_id' => $this->rental->rental_id,
            'bill_id' => $this->bill->bill_id,
            'amount' => 2000.00,
            'payment_date' => now()->toDateString(),
            'payment_method' => 'cash',
            'payment_tracking_number' => 'OR-TEST-123456',
            'notes' => 'Full monthly payment received in cash.',
        ]);

    $response->assertRedirect(route('rcc.payment-transaction.index'));
    $response->assertSessionHas('success');

    $this->bill->refresh();
    $this->rental->refresh();

    expect($this->bill->status)->toBe('paid');
    expect((float) $this->bill->amount_paid)->toBe(2000.00);
    expect((float) $this->rental->current_balance)->toBe(0.00);

    $this->assertDatabaseHas('rental_payments', [
        'rental_id' => $this->rental->rental_id,
        'amount' => 2000.00,
        'payment_method' => 'cash',
        'recorded_by' => $this->rcc->user_id,
    ]);
});

test('rcc can record security deposit for pending tenancy', function () {
    $pendingStall = Stall::create([
        'stall_number' => 'STALL-RESERVED-01',
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'status' => 'reserved',
        'rental_rate' => 2500.00,
    ]);

    $pendingRental = StallRental::create([
        'vendor_id' => $this->vendor->vendor_id,
        'stall_id' => $pendingStall->stall_id,
        'monthly_rent' => 2500.00,
        'total_amount' => 2500.00,
        'current_balance' => 2500.00,
        'rental_status' => 'pending',
        'start_date' => now()->toDateString(),
        'end_date' => now()->addYear()->toDateString(),
        'intended_start_date' => now()->addDays(5)->toDateString(),
        'security_deposit_due_at' => now()->addDays(3),
    ]);

    $response = $this->actingAs($this->rcc)
        ->post(route('rcc.vendors.record-security-deposit', $this->vendor->vendor_id), [
            'rental_id' => $pendingRental->rental_id,
            'occupancy_start_date' => now()->addDays(5)->toDateString(),
            'payment_date' => now()->toDateString(),
            'payment_method' => 'cash',
            'notes' => 'Security deposit paid.',
        ]);

    $response->assertRedirect(route('rcc.payment-transaction.index'));
    $response->assertSessionHas('success');

    $pendingRental->refresh();
    $pendingStall->refresh();

    expect($pendingRental->rental_status)->toBe('active');
    expect($pendingStall->status)->toBe('occupied');

    $this->assertDatabaseHas('rental_payments', [
        'rental_id' => $pendingRental->rental_id,
        'payment_type' => 'security_deposit',
        'amount' => 2500.00,
    ]);
});

test('rcc can void a recorded payment with reason', function () {
    $payment = RentalPayment::create([
        'rental_id' => $this->rental->rental_id,
        'bill_id' => $this->bill->bill_id,
        'payment_tracking_number' => 'OR-VOID-01',
        'payment_type' => 'monthly_rental',
        'amount' => 2000.00,
        'payment_date' => now()->toDateString(),
        'payment_method' => 'cash',
        'status' => RentalPaymentStatus::COMPLETED,
        'recorded_by' => $this->rcc->user_id,
    ]);

    $this->bill->update(['status' => 'paid', 'amount_paid' => 2000.00]);
    $this->rental->update(['current_balance' => 0.00]);

    $response = $this->actingAs($this->rcc)
        ->delete(route('rcc.payments.void', $payment->payment_id), [
            'void_reason' => 'Erroneous amount inputted by collector clerk.',
        ]);

    $response->assertRedirect();
    $response->assertSessionHas('success');

    $payment->refresh();
    expect($payment->status)->toBe(RentalPaymentStatus::VOIDED);
    expect($payment->void_reason)->toBe('Erroneous amount inputted by collector clerk.');
});

test('non rcc role cannot record payments', function () {
    $vendorUser = User::factory()->create(['role' => UserRole::VENDOR]);

    $response = $this->actingAs($vendorUser)
        ->post(route('rcc.vendors.record-payment', $this->vendor->vendor_id), [
            'rental_id' => $this->rental->rental_id,
            'amount' => 2000.00,
            'payment_date' => now()->toDateString(),
            'payment_method' => 'cash',
        ]);

    $response->assertForbidden();
});

test('rcc cannot record payment with future payment date', function () {
    $futureDate = now()->addDays(2)->toDateString();

    $response = $this->actingAs($this->rcc)
        ->post(route('rcc.vendors.record-payment', $this->vendor->vendor_id), [
            'rental_id' => $this->rental->rental_id,
            'amount' => 1000.00,
            'payment_date' => $futureDate,
            'payment_method' => 'cash',
        ]);

    $response->assertSessionHasErrors('payment_date');
});

test('rcc cannot record payment with duplicate OR number', function () {
    RentalPayment::create([
        'rental_id' => $this->rental->rental_id,
        'bill_id' => $this->bill->bill_id,
        'or_number' => 'OR-DUP-001',
        'payment_type' => 'monthly_rental',
        'amount' => 1000.00,
        'payment_date' => now()->toDateString(),
        'payment_method' => 'cash',
        'status' => RentalPaymentStatus::COMPLETED,
        'recorded_by' => $this->rcc->user_id,
    ]);

    $response = $this->actingAs($this->rcc)
        ->post(route('rcc.vendors.record-payment', $this->vendor->vendor_id), [
            'rental_id' => $this->rental->rental_id,
            'bill_id' => $this->bill->bill_id,
            'or_number' => 'OR-DUP-001',
            'amount' => 1000.00,
            'payment_date' => now()->toDateString(),
            'payment_method' => 'cash',
        ]);

    $response->assertSessionHasErrors('or_number');
});

test('rcc cannot record payment for inactive tenancy', function () {
    $this->rental->update(['rental_status' => 'terminated']);

    $response = $this->actingAs($this->rcc)
        ->post(route('rcc.vendors.record-payment', $this->vendor->vendor_id), [
            'rental_id' => $this->rental->rental_id,
            'amount' => 2000.00,
            'payment_date' => now()->toDateString(),
            'payment_method' => 'cash',
        ]);

    $response->assertSessionHasErrors('error');
});

test('rcc payment handles idempotency key correctly', function () {
    $idempotencyKey = 'idem-token-test-12345';

    // First request succeeds
    $res1 = $this->actingAs($this->rcc)
        ->post(route('rcc.vendors.record-payment', $this->vendor->vendor_id), [
            'rental_id' => $this->rental->rental_id,
            'bill_id' => $this->bill->bill_id,
            'amount' => 2000.00,
            'payment_date' => now()->toDateString(),
            'payment_method' => 'cash',
            'idempotency_key' => $idempotencyKey,
        ]);

    $res1->assertRedirect(route('rcc.payment-transaction.index'));

    // Second request with same idempotency key fails
    $res2 = $this->actingAs($this->rcc)
        ->post(route('rcc.vendors.record-payment', $this->vendor->vendor_id), [
            'rental_id' => $this->rental->rental_id,
            'bill_id' => $this->bill->bill_id,
            'amount' => 2000.00,
            'payment_date' => now()->toDateString(),
            'payment_method' => 'cash',
            'idempotency_key' => $idempotencyKey,
        ]);

    $res2->assertSessionHasErrors('error');
});

test('void payment requires reason and appends -VOID to or_number', function () {
    $payment = RentalPayment::create([
        'rental_id' => $this->rental->rental_id,
        'bill_id' => $this->bill->bill_id,
        'or_number' => 'OR-TO-VOID-999',
        'payment_type' => 'monthly_rental',
        'amount' => 2000.00,
        'payment_date' => now()->toDateString(),
        'payment_method' => 'cash',
        'status' => RentalPaymentStatus::COMPLETED,
        'recorded_by' => $this->rcc->user_id,
    ]);

    // Validation error when reason missing
    $noReasonRes = $this->actingAs($this->rcc)
        ->delete(route('rcc.payments.void', $payment->payment_id), [
            'void_reason' => '',
        ]);
    $noReasonRes->assertSessionHasErrors('void_reason');

    // Successful void appends -VOID
    $successRes = $this->actingAs($this->rcc)
        ->delete(route('rcc.payments.void', $payment->payment_id), [
            'void_reason' => 'Duplicate payment entered by error',
        ]);
    $successRes->assertRedirect();
    $successRes->assertSessionHas('success');

    $payment->refresh();
    expect($payment->status)->toBe(RentalPaymentStatus::VOIDED);
    expect($payment->or_number)->toBe('OR-TO-VOID-999-VOID');
});

test('void payment avoids unique collision when voided OR already exists', function () {
    $firstPayment = RentalPayment::create([
        'rental_id' => $this->rental->rental_id,
        'amount' => 1000.00,
        'or_number' => 'OR-DUPE-COLLISION-VOID',
        'payment_type' => 'monthly_rental',
        'payment_date' => now()->toDateString(),
        'payment_method' => 'cash',
        'status' => RentalPaymentStatus::VOIDED,
        'recorded_by' => $this->rcc->user_id,
    ]);

    $secondPayment = RentalPayment::create([
        'rental_id' => $this->rental->rental_id,
        'amount' => 1000.00,
        'or_number' => 'OR-DUPE-COLLISION',
        'payment_type' => 'monthly_rental',
        'payment_date' => now()->toDateString(),
        'payment_method' => 'cash',
        'status' => RentalPaymentStatus::COMPLETED,
        'recorded_by' => $this->rcc->user_id,
    ]);

    $res = $this->actingAs($this->rcc)
        ->delete(route('rcc.payments.void', $secondPayment->payment_id), [
            'void_reason' => 'Testing collision fallback logic',
        ]);

    $res->assertRedirect();
    $res->assertSessionHas('success');

    $secondPayment->refresh();
    expect($secondPayment->status)->toBe(RentalPaymentStatus::VOIDED);
    expect($secondPayment->or_number)->toBe("OR-DUPE-COLLISION-VOID-{$secondPayment->payment_id}");
});

test('non-rcc roles get 403 on rcc routes', function () {
    $roles = [
        UserRole::VENDOR,
        UserRole::SUPERVISOR,
        UserRole::HEAD,
    ];

    foreach ($roles as $role) {
        $user = User::factory()->create(['role' => $role]);

        $this->actingAs($user)
            ->get(route('rcc.payment-transaction.index'))
            ->assertForbidden();

        $this->actingAs($user)
            ->post(route('rcc.vendors.record-payment', $this->vendor->vendor_id), [
                'rental_id' => $this->rental->rental_id,
                'amount' => 500.00,
                'payment_date' => now()->toDateString(),
                'payment_method' => 'cash',
            ])
            ->assertForbidden();

        $this->actingAs($user)
            ->post(route('rcc.vendors.record-security-deposit', $this->vendor->vendor_id), [
                'rental_id' => $this->rental->rental_id,
                'payment_date' => now()->toDateString(),
                'payment_method' => 'cash',
            ])
            ->assertForbidden();
    }
});

test('rcc can view record payments page with pending deposits', function () {
    $response = $this->actingAs($this->rcc)->get(route('rcc.record-payment.index'));

    $response->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Revenue-clerk-collector/record-payments/Index')
            ->has('pendingDeposits')
            ->has('pendingDepositsCount')
        );
});

test('rcc can search vendors by name or stall number for payment recording', function () {
    // 1. Search by vendor first name
    $resByName = $this->actingAs($this->rcc)
        ->getJson(route('rcc.record-payment.search', ['q' => 'Juana']));

    $resByName->assertSuccessful()
        ->assertJsonCount(1, 'vendors')
        ->assertJsonFragment([
            'vendor_id' => $this->vendor->vendor_id,
            'vendor_name' => 'Juana Change',
        ]);

    // 2. Search by stall number
    $resByStall = $this->actingAs($this->rcc)
        ->getJson(route('rcc.record-payment.search', ['q' => 'STALL-RCC-01']));

    $resByStall->assertSuccessful()
        ->assertJsonCount(1, 'vendors')
        ->assertJsonFragment([
            'stall_number' => 'STALL-RCC-01',
        ]);

    // 3. Search empty query returns empty
    $resEmpty = $this->actingAs($this->rcc)
        ->getJson(route('rcc.record-payment.search', ['q' => '']));

    $resEmpty->assertSuccessful()
        ->assertJson(['vendors' => []]);
});

test('rcc can view scan-qr page with active vendors prop', function () {
    $response = $this->actingAs($this->rcc)->get(route('rcc.payment-transaction.scan-qr'));

    $response->assertSuccessful()
        ->assertInertia(fn ($page) => $page
            ->component('Revenue-clerk-collector/payment-transaction/QRCodeScanner')
            ->has('vendors')
            ->where('vendors.0.vendor_id', $this->vendor->vendor_id)
            ->where('vendors.0.vendor_name', 'Juana Change')
            ->where('vendors.0.stalls.0.stall_number', 'STALL-RCC-01')
        );
});

test('rcc dashboard collect action redirects to record payment page with vendor and rental query params', function () {
    $response = $this->actingAs($this->rcc)
        ->get(route('rcc.payment-transaction.show', $this->rental->rental_id));

    $response->assertRedirect(route('rcc.record-payment.index', [
        'vendor_id' => $this->vendor->vendor_id,
        'rentalId' => $this->rental->rental_id,
        'stall' => $this->stall->stall_number,
    ]));
});

test('rcc can fetch vendor payments by numeric vendor_id when multiple stalls share numeric suffix', function () {
    // Add another stall ending with same numeric vendor_id to test collision avoidance
    $otherStall = Stall::create([
        'stall_number' => "GYM-{$this->vendor->vendor_id}",
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'status' => 'occupied',
        'rental_rate' => 1500.00,
    ]);

    StallRental::create([
        'vendor_id' => $this->vendor->vendor_id,
        'stall_id' => $otherStall->stall_id,
        'start_date' => now()->toDateString(),
        'end_date' => now()->addMonth()->toDateString(),
        'monthly_rent' => 1500.00,
        'total_amount' => 1500.00,
        'current_balance' => 1500.00,
        'rental_status' => 'pending',
        'payment_status' => 'unpaid',
    ]);

    // Request with raw numeric vendor_id (no 'vendor-' prefix)
    $response = $this->actingAs($this->rcc)
        ->getJson(route('rcc.vendors.payments', $this->vendor->vendor_id));

    $response->assertOk()
        ->assertJsonPath('vendor.vendor_id', $this->vendor->vendor_id)
        ->assertJsonCount(2, 'payments');
});
