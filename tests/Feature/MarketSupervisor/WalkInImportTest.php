<?php

namespace Tests\Feature\MarketSupervisor;

use App\Models\LetterOfIntent;
use App\Models\PaymentAllocation;
use App\Models\RentalBill;
use App\Models\RentalPayment;
use App\Models\Stall;
use App\Models\StallRental;
use App\Models\User;
use App\Models\Vendor;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class WalkInImportTest extends TestCase
{
    use RefreshDatabase;

    public function test_walk_in_import_creates_pending_vendor_with_simple_username_and_default_password()
    {
        $this->withoutMiddleware(ValidateCsrfToken::class);

        $supervisor = User::factory()->create([
            'role' => 'market_supervisor',
        ]);

        $stall = Stall::factory()->create([
            'stall_number' => 'TEST-01',
            'status' => 'available',
        ]);

        // Mock session preview data as set by import step
        session([
            'walkin_import_preview' => [
                [
                    'email' => 'juan.delacruz@example.com',
                    'first_name' => 'Juan',
                    'last_name' => 'Dela Cruz',
                    'contact_number' => '09123456789',
                    'address' => '123 Market St',
                    'stall_id' => $stall->stall_id,
                ],
            ],
        ]);

        $response = $this->actingAs($supervisor)->post(route('market-supervisor.walk-in.confirm'));

        $response->assertRedirect();

        // Verify user account created with juandelacruz username & password12345
        $user = User::where('username', 'juandelacruz')->first();
        $this->assertNotNull($user);
        $this->assertTrue(Hash::check('password12345', $user->password));
        $this->assertTrue($user->must_change_password);

        // Verify vendor created with pending approval status and walk_in_digital record_source
        $vendor = $user->vendor;
        $this->assertNotNull($vendor);
        $this->assertEquals('pending', $vendor->approval_status);
        $this->assertEquals('walk_in_digital', $vendor->record_source);
        $this->assertNotNull($vendor->loi_required_by);

        // Verify stall is reserved (not occupied yet)
        $this->assertEquals('reserved', $stall->fresh()->status);

        // Verify consolidated activity log recorded
        $this->assertDatabaseHas('activity_logs', [
            'action' => 'bulk_import',
            'user_id' => $supervisor->user_id,
        ]);
    }

    public function test_walk_in_import_skips_stall_if_it_becomes_unavailable_before_confirmation()
    {
        $this->withoutMiddleware(ValidateCsrfToken::class);

        $supervisor = User::factory()->create([
            'role' => 'market_supervisor',
        ]);

        $occupiedStall = Stall::factory()->create([
            'stall_number' => 'OCC-99',
            'status' => 'occupied',
        ]);

        session([
            'walkin_import_preview' => [
                [
                    'email' => 'late.vendor@example.com',
                    'first_name' => 'Late',
                    'last_name' => 'Comer',
                    'contact_number' => '09123456789',
                    'address' => '456 Market St',
                    'stall_id' => $occupiedStall->stall_id,
                ],
            ],
        ]);

        $response = $this->actingAs($supervisor)->post(route('market-supervisor.walk-in.confirm'));

        $response->assertRedirect();

        // Vendor is created
        $vendor = Vendor::where('email', 'late.vendor@example.com')->first();
        $this->assertNotNull($vendor);

        // Occupied stall is NOT overwritten or reserved
        $this->assertEquals('occupied', $occupiedStall->fresh()->status);

        // No StallRental was created for this vendor
        $this->assertDatabaseMissing('stall_rentals', [
            'vendor_id' => $vendor->vendor_id,
        ]);
    }

    public function test_walk_in_import_calculates_total_amount_based_on_lease_duration()
    {
        $this->withoutMiddleware(ValidateCsrfToken::class);

        $supervisor = User::factory()->create([
            'role' => 'market_supervisor',
        ]);

        $stall = Stall::factory()->create([
            'stall_number' => 'RATE-01',
            'status' => 'available',
            'rental_rate' => 1500.00,
        ]);

        session([
            'walkin_import_preview' => [
                [
                    'email' => 'duration.vendor@example.com',
                    'first_name' => 'Duration',
                    'last_name' => 'Tester',
                    'contact_number' => '09123456789',
                    'address' => '789 Market St',
                    'stall_id' => $stall->stall_id,
                    'rental_start_date' => '2026-01-01',
                    'rental_end_date' => '2027-01-01', // 12 months
                ],
            ],
        ]);

        $response = $this->actingAs($supervisor)->post(route('market-supervisor.walk-in.confirm'));

        $response->assertRedirect();

        $vendor = Vendor::where('email', 'duration.vendor@example.com')->first();
        $this->assertNotNull($vendor);

        $rental = StallRental::where('vendor_id', $vendor->vendor_id)->first();
        $this->assertNotNull($rental);
        $this->assertEquals(1500.00, (float) $rental->monthly_rent);
        // 12 months * 1500 = 18000
        $this->assertEquals(18000.00, (float) $rental->total_amount);
    }

    public function test_walk_in_import_supports_vendors_without_email_and_generates_fallback_email()
    {
        $this->withoutMiddleware(ValidateCsrfToken::class);

        $supervisor = User::factory()->create([
            'role' => 'market_supervisor',
        ]);

        session([
            'walkin_import_preview' => [
                [
                    'email' => '', // Vendor has no email
                    'first_name' => 'Tatay',
                    'last_name' => 'Digong',
                    'contact_number' => '09171234567',
                    'address' => 'Poblacion Market',
                    'stall_id' => null,
                ],
            ],
        ]);

        $response = $this->actingAs($supervisor)->post(route('market-supervisor.walk-in.confirm'));

        $response->assertRedirect();

        $user = User::where('username', 'tataydigong')->first();
        $this->assertNotNull($user);

        $vendor = $user->vendor;
        $this->assertNotNull($vendor);
        $this->assertEquals('vendor_tataydigong@balingasag-market.local', $vendor->email);

        // Assert credentials were stored in session for distribution
        $creds = session('last_imported_credentials');
        $this->assertNotEmpty($creds);
        $this->assertEquals('Tatay Digong', $creds[0]['full_name']);
        $this->assertEquals('tataydigong', $creds[0]['username']);
    }

    public function test_walk_in_import_with_paper_loi_verified_sets_approved_status_and_creates_loi_record()
    {
        $this->withoutMiddleware(ValidateCsrfToken::class);

        $supervisor = User::factory()->create([
            'role' => 'market_supervisor',
        ]);

        $stall = Stall::factory()->create([
            'stall_number' => 'APP-01',
            'status' => 'available',
        ]);

        session([
            'walkin_import_preview' => [
                [
                    'email' => 'approved.direct@example.com',
                    'first_name' => 'Approved',
                    'last_name' => 'Vendor',
                    'contact_number' => '09171234567',
                    'address' => 'Market Square',
                    'stall_id' => $stall->stall_id,
                    'paper_loi_verified' => true,
                ],
            ],
        ]);

        $response = $this->actingAs($supervisor)->post(route('market-supervisor.walk-in.confirm'));

        $response->assertRedirect();

        $vendor = Vendor::where('email', 'approved.direct@example.com')->first();
        $this->assertNotNull($vendor);
        $this->assertEquals('approved', $vendor->approval_status);
        $this->assertNull($vendor->loi_required_by);

        // Assert LetterOfIntent record created as approved
        $loi = LetterOfIntent::where('vendor_id', $vendor->vendor_id)->first();
        $this->assertNotNull($loi);
        $this->assertEquals('approved', $loi->approval_status);

        // Stall marked occupied because rental is active
        $this->assertEquals('occupied', $stall->fresh()->status);

        // Assert StallRental has occupancy_start_date set
        $rental = StallRental::where('vendor_id', $vendor->vendor_id)->first();
        $this->assertNotNull($rental);
        $this->assertEquals('active', $rental->rental_status);
        $this->assertNotNull($rental->occupancy_start_date);

        // Assert initial RentalBill created for this rental
        $bill = RentalBill::where('rental_id', $rental->rental_id)->first();
        $this->assertNotNull($bill);
        $this->assertEquals((float) $stall->rental_rate, (float) $bill->amount_due);
    }

    public function test_supervisor_can_export_credentials_csv_after_import()
    {
        $supervisor = User::factory()->create([
            'role' => 'market_supervisor',
        ]);

        session([
            'last_imported_credentials' => [
                [
                    'vendor_id' => 1,
                    'full_name' => 'Juan Dela Cruz',
                    'username' => 'juandelacruz',
                    'default_password' => 'password12345',
                    'stall' => 'Stall A-01',
                    'contact_number' => '09171234567',
                    'email' => 'juan@example.com',
                    'approval_status' => 'approved',
                    'created_at' => now()->toDateTimeString(),
                ],
            ],
        ]);

        $response = $this->actingAs($supervisor)->get(route('market-supervisor.walk-in.export-credentials'));

        $response->assertSuccessful();
        $this->assertTrue(
            str_contains((string) $response->headers->get('content-disposition'), 'walk_in_vendor_credentials_')
        );
    }

    public function test_walk_in_import_can_confirm_using_cached_token()
    {
        $this->withoutMiddleware(ValidateCsrfToken::class);

        $supervisor = User::factory()->create([
            'role' => 'market_supervisor',
        ]);

        $token = 'test-cache-token-123';
        Cache::put("walkin_import_{$token}", [
            [
                'email' => 'cached.vendor@example.com',
                'first_name' => 'Cached',
                'last_name' => 'User',
                'contact_number' => '09123456789',
                'address' => '789 Market St',
                'stall_id' => null,
            ],
        ], now()->addHour());

        $response = $this->actingAs($supervisor)->post(route('market-supervisor.walk-in.confirm'), [
            'import_token' => $token,
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('vendors', ['email' => 'cached.vendor@example.com']);
        $this->assertNull(Cache::get("walkin_import_{$token}"));
    }

    public function test_supervisor_can_download_failed_rows_csv_using_import_token()
    {
        $supervisor = User::factory()->create([
            'role' => 'market_supervisor',
        ]);

        $token = 'failed-rows-token-456';
        Cache::put("walkin_import_failed_{$token}", [
            [
                'row' => 2,
                'name' => 'Invalid Vendor',
                'email' => 'invalid-email',
                'stall' => 'Stall-99',
                'reason' => 'Invalid email format',
                'raw_row' => [
                    'first_name' => 'Invalid',
                    'last_name' => 'Vendor',
                    'email' => 'invalid-email',
                    'contact_number' => '09123456789',
                    'address' => 'Test Address',
                    'stall_number' => 'Stall-99',
                ],
            ],
        ], now()->addHour());

        $response = $this->actingAs($supervisor)->get(route('market-supervisor.walk-in.export-failed', ['token' => $token]));

        $response->assertSuccessful();
        $this->assertTrue(
            str_contains((string) $response->headers->get('content-disposition'), 'walk_in_failed_rows_')
        );
    }

    public function test_download_failed_rows_csv_returns_error_if_token_not_found()
    {
        $supervisor = User::factory()->create([
            'role' => 'market_supervisor',
        ]);

        $response = $this->actingAs($supervisor)->get(route('market-supervisor.walk-in.export-failed', ['token' => 'non-existent-token']));

        $response->assertRedirect();
        $response->assertSessionHas('error');
    }

    public function test_supervisor_can_rollback_recent_import_batch()
    {
        $this->withoutMiddleware(ValidateCsrfToken::class);

        $supervisor = User::factory()->create([
            'role' => 'market_supervisor',
        ]);

        $stall = Stall::factory()->create([
            'stall_number' => 'ROLL-01',
            'status' => 'available',
        ]);

        $batchTime = now()->subMinutes(10)->toDateTimeString();

        $user = User::factory()->create([
            'role' => 'vendor',
            'username' => 'rollbackvendor',
        ]);

        $vendor = Vendor::create([
            'user_id' => $user->user_id,
            'first_name' => 'Rollback',
            'last_name' => 'Target',
            'email' => 'rollback@example.com',
            'contact_number' => '09171234567',
            'address' => 'Sample Address',
            'supervisor_id' => $supervisor->user_id,
            'approval_status' => 'approved',
            'record_source' => 'walk_in_digital',
            'imported_at' => $batchTime,
            'imported_by' => $supervisor->user_id,
        ]);

        $rental = StallRental::create([
            'vendor_id' => $vendor->vendor_id,
            'stall_id' => $stall->stall_id,
            'start_date' => now(),
            'end_date' => now()->addYear(),
            'rental_status' => 'active',
            'monthly_rent' => 1000,
            'total_amount' => 12000,
        ]);

        $stall->update(['status' => 'occupied']);

        // Verify pre-conditions
        $this->assertDatabaseHas('vendors', ['vendor_id' => $vendor->vendor_id]);
        $this->assertEquals('occupied', $stall->fresh()->status);

        // Execute rollback
        $response = $this->actingAs($supervisor)->post(route('market-supervisor.walk-in.rollback'), [
            'imported_at' => $batchTime,
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        // Verify post-conditions
        $this->assertDatabaseMissing('vendors', ['vendor_id' => $vendor->vendor_id]);
        $this->assertDatabaseMissing('users', ['user_id' => $user->user_id]);
        $this->assertDatabaseMissing('stall_rentals', ['rental_id' => $rental->rental_id]);
        $this->assertEquals('available', $stall->fresh()->status);

        // Verify activity log
        $this->assertDatabaseHas('activity_logs', [
            'action' => 'bulk_import_rollback',
            'user_id' => $supervisor->user_id,
        ]);
    }

    public function test_rollback_is_blocked_if_payments_have_been_recorded()
    {
        $this->withoutMiddleware(ValidateCsrfToken::class);

        $supervisor = User::factory()->create([
            'role' => 'market_supervisor',
        ]);

        $stall = Stall::factory()->create([
            'stall_number' => 'PAY-01',
            'status' => 'available',
        ]);

        $batchTime = now()->subMinutes(5)->toDateTimeString();

        $user = User::factory()->create(['role' => 'vendor']);

        $vendor = Vendor::create([
            'user_id' => $user->user_id,
            'first_name' => 'Paid',
            'last_name' => 'Vendor',
            'email' => 'paid@example.com',
            'contact_number' => '09171234567',
            'address' => 'Sample Address',
            'supervisor_id' => $supervisor->user_id,
            'imported_at' => $batchTime,
            'imported_by' => $supervisor->user_id,
        ]);

        $rental = StallRental::create([
            'vendor_id' => $vendor->vendor_id,
            'stall_id' => $stall->stall_id,
            'start_date' => now(),
            'end_date' => now()->addYear(),
            'rental_status' => 'active',
            'monthly_rent' => 1000,
            'total_amount' => 12000,
        ]);

        // Record a payment on this rental
        RentalPayment::create([
            'rental_id' => $rental->rental_id,
            'payment_tracking_number' => 'TRK-TEST-999',
            'or_number' => 'OR-999',
            'amount' => 1000,
            'payment_date' => now(),
            'payment_method' => 'cash',
            'payment_type' => 'monthly_rental',
            'status' => 'completed',
            'recorded_by' => $supervisor->user_id,
        ]);

        // Attempt rollback
        $response = $this->actingAs($supervisor)->post(route('market-supervisor.walk-in.rollback'), [
            'imported_at' => $batchTime,
        ]);

        $response->assertRedirect();
        $response->assertSessionHas('error');

        // Vendor and rental MUST remain intact
        $this->assertDatabaseHas('vendors', ['vendor_id' => $vendor->vendor_id]);
        $this->assertDatabaseHas('stall_rentals', ['rental_id' => $rental->rental_id]);
    }

    public function test_walk_in_import_with_past_start_date_creates_overdue_bill_and_updates_status()
    {
        $this->withoutMiddleware(ValidateCsrfToken::class);

        $supervisor = User::factory()->create([
            'role' => 'market_supervisor',
        ]);

        $stall = Stall::factory()->create([
            'stall_number' => 'OVERDUE-01',
            'status' => 'available',
            'rental_rate' => 1500,
        ]);

        // Imported vendor who started tenancy 2 months ago and is past due
        $pastStartDate = now()->subMonths(2)->startOfMonth()->toDateString();
        $pastEndDate = now()->addMonths(10)->toDateString();

        session([
            'walkin_import_preview' => [
                [
                    'email' => 'overdue.vendor@example.com',
                    'first_name' => 'PastDue',
                    'last_name' => 'Vendor',
                    'contact_number' => '09171234567',
                    'address' => 'Overdue Alley',
                    'stall_id' => $stall->stall_id,
                    'rental_start_date' => $pastStartDate,
                    'rental_end_date' => $pastEndDate,
                    'paper_loi_verified' => true,
                ],
            ],
        ]);

        $response = $this->actingAs($supervisor)->post(route('market-supervisor.walk-in.confirm'));
        $response->assertRedirect();

        $vendor = Vendor::where('email', 'overdue.vendor@example.com')->first();
        $this->assertNotNull($vendor);

        $rental = StallRental::where('vendor_id', $vendor->vendor_id)->first();
        $this->assertNotNull($rental);
        $this->assertEquals('overdue', $rental->payment_status);

        $bill = RentalBill::where('rental_id', $rental->rental_id)->first();
        $this->assertNotNull($bill);
        $this->assertEquals('overdue', $bill->status);
        $this->assertEquals(1500, (float) $bill->amount_due);

        // Run the scheduled overdue checker command
        $this->artisan('billing:update-overdue-bills')
            ->assertSuccessful();

        $this->assertEquals('overdue', $bill->fresh()->status);
    }

    public function test_walk_in_import_with_security_deposit_paid_creates_payment_and_allocation()
    {
        $this->withoutMiddleware(ValidateCsrfToken::class);

        $supervisor = User::factory()->create(['role' => 'market_supervisor']);
        $stall = Stall::factory()->create([
            'status' => 'available',
            'rental_rate' => 2500,
        ]);

        session([
            'walkin_import_preview' => [
                [
                    'email' => 'deposit.paid@example.com',
                    'first_name' => 'Deposit',
                    'last_name' => 'PaidVendor',
                    'contact_number' => '09171234567',
                    'address' => 'Deposit Street',
                    'stall_id' => $stall->stall_id,
                    'rental_start_date' => now()->toDateString(),
                    'rental_end_date' => now()->addYear()->toDateString(),
                    'paper_loi_verified' => true,
                    'security_deposit_paid' => true,
                    'security_deposit_or_number' => 'OR-SD-001',
                ],
            ],
        ]);

        $response = $this->actingAs($supervisor)->post(route('market-supervisor.walk-in.confirm'));
        $response->assertRedirect();

        $vendor = Vendor::where('email', 'deposit.paid@example.com')->first();
        $this->assertNotNull($vendor);

        $rental = StallRental::where('vendor_id', $vendor->vendor_id)->first();
        $this->assertNotNull($rental);
        $this->assertEquals('active', $rental->rental_status);
        $this->assertNull($rental->security_deposit_due_at);
        $this->assertEquals('occupied', $stall->fresh()->status);

        // Assert payment record was created
        $payment = RentalPayment::where('rental_id', $rental->rental_id)
            ->where('payment_type', 'security_deposit')
            ->first();
        $this->assertNotNull($payment);
        $this->assertEquals(2500, (float) $payment->amount);
        $this->assertEquals('OR-SD-001', $payment->or_number);
        $this->assertEquals('completed', $payment->status->value ?? $payment->status);

        // Assert allocation record was created
        $allocation = PaymentAllocation::where('payment_id', $payment->payment_id)->first();
        $this->assertNotNull($allocation);
        $this->assertEquals('security_deposit', $allocation->charge_type);
        $this->assertEquals(2500, (float) $allocation->amount_applied);
    }

    public function test_walk_in_import_with_security_deposit_unpaid_leaves_rental_pending()
    {
        $this->withoutMiddleware(ValidateCsrfToken::class);

        $supervisor = User::factory()->create(['role' => 'market_supervisor']);
        $stall = Stall::factory()->create([
            'status' => 'available',
            'rental_rate' => 2500,
        ]);

        session([
            'walkin_import_preview' => [
                [
                    'email' => 'deposit.unpaid@example.com',
                    'first_name' => 'Deposit',
                    'last_name' => 'UnpaidVendor',
                    'contact_number' => '09171234567',
                    'address' => 'Deposit Street',
                    'stall_id' => $stall->stall_id,
                    'rental_start_date' => now()->toDateString(),
                    'rental_end_date' => now()->addYear()->toDateString(),
                    'paper_loi_verified' => true,
                    'security_deposit_paid' => false,
                ],
            ],
        ]);

        $response = $this->actingAs($supervisor)->post(route('market-supervisor.walk-in.confirm'));
        $response->assertRedirect();

        $vendor = Vendor::where('email', 'deposit.unpaid@example.com')->first();
        $this->assertNotNull($vendor);

        $rental = StallRental::where('vendor_id', $vendor->vendor_id)->first();
        $this->assertNotNull($rental);
        $this->assertEquals('pending', $rental->rental_status);
        $this->assertNotNull($rental->security_deposit_due_at);
        $this->assertEquals('reserved', $stall->fresh()->status);

        // No payment created
        $paymentCount = RentalPayment::where('rental_id', $rental->rental_id)->count();
        $this->assertEquals(0, $paymentCount);
    }
}
