<?php

use App\Actions\ApproveRentalApplicationAndCreateTenancy;
use App\Actions\RecordRentalPayment;
use App\Actions\RecordSecurityDeposit;
use App\Enums\RentalPaymentStatus;
use App\Models\Establishment;
use App\Models\RentalApplication;
use App\Models\RentalBill;
use App\Models\RentalPayment;
use App\Models\Section;
use App\Models\Stall;
use App\Models\StallRental;
use App\Models\User;
use App\Models\Vendor;
use App\Services\StallService;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->section = Section::factory()->create();
    $this->establishment = Establishment::factory()->create();
    $this->stall = Stall::factory()->create([
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'status' => 'available',
        'rental_rate' => 1500.00,
        'stall_number' => 'GYM-TEST-100',
    ]);
});

test('multiple vendors can apply for the same stall without reserving it prematurely', function () {
    $user1 = User::factory()->create(['role' => 'vendor']);
    $vendor1 = Vendor::factory()->create(['user_id' => $user1->user_id, 'approval_status' => 'approved']);

    $user2 = User::factory()->create(['role' => 'vendor']);
    $vendor2 = Vendor::factory()->create(['user_id' => $user2->user_id, 'approval_status' => 'approved']);

    // Vendor 1 applies
    $response1 = $this->actingAs($user1)->postJson(route('vendor.rental-application.store'), [
        'name' => 'Vendor One',
        'address' => 'Sample Address 1',
        'birthdate' => '1990-01-01',
        'sex' => 'male',
        'residence' => 'Town 1',
        'civilStatus' => 'Single',
        'occupation' => 'Trader',
        'annualGrossIncome' => 150000,
        'contact_number' => '09171111111',
        'selectedStall' => (string) $this->stall->stall_id,
    ]);

    $response1->assertStatus(200)->assertJsonPath('success', true);

    // Stall must STILL be available after Vendor 1 applies
    expect($this->stall->fresh()->status)->toBe('available');

    // Vendor 2 applies for the EXACT same stall
    $response2 = $this->actingAs($user2)->postJson(route('vendor.rental-application.store'), [
        'name' => 'Vendor Two',
        'address' => 'Sample Address 2',
        'birthdate' => '1992-02-02',
        'sex' => 'female',
        'residence' => 'Town 2',
        'civilStatus' => 'Married',
        'occupation' => 'Merchant',
        'annualGrossIncome' => 200000,
        'contact_number' => '09172222222',
        'selectedStall' => (string) $this->stall->stall_id,
    ]);

    $response2->assertStatus(200)->assertJsonPath('success', true);

    // Stall must STILL be available
    expect($this->stall->fresh()->status)->toBe('available');

    // Both applications must exist with pending status
    expect(RentalApplication::where('stall_id', $this->stall->stall_id)->where('application_status', 'pending')->count())->toBe(2);
});

test('same vendor cannot submit two active applications for the exact same stall', function () {
    $user = User::factory()->create(['role' => 'vendor']);
    $vendor = Vendor::factory()->create(['user_id' => $user->user_id, 'approval_status' => 'approved']);

    // First application
    $this->actingAs($user)->postJson(route('vendor.rental-application.store'), [
        'name' => 'Vendor One',
        'address' => 'Sample Address 1',
        'birthdate' => '1990-01-01',
        'sex' => 'male',
        'residence' => 'Town 1',
        'civilStatus' => 'Single',
        'occupation' => 'Trader',
        'annualGrossIncome' => 150000,
        'contact_number' => '09171111111',
        'selectedStall' => (string) $this->stall->stall_id,
    ])->assertStatus(200);

    // Second application by same vendor for same stall
    $response2 = $this->actingAs($user)->postJson(route('vendor.rental-application.store'), [
        'name' => 'Vendor One',
        'address' => 'Sample Address 1',
        'birthdate' => '1990-01-01',
        'sex' => 'male',
        'residence' => 'Town 1',
        'civilStatus' => 'Single',
        'occupation' => 'Trader',
        'annualGrossIncome' => 150000,
        'contact_number' => '09171111111',
        'selectedStall' => (string) $this->stall->stall_id,
    ]);

    $response2->assertStatus(409)->assertJsonPath('success', false);
});

