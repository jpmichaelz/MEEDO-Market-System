<?php

namespace Tests\Feature;

use App\Models\Establishment;
use App\Models\RentalApplication;
use App\Models\Section;
use App\Models\Stall;
use App\Models\StallRental;
use App\Models\User;
use App\Models\Vendor;
use App\Services\NavigationBadgeService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class NavigationBadgeServiceTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_returns_correct_pending_badge_counts_for_market_supervisor(): void
    {
        $supervisor = User::create([
            'username' => 'supervisor_test',
            'role' => 'market_supervisor',
            'password' => bcrypt('password'),
        ]);

        $vendorUser = User::create([
            'username' => 'vendor_user_test',
            'role' => 'vendor',
            'password' => bcrypt('password'),
        ]);

        $vendor = Vendor::create([
            'user_id' => $vendorUser->user_id,
            'first_name' => 'John',
            'last_name' => 'Doe',
            'contact_number' => '09123456789',
            'email' => 'vendor@test.com',
            'address' => 'Test Address',
            'approval_status' => 'pending',
            'account_status' => 'active',
        ]);

        Establishment::create([
            'name' => 'public_market',
        ]);

        $section = Section::create([
            'section_name' => 'Fish Section',
        ]);

        $stall = Stall::create([
            'section_id' => $section->section_id,
            'stall_number' => 'ST-001',
            'rental_rate' => 100.00,
            'status' => 'available',
        ]);

        RentalApplication::create([
            'vendor_id' => $vendor->vendor_id,
            'stall_id' => $stall->stall_id,
            'application_status' => 'pending',
            'submitted_at' => now(),
        ]);

        StallRental::create([
            'vendor_id' => $vendor->vendor_id,
            'stall_id' => $stall->stall_id,
            'occupancy_start_date' => now(),
            'start_date' => now(),
            'end_date' => now()->addYear(),
            'total_amount' => 1200.00,
            'rental_status' => 'active',
            'termination_request_status' => 'pending',
        ]);

        /** @var NavigationBadgeService $service */
        $service = app(NavigationBadgeService::class);
        $counts = $service->getBadgeCounts($supervisor);

        $this->assertArrayHasKey('rentalApplications', $counts);
        $this->assertArrayHasKey('manageVendors', $counts);
        $this->assertArrayHasKey('contractTerminations', $counts);
        $this->assertArrayHasKey('stallMapping', $counts);
        $this->assertArrayNotHasKey('paymentTransactions', $counts);

        $this->assertEquals(1, $counts['rentalApplications']);
        $this->assertEquals(1, $counts['manageVendors']);
        $this->assertEquals(1, $counts['contractTerminations']);
    }
}
