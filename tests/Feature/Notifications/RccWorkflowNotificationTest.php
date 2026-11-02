<?php

namespace Tests\Feature\Notifications;

use App\Actions\RecordSecurityDeposit;
use App\Models\Establishment;
use App\Models\RentalApplication;
use App\Models\Section;
use App\Models\Stall;
use App\Models\StallRental;
use App\Models\User;
use App\Models\Vendor;
use App\Notifications\VendorSecurityDepositPaidNotification;
use App\Services\NavigationBadgeService;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RccWorkflowNotificationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutMiddleware(ValidateCsrfToken::class);
    }

    public function test_supervisor_approving_application_sends_notification_to_rcc(): void
    {
        $supervisor = User::factory()->create([
            'role' => 'market_supervisor',
        ]);

        $rccUser = User::factory()->create([
            'role' => 'revenue_clerk_collector',
        ]);

        $vendorUser = User::factory()->create([
            'role' => 'vendor',
        ]);

        $vendor = Vendor::factory()->create([
            'user_id' => $vendorUser->user_id,
            'first_name' => 'Maria',
            'last_name' => 'Santos',
            'approval_status' => 'approved',
            'account_status' => 'active',
        ]);

        $establishment = Establishment::factory()->create(['name' => 'public_market']);
        $section = Section::factory()->create(['section_name' => 'Dry Goods']);
        $stall = Stall::factory()->create([
            'section_id' => $section->section_id,
            'establishment_id' => $establishment->id,
            'stall_number' => 'DG-12',
            'rental_rate' => 500.00,
            'status' => 'available',
        ]);

        $application = RentalApplication::create([
            'vendor_id' => $vendor->vendor_id,
            'stall_id' => $stall->stall_id,
            'application_status' => 'pending',
            'submitted_at' => now(),
        ]);

        $response = $this->actingAs($supervisor)
            ->patch(route('market-supervisor.rental-applications.approve', $application->application_id), [
                'application_status' => 'approved',
                'occupancy_start_date' => now()->toDateString(),
                'notes' => 'Approved by supervisor',
            ]);

        $response->assertRedirect();

        // Verify RCC user received TenancyCreatedRccNotification
        $rccNotifications = $rccUser->notifications()->get();
        $this->assertCount(1, $rccNotifications);
        $this->assertEquals('App\Notifications\TenancyCreatedRccNotification', $rccNotifications->first()->type);
        $this->assertStringContainsString('DG-12', $rccNotifications->first()->data['message']);
        $this->assertStringContainsString('Maria Santos', $rccNotifications->first()->data['message']);
    }

    public function test_rcc_recording_security_deposit_sends_notification_to_supervisor_and_vendor(): void
    {
        $supervisor = User::factory()->create([
            'role' => 'market_supervisor',
        ]);

        $rccUser = User::factory()->create([
            'role' => 'revenue_clerk_collector',
        ]);

        $vendorUser = User::factory()->create([
            'role' => 'vendor',
        ]);

        $vendor = Vendor::factory()->create([
            'user_id' => $vendorUser->user_id,
            'first_name' => 'Juan',
            'last_name' => 'Dela Cruz',
            'approval_status' => 'approved',
            'account_status' => 'active',
        ]);

        $establishment = Establishment::factory()->create(['name' => 'public_market']);
        $section = Section::factory()->create(['section_name' => 'Meat Section']);
        $stall = Stall::factory()->create([
            'section_id' => $section->section_id,
            'establishment_id' => $establishment->id,
            'stall_number' => 'MT-05',
            'rental_rate' => 750.00,
            'status' => 'reserved',
        ]);

        $stallRental = StallRental::create([
            'vendor_id' => $vendor->vendor_id,
            'stall_id' => $stall->stall_id,
            'intended_start_date' => now()->toDateString(),
            'start_date' => now()->toDateString(),
            'end_date' => now()->addMonth()->toDateString(),
            'monthly_rent' => 750.00,
            'total_amount' => 750.00,
            'current_balance' => 750.00,
            'rental_status' => 'pending',
            'security_deposit_due_at' => now()->addDays(5),
        ]);

        // RCC records security deposit
        $action = app(RecordSecurityDeposit::class);
        $action->execute(
            $stallRental,
            $rccUser,
            now()->toDateString(),
            now()->toDateString(),
            'Security deposit paid in cash'
        );

        // Supervisor should receive notification
        $supervisorNotifications = $supervisor->notifications()->get();
        $this->assertCount(1, $supervisorNotifications);
        $this->assertEquals('App\Notifications\SecurityDepositReceivedNotification', $supervisorNotifications->first()->type);
        $this->assertStringContainsString('MT-05', $supervisorNotifications->first()->data['message']);

        // Vendor should also receive notification
        $vendorNotifications = $vendorUser->notifications()->get();
        $this->assertCount(1, $vendorNotifications);
        $this->assertEquals(VendorSecurityDepositPaidNotification::class, $vendorNotifications->first()->type);
    }

    public function test_rcc_navigation_badge_counts_unpaid_overdue_and_partial_bills(): void
    {
        $rccUser = User::factory()->create([
            'role' => 'revenue_clerk_collector',
        ]);

        $vendorUser = User::factory()->create([
            'role' => 'vendor',
        ]);

        $vendor = Vendor::factory()->create([
            'user_id' => $vendorUser->user_id,
            'first_name' => 'Pedro',
            'last_name' => 'Penduko',
            'approval_status' => 'approved',
            'account_status' => 'active',
        ]);

        $establishment = Establishment::factory()->create();
        $section = Section::factory()->create(['section_name' => 'Fruit Section']);
        $stall1 = Stall::factory()->create(['section_id' => $section->section_id, 'establishment_id' => $establishment->id, 'stall_number' => 'FR-01', 'status' => 'occupied']);
        $stall2 = Stall::factory()->create(['section_id' => $section->section_id, 'establishment_id' => $establishment->id, 'stall_number' => 'FR-02', 'status' => 'occupied']);
        $stall3 = Stall::factory()->create(['section_id' => $section->section_id, 'establishment_id' => $establishment->id, 'stall_number' => 'FR-03', 'status' => 'occupied']);
        $stall4 = Stall::factory()->create(['section_id' => $section->section_id, 'establishment_id' => $establishment->id, 'stall_number' => 'FR-04', 'status' => 'occupied']);

        // 1. Pending Deposit Rental
        StallRental::create([
            'vendor_id' => $vendor->vendor_id,
            'stall_id' => $stall1->stall_id,
            'occupancy_start_date' => now(),
            'start_date' => now(),
            'end_date' => now()->addYear(),
            'monthly_rent' => 300.00,
            'total_amount' => 300.00,
            'current_balance' => 300.00,
            'rental_status' => 'pending',
        ]);

        // 2. Active Rental with Overdue balance
        StallRental::create([
            'vendor_id' => $vendor->vendor_id,
            'stall_id' => $stall2->stall_id,
            'occupancy_start_date' => now(),
            'start_date' => now(),
            'end_date' => now()->addYear(),
            'monthly_rent' => 300.00,
            'total_amount' => 300.00,
            'current_balance' => 300.00,
            'payment_status' => 'overdue',
            'rental_status' => 'active',
        ]);

        // 3. Active Rental with Partial balance
        StallRental::create([
            'vendor_id' => $vendor->vendor_id,
            'stall_id' => $stall3->stall_id,
            'occupancy_start_date' => now(),
            'start_date' => now(),
            'end_date' => now()->addYear(),
            'monthly_rent' => 300.00,
            'total_amount' => 300.00,
            'current_balance' => 150.00,
            'payment_status' => 'partial',
            'rental_status' => 'active',
        ]);

        // 4. Fully Paid Rental (should NOT count)
        StallRental::create([
            'vendor_id' => $vendor->vendor_id,
            'stall_id' => $stall4->stall_id,
            'occupancy_start_date' => now(),
            'start_date' => now(),
            'end_date' => now()->addYear(),
            'monthly_rent' => 300.00,
            'total_amount' => 300.00,
            'current_balance' => 0.00,
            'payment_status' => 'paid',
            'rental_status' => 'active',
        ]);

        /** @var NavigationBadgeService $service */
        $service = app(NavigationBadgeService::class);
        $counts = $service->getBadgeCounts($rccUser);

        $this->assertArrayNotHasKey('paymentTransactions', $counts);
        $this->assertArrayHasKey('pendingDeposits', $counts);
        $this->assertEquals(1, $counts['pendingDeposits']);
        $this->assertEquals('warning', $counts['pendingDepositsVariant']);
        $this->assertArrayHasKey('overduePayments', $counts);
        $this->assertEquals(1, $counts['overduePayments']);
        $this->assertArrayHasKey('recordPayments', $counts);
        $this->assertEquals(2, $counts['recordPayments']);
        $this->assertEquals('urgent', $counts['recordPaymentsVariant']);
    }

    public function test_rcc_navigation_badge_shows_amber_warning_when_only_security_deposits_pending(): void
    {
        $rccUser = User::factory()->create([
            'role' => 'revenue_clerk_collector',
        ]);

        $vendorUser = User::factory()->create([
            'role' => 'vendor',
        ]);

        $vendor = Vendor::factory()->create([
            'user_id' => $vendorUser->user_id,
            'first_name' => 'Ana',
            'last_name' => 'Reyes',
            'approval_status' => 'approved',
            'account_status' => 'active',
        ]);

        $establishment = Establishment::factory()->create();
        $section = Section::factory()->create();
        $stall = Stall::factory()->create(['section_id' => $section->section_id, 'establishment_id' => $establishment->id]);

        // Only Pending Deposit Rental, no overdue
        StallRental::create([
            'vendor_id' => $vendor->vendor_id,
            'stall_id' => $stall->stall_id,
            'occupancy_start_date' => now(),
            'start_date' => now(),
            'end_date' => now()->addYear(),
            'monthly_rent' => 400.00,
            'total_amount' => 400.00,
            'current_balance' => 400.00,
            'rental_status' => 'pending',
        ]);

        /** @var NavigationBadgeService $service */
        $service = app(NavigationBadgeService::class);
        $counts = $service->getBadgeCounts($rccUser);

        $this->assertArrayNotHasKey('paymentTransactions', $counts);
        $this->assertArrayHasKey('pendingDeposits', $counts);
        $this->assertEquals(1, $counts['pendingDeposits']);
        $this->assertEquals('warning', $counts['pendingDepositsVariant']);
        $this->assertArrayHasKey('overduePayments', $counts);
        $this->assertEquals(0, $counts['overduePayments']);
        $this->assertArrayHasKey('recordPayments', $counts);
        $this->assertEquals(1, $counts['recordPayments']);
        $this->assertEquals('warning', $counts['recordPaymentsVariant']);
    }
}