test('supervisor approval sets stall status to reserved, creates pending rental, and auto-cancels competing applications', function () {
    $supervisor = User::factory()->create(['role' => 'market_supervisor']);

    $user1 = User::factory()->create(['role' => 'vendor']);
    $vendor1 = Vendor::factory()->create(['user_id' => $user1->user_id]);

    $user2 = User::factory()->create(['role' => 'vendor']);
    $vendor2 = Vendor::factory()->create(['user_id' => $user2->user_id]);

    $app1 = RentalApplication::create([
        'vendor_id' => $vendor1->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'application_status' => 'pending',
        'submitted_at' => now(),
    ]);

    $app2 = RentalApplication::create([
        'vendor_id' => $vendor2->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'application_status' => 'pending',
        'submitted_at' => now(),
        'scheduled_raffle_at' => now()->subMinute(),
    ]);

    $action = new ApproveRentalApplicationAndCreateTenancy;
    $result = $action->execute($app1, $supervisor, '2026-09-01', 'Approved via raffle');

    // Winning application must be approved
    expect($app1->fresh()->application_status)->toBe('approved');

    // Stall status must be RESERVED (not occupied yet)
    expect($this->stall->fresh()->status)->toBe('reserved');

    // StallRental created with pending status, intended_start_date set, security_deposit_due_at set (7 days)
    $rental = $result['stallRental'];
    expect($rental->rental_status)->toBe('pending');
    expect($rental->intended_start_date->toDateString())->toBe('2026-09-01');
    expect($rental->occupancy_start_date)->toBeNull();
    expect($rental->security_deposit_due_at)->not->toBeNull();
    expect($rental->daysUntilDepositExpiry())->toBeGreaterThanOrEqual(6);

    // No bill should be generated at approval time
    expect(RentalBill::where('rental_id', $rental->rental_id)->count())->toBe(0);

    // Competing application app2 must be CANCELLED
    expect($app2->fresh()->application_status)->toBe('cancelled');
    expect($app2->fresh()->rejection_reason)->toContain('raffle');
});

test('recording security deposit activates tenancy, sets stall to occupied, and generates first rental bill', function () {
    $rcc = User::factory()->create(['role' => 'revenue_clerk_collector']);
    $user = User::factory()->create(['role' => 'vendor']);
    $vendor = Vendor::factory()->create(['user_id' => $user->user_id]);

    $rental = StallRental::create([
        'vendor_id' => $vendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'intended_start_date' => '2026-09-01',
        'start_date' => '2026-09-01',
        'end_date' => '2026-10-01',
        'rental_status' => 'pending',
        'security_deposit_due_at' => now()->addDays(5),
        'monthly_rent' => $this->stall->rental_rate,
        'total_amount' => $this->stall->rental_rate,
        'current_balance' => $this->stall->rental_rate,
    ]);

    $this->stall->update(['status' => 'reserved']);

    $action = new RecordSecurityDeposit;
    $payment = $action->execute($rental, $rcc, '2026-09-01', '2026-08-10', 'OR#12345', 'cash');

    // Payment recorded as security deposit
    expect($payment->payment_type)->toBe('security_deposit');
    expect((float) $payment->amount)->toBe((float) $this->stall->rental_rate);

    // Stall rental is now active and occupancy_start_date set
    expect($rental->fresh()->rental_status)->toBe('active');
    expect($rental->fresh()->occupancy_start_date->toDateString())->toBe('2026-09-01');
    expect($rental->fresh()->security_deposit_due_at)->toBeNull();

    // Stall status is now occupied
    expect($this->stall->fresh()->status)->toBe('occupied');

    // First monthly bill generated
    expect(RentalBill::where('rental_id', $rental->rental_id)->count())->toBe(1);
});

test('monthly rental payment is blocked before security deposit is paid', function () {
    $rcc = User::factory()->create(['role' => 'revenue_clerk_collector']);
    $user = User::factory()->create(['role' => 'vendor']);
    $vendor = Vendor::factory()->create(['user_id' => $user->user_id]);

    $rental = StallRental::create([
        'vendor_id' => $vendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'intended_start_date' => '2026-09-01',
        'start_date' => '2026-09-01',
        'end_date' => '2026-10-01',
        'rental_status' => 'pending',
        'security_deposit_due_at' => now()->addDays(5),
        'monthly_rent' => $this->stall->rental_rate,
        'total_amount' => $this->stall->rental_rate,
    ]);

    $action = new RecordRentalPayment;

    expect(fn () => $action->execute($rental, 1500.00, $rcc))
        ->toThrow(Exception::class, 'Monthly rental payments can only be recorded for active tenancies');
});

test('artisan command stalls:expire-pending-deposits expires unpaid approved rentals and resets stall to available', function () {
    $user = User::factory()->create(['role' => 'vendor']);
    $vendor = Vendor::factory()->create(['user_id' => $user->user_id, 'approval_status' => 'approved']);

    $app = RentalApplication::create([
        'vendor_id' => $vendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'application_status' => 'approved',
        'submitted_at' => now()->subDays(10),
    ]);

    $rental = StallRental::create([
        'vendor_id' => $vendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'application_id' => $app->application_id,
        'intended_start_date' => '2026-09-01',
        'start_date' => '2026-09-01',
        'end_date' => '2026-10-01',
        'rental_status' => 'pending',
        'security_deposit_due_at' => now()->subHours(1), // Expiry past
        'monthly_rent' => $this->stall->rental_rate,
        'total_amount' => $this->stall->rental_rate,
    ]);

    $this->stall->update(['status' => 'reserved']);

    $this->artisan('stalls:expire-pending-deposits')->assertExitCode(0);

    // Application marked as rejected
    expect($app->fresh()->application_status)->toBe('rejected');

    // Rental marked as terminated with deposit_expired (not non_payment)
    expect($rental->fresh()->rental_status)->toBe('terminated');
    expect($rental->fresh()->termination_reason)->toBe('deposit_expired');

    // Stall restored to available
    expect($this->stall->fresh()->status)->toBe('available');

    // Vendor is NOT blacklisted and can apply again
    $reapplyResponse = $this->actingAs($user)->postJson(route('vendor.rental-application.store'), [
        'name' => 'Vendor One',
        'address' => 'Sample Address 1',
        'birthdate' => '1990-01-01',
        'sex' => 'male',
        'residence' => 'Town 1',
        'civilStatus' => 'Single',
        'occupation' => 'Trader',
        'annualGrossIncome' => 150000,
        'contact_number' => '09171111111',
        'selectedStall' => (string) $this->stall->stall_id,
    ]);

    $reapplyResponse->assertStatus(200)->assertJsonPath('success', true);
});

test('supervisor rejecting previously approved application cancels bills instead of deleting to preserve payment history', function () {
    $supervisor = User::factory()->create(['role' => 'market_supervisor']);
    $rcc = User::factory()->create(['role' => 'revenue_clerk_collector']);
    $user = User::factory()->create(['role' => 'vendor']);
    $vendor = Vendor::factory()->create(['user_id' => $user->user_id]);

    $app = RentalApplication::create([
        'vendor_id' => $vendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'application_status' => 'approved',
        'submitted_at' => now(),
    ]);

    $rental = StallRental::create([
        'vendor_id' => $vendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'application_id' => $app->application_id,
        'intended_start_date' => '2026-09-01',
        'start_date' => '2026-09-01',
        'end_date' => '2026-10-01',
        'rental_status' => 'active',
        'monthly_rent' => 1500.00,
        'total_amount' => 1500.00,
        'current_balance' => 750.00,
    ]);

    $this->stall->update(['status' => 'occupied']);

    // Create a partial bill
    $bill = RentalBill::create([
        'rental_id' => $rental->rental_id,
        'bill_number' => 'BILL-PARTIAL-01',
        'billing_month' => now()->startOfMonth()->toDateString(),
        'due_date' => now()->addDays(10)->toDateString(),
        'amount_due' => 1500.00,
        'amount_paid' => 750.00,
        'status' => 'partial',
    ]);

    // Create payment attached to this bill
    $payment = RentalPayment::create([
        'rental_id' => $rental->rental_id,
        'bill_id' => $bill->bill_id,
        'payment_type' => 'monthly_rental',
        'amount' => 750.00,
        'payment_date' => now()->toDateString(),
        'status' => RentalPaymentStatus::COMPLETED,
        'recorded_by' => $rcc->user_id,
    ]);

    // Supervisor rejects the application
    $response = $this->actingAs($supervisor)->patch(
        route('market-supervisor.rental-applications.reject', $app->application_id),
        [
            'rejection_reason' => 'Invalid business permit discovered.',
            'notes' => 'Contract terminated due to fraud.',
        ]
    );

    $response->assertSessionHasNoErrors();

    // Bill must be marked CANCELLED, NOT deleted!
    expect($bill->fresh()->status)->toBe('cancelled');

    // Payment record must still exist and point to the bill
    expect($payment->fresh())->not->toBeNull();

    // Tenancy terminated and stall available
    expect($rental->fresh()->rental_status)->toBe('terminated');
    expect($app->fresh()->application_status)->toBe('rejected');
    expect($this->stall->fresh()->status)->toBe('available');
});

test('market supervisor can view rental applications list even when vendor is archived or soft deleted', function () {
    $supervisor = User::factory()->create(['role' => 'market_supervisor']);
    $user = User::factory()->create(['role' => 'vendor']);
    $vendor = Vendor::factory()->create(['user_id' => $user->user_id]);

    $app = RentalApplication::create([
        'vendor_id' => $vendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'application_status' => 'pending',
        'submitted_at' => now(),
    ]);

    // Soft delete the vendor (archive)
    $vendor->delete();

    // Supervisor visits rental applications page
    $response = $this->actingAs($supervisor)->get(route('market-supervisor.rental-applications.index'));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('Market-Supervisor/Rental-applications/Index')
        ->has('initialApplications.data', 1)
    );
});

test('supervisor revoking approval sets application to cancelled, terminates tenancy, and vendor can submit new application', function () {
    $supervisor = User::factory()->create(['role' => 'market_supervisor']);
    $vendorUser = User::factory()->create(['role' => 'vendor']);
    $vendor = Vendor::factory()->create(['user_id' => $vendorUser->user_id, 'approval_status' => 'approved']);

    $app = RentalApplication::create([
        'vendor_id' => $vendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'application_status' => 'approved',
        'submitted_at' => now(),
    ]);

    $rental = StallRental::create([
        'vendor_id' => $vendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'application_id' => $app->application_id,
        'intended_start_date' => '2026-09-01',
        'start_date' => '2026-09-01',
        'end_date' => '2026-10-01',
        'rental_status' => 'pending',
        'monthly_rent' => 1500.00,
        'total_amount' => 1500.00,
    ]);

    $this->stall->update(['status' => 'reserved']);

    // Supervisor revokes approval with reason
    $response = $this->actingAs($supervisor)->patch(
        route('market-supervisor.rental-applications.update', $app->application_id),
        [
            'application_status' => 'cancelled',
            'rejection_reason' => 'Vendor failed to pay deposit within 5 days.',
        ]
    );

    $response->assertSessionHasNoErrors();

    // Application is cancelled with rejection reason
    expect($app->fresh()->application_status)->toBe('cancelled');
    expect($app->fresh()->rejection_reason)->toBe('Vendor failed to pay deposit within 5 days.');

    // Tenancy is terminated
    expect($rental->fresh()->rental_status)->toBe('terminated');
    expect($rental->fresh()->termination_reason)->toBe('voluntary');

    // Stall is back to available
    expect($this->stall->fresh()->status)->toBe('available');

    // Vendor is allowed to submit a new application for the stall
    $newAppResponse = $this->actingAs($vendorUser)->postJson(route('vendor.rental-application.store'), [
        'name' => 'Vendor One',
        'address' => 'Sample Address 1',
        'birthdate' => '1990-01-01',
        'sex' => 'male',
        'residence' => 'Town 1',
        'civilStatus' => 'Single',
        'occupation' => 'Trader',
        'annualGrossIncome' => 150000,
        'contact_number' => '09171111111',
        'selectedStall' => (string) $this->stall->stall_id,
    ]);

    $newAppResponse->assertStatus(200)->assertJsonPath('success', true);
});

test('approving a new application cycle creates a new stall rental without recycling terminated tenancy with paid security deposit', function () {
    $supervisor = User::factory()->create(['role' => 'market_supervisor']);
    $rcc = User::factory()->create(['role' => 'revenue_clerk_collector']);
    $vendorUser = User::factory()->create(['role' => 'vendor']);
    $vendor = Vendor::factory()->create(['user_id' => $vendorUser->user_id, 'approval_status' => 'approved']);

    // 1. Initial application & rental cycle (Cycle 1)
    $app1 = RentalApplication::create([
        'vendor_id' => $vendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'application_status' => 'approved',
        'submitted_at' => now()->subDays(10),
    ]);

    $rental1 = StallRental::create([
        'vendor_id' => $vendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'application_id' => $app1->application_id,
        'intended_start_date' => '2026-08-01',
        'start_date' => '2026-08-01',
        'end_date' => '2026-09-01',
        'rental_status' => 'pending',
        'monthly_rent' => 1500.00,
        'total_amount' => 1500.00,
        'current_balance' => 1500.00,
    ]);

    $this->stall->update(['status' => 'reserved']);

    // Deposit paid on Cycle 1
    $recordDepositAction = new RecordSecurityDeposit;
    $payment1 = $recordDepositAction->execute($rental1, $rcc, '2026-08-01', '2026-08-01', 'OR#001', 'cash');

    expect($rental1->fresh()->rental_status)->toBe('active');
    expect($rental1->fresh()->hasSecurityDepositPaid())->toBeTrue();

    // 2. Tenancy is terminated and approval revoked
    $rental1->update(['rental_status' => 'terminated', 'end_date' => now()]);
    $app1->update(['application_status' => 'cancelled', 'rejection_reason' => 'Contract terminated.']);
    $this->stall->update(['status' => 'available']);

    // 3. Vendor applies again (Cycle 2)
    $app2 = RentalApplication::create([
        'vendor_id' => $vendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'application_status' => 'pending',
        'submitted_at' => now(),
    ]);

    // Supervisor approves new application
    $approveAction = new ApproveRentalApplicationAndCreateTenancy;
    $result = $approveAction->execute($app2, $supervisor, '2026-09-10', 'Cycle 2 approved');

    $rental2 = $result['stallRental'];

    // Must be a NEW StallRental record, not recycling rental1!
    expect($rental2->rental_id)->not->toBe($rental1->rental_id);
    expect($rental2->rental_status)->toBe('pending');
    expect($rental2->hasSecurityDepositPaid())->toBeFalse();

    // Old rental1 remains terminated with its original payment intact
    expect($rental1->fresh()->rental_status)->toBe('terminated');
    expect($payment1->fresh()->rental_id)->toBe($rental1->rental_id);

    // 4. RCC records deposit on the new rental cycle (Cycle 2)
    $payment2 = $recordDepositAction->execute($rental2, $rcc, '2026-09-10', '2026-09-10', 'OR#002', 'cash');

    expect($payment2->payment_type)->toBe('security_deposit');
    expect($payment2->rental_id)->toBe($rental2->rental_id);
    expect($rental2->fresh()->rental_status)->toBe('active');

    // Attempting a second deposit on the same active rental2 is blocked
    expect(fn () => $recordDepositAction->execute($rental2->fresh(), $rcc, '2026-09-10', '2026-09-10', 'OR#003', 'cash'))
        ->toThrow(Exception::class);
});

test('vendor with prior active contract terminated for cause (non_payment or violation) remains strictly blacklisted', function () {
    $user = User::factory()->create(['role' => 'vendor']);
    $vendor = Vendor::factory()->create(['user_id' => $user->user_id, 'approval_status' => 'approved']);

    // Active lease terminated for non_payment
    StallRental::create([
        'vendor_id' => $vendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'intended_start_date' => '2026-01-01',
        'occupancy_start_date' => '2026-01-01',
        'start_date' => '2026-01-01',
        'end_date' => '2026-02-01',
        'rental_status' => 'terminated',
        'termination_reason' => 'non_payment',
        'terminated_at' => now(),
        'monthly_rent' => 1500.00,
        'total_amount' => 1500.00,
    ]);

    $response = $this->actingAs($user)->postJson(route('vendor.rental-application.store'), [
        'name' => 'Vendor Blacklisted',
        'address' => 'Sample Address',
        'birthdate' => '1990-01-01',
        'sex' => 'male',
        'residence' => 'Town 1',
        'civilStatus' => 'Single',
        'occupation' => 'Trader',
        'annualGrossIncome' => 150000,
        'contact_number' => '09171111111',
        'selectedStall' => (string) $this->stall->stall_id,
    ]);

    $response->assertStatus(422)
        ->assertJsonValidationErrors(['selectedStall'])
        ->assertJsonPath('errors.selectedStall.0', 'You are ineligible to apply for new stall rentals due to a previous contract termination for non-payment or violation.');
});

test('stall mapping resolves only approved application as holder, not pending applicant', function () {
    $supervisor = User::factory()->create(['role' => 'market_supervisor']);
    $user1 = User::factory()->create(['role' => 'vendor']);
    $vendor1 = Vendor::factory()->create(['user_id' => $user1->user_id, 'first_name' => 'Approved', 'last_name' => 'Holder']);

    $user2 = User::factory()->create(['role' => 'vendor']);
    $vendor2 = Vendor::factory()->create(['user_id' => $user2->user_id, 'first_name' => 'Pending', 'last_name' => 'Applicant']);

    // Application 1: Approved and reserving the stall
    $app1 = RentalApplication::create([
        'vendor_id' => $vendor1->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'application_status' => 'pending',
        'submitted_at' => now()->subDays(2),
    ]);

    app(ApproveRentalApplicationAndCreateTenancy::class)->execute(
        $app1,
        $supervisor,
        now()->addDays(5)->toDateString()
    );

    // Application 2: Submitted later, still pending
    $app2 = RentalApplication::create([
        'vendor_id' => $vendor2->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'application_status' => 'pending',
        'submitted_at' => now(),
    ]);

    $this->stall->update(['svg_cell_id' => 'cell-gym-test']);

    $mappingData = app(StallService::class)->getStallsForMapping();
    $mappedStall = $mappingData->firstWhere('id', $this->stall->stall_id);

    expect($mappedStall)->not->toBeNull()
        ->and($mappedStall['status'])->toBe('reserved')
        ->and($mappedStall['vendor'])->not->toBeNull()
        ->and($mappedStall['vendor']['name'])->toBe('Approved Holder')
        ->and($mappedStall['application_id'])->toBe($app1->application_id);
});

test('supervisor rental applications view flags conflicting pending application as stall_blocked', function () {
    $supervisor = User::factory()->create(['role' => 'market_supervisor']);
    $user1 = User::factory()->create(['role' => 'vendor']);
    $vendor1 = Vendor::factory()->create(['user_id' => $user1->user_id]);

    $user2 = User::factory()->create(['role' => 'vendor']);
    $vendor2 = Vendor::factory()->create(['user_id' => $user2->user_id]);

    $app1 = RentalApplication::create([
        'vendor_id' => $vendor1->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'application_status' => 'pending',
        'submitted_at' => now()->subDay(),
    ]);

    app(ApproveRentalApplicationAndCreateTenancy::class)->execute(
        $app1,
        $supervisor,
        now()->addDays(3)->toDateString()
    );

    $app2 = RentalApplication::create([
        'vendor_id' => $vendor2->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'application_status' => 'pending',
        'submitted_at' => now(),
    ]);

    $response = $this->actingAs($supervisor)->get(route('market-supervisor.rental-applications.index'));

    $response->assertStatus(200);
    $initialApps = $response->viewData('page')['props']['initialApplications']['data'] ?? [];
    $secondApp = collect($initialApps)->firstWhere('application_id', $app2->application_id);

    expect($secondApp)->not->toBeNull()
        ->and($secondApp['stall_blocked'])->toBeTrue()
        ->and($secondApp['stall_blocked_reason'])->toContain('reserved');
});

test('cleanup orphaned stalls command resets reserved stall with no active holder to available', function () {
    $this->stall->update(['status' => 'reserved']);

    $this->artisan('stalls:cleanup-orphaned')->assertExitCode(0);

    expect($this->stall->fresh()->status)->toBe('available');
});
