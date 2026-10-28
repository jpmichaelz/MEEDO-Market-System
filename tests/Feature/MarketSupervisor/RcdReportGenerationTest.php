<?php

use App\Enums\RentalPaymentStatus;
use App\Enums\UserRole;
use App\Models\Establishment;
use App\Models\RentalBill;
use App\Models\RentalPayment;
use App\Models\Section;
use App\Models\Staff;
use App\Models\Stall;
use App\Models\StallRental;
use App\Models\User;
use App\Models\Vendor;
use App\Services\Analytics\MarketAnalyticsService;
use App\Services\Reports\ReportGenerationService;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->supervisor = User::factory()->create([
        'role' => 'market_supervisor',
    ]);

    $this->collectorUser = User::factory()->create([
        'role' => UserRole::REVENUE_CLERK_COLLECTOR,
    ]);

    $this->collectorStaff = Staff::create([
        'user_id' => $this->collectorUser->user_id,
        'first_name' => 'Eniego',
        'last_name' => 'Cagampang Jr.',
        'position' => 'RCC - III',
        'employment_status' => 'active',
    ]);

    $this->establishment = Establishment::create([
        'name' => 'public_market',
    ]);

    $this->section = Section::create([
        'section_name' => 'Dry Goods Section',
        'establishment_id' => $this->establishment->id,
    ]);

    $this->stall = Stall::create([
        'stall_number' => 'STALL-DG-01',
        'section_id' => $this->section->section_id,
        'establishment_id' => $this->establishment->id,
        'status' => 'occupied',
        'rental_rate' => 5000.00,
    ]);

    $this->vendorUser = User::factory()->create([
        'role' => UserRole::VENDOR,
    ]);

    $this->vendor = Vendor::factory()->create([
        'user_id' => $this->vendorUser->user_id,
        'first_name' => 'Juan',
        'last_name' => 'Dela Cruz',
        'approval_status' => 'approved',
        'account_status' => 'active',
    ]);

    $this->rental = StallRental::create([
        'vendor_id' => $this->vendor->vendor_id,
        'stall_id' => $this->stall->stall_id,
        'monthly_rent' => 5000.00,
        'total_amount' => 5000.00,
        'current_balance' => 0.00,
        'rental_status' => 'active',
        'payment_status' => 'paid',
        'start_date' => now()->startOfMonth()->toDateString(),
        'end_date' => now()->addYear()->toDateString(),
    ]);
});

test('it accurately generates the RCD report payload for rental payments', function () {
    $reportDate = Carbon::parse('2026-07-21');

    // Create a series of sequential rental payments mimicking Accountable Form 51
    RentalPayment::create([
        'rental_id' => $this->rental->rental_id,
        'amount' => 50000.00,
        'payment_date' => $reportDate->toDateString(),
        'payment_method' => 'cash',
        'or_number' => '5018701',
        'recorded_by' => $this->collectorUser->user_id,
        'status' => RentalPaymentStatus::COMPLETED,
    ]);

    RentalPayment::create([
        'rental_id' => $this->rental->rental_id,
        'amount' => 57500.00,
        'payment_date' => $reportDate->toDateString(),
        'payment_method' => 'cash',
        'or_number' => '5018713',
        'recorded_by' => $this->collectorUser->user_id,
        'status' => RentalPaymentStatus::COMPLETED,
    ]);

    $service = app(ReportGenerationService::class);
    $rcd = $service->generateRcdReport(
        $reportDate,
        (string) $this->collectorStaff->staff_id,
        'GENERAL FUND',
        '032'
    );

    expect($rcd['report_type'])->toBe('rcd')
        ->and($rcd['fund'])->toBe('GENERAL FUND')
        ->and($rcd['report_no'])->toBe('032')
        ->and($rcd['accountable_officer']['name'])->toBe('ENIEGO CAGAMPANG JR.')
        ->and($rcd['accountable_officer']['position'])->toBe('RCC - III')
        ->and($rcd['collections_section']['af51']['type'])->toBe('A.F. # 51')
        ->and($rcd['collections_section']['af51']['serial_from'])->toBe('5018701')
        ->and($rcd['collections_section']['af51']['serial_to'])->toBe('713')
        ->and($rcd['collections_section']['total_amount'])->toBe(107500.00)
        ->and($rcd['accountability_forms']['af51']['receipts']['qty'])->toBe(50)
        ->and($rcd['accountability_forms']['af51']['issued']['qty'])->toBe(2)
        ->and($rcd['accountability_forms']['af51']['ending']['qty'])->toBe(48)
        ->and($rcd['summary_collections']['total'])->toBe(107500.00)
        ->and($rcd['summary_collections']['remittance'])->toBe(107500.00)
        ->and($rcd['amount_in_words'])->toContain('ONE HUNDRED SEVEN THOUSAND FIVE HUNDRED PESOS ONLY');
});

test('supervisor can view the RCD report in payment reports index', function () {
    $response = $this->actingAs($this->supervisor)
        ->get(route('market-supervisor.payment-reports.index', [
            'report_type' => 'rcd',
            'date' => '2026-07-21',
            'fund' => 'GENERAL FUND',
            'report_no' => '032',
        ]));

    $response->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Market-Supervisor/Payment-reports/Index')
            ->where('generatedReport.report_type', 'rcd')
            ->where('filters.report_type', 'rcd')
            ->where('filters.fund', 'GENERAL FUND')
            ->where('filters.report_no', '032')
        );
});

test('supervisor can render standalone RCD print blade template', function () {
    $response = $this->actingAs($this->supervisor)
        ->get(route('market-supervisor.payment-reports.print-rcd', [
            'date' => '2026-07-21',
            'fund' => 'GENERAL FUND',
            'report_no' => '032',
        ]));

    $response->assertOk()
        ->assertViewIs('pdf.rcd_template')
        ->assertSee('REPORT OF COLLECTIONS AND DEPOSITS');
});

test('head role can render standalone RCD print blade template without 403', function () {
    $headUser = User::factory()->create([
        'role' => UserRole::HEAD,
    ]);

    $response = $this->actingAs($headUser)
        ->get(route('head.reports.print-rcd', [
            'date' => '2026-07-21',
            'fund' => 'GENERAL FUND',
            'report_no' => '032',
        ]));

    $response->assertOk()
        ->assertViewIs('pdf.rcd_template')
        ->assertSee('REPORT OF COLLECTIONS AND DEPOSITS');
});

test('supervisor can filter analytics metrics by period, establishment, and section', function () {
    RentalPayment::create([
        'rental_id' => $this->rental->rental_id,
        'amount' => 5000.00,
        'payment_date' => now()->toDateString(),
        'payment_method' => 'cash',
        'or_number' => '5018900',
        'recorded_by' => $this->collectorUser->user_id,
        'status' => RentalPaymentStatus::COMPLETED,
    ]);

    $response = $this->actingAs($this->supervisor)
        ->get(route('market-supervisor.payment-reports.index', [
            'period' => 'daily',
            'establishment' => 'public_market',
            'section' => 'Dry Goods Section',
        ]));

    $response->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('Market-Supervisor/Payment-reports/Index')
            ->missing('paymentHistory')
            ->where('filters.period', 'daily')
            ->where('filters.establishment', 'public_market')
            ->where('filters.section', 'Dry Goods Section')
            ->where('analytics.financialMetrics.total_collected', 5000)
            ->has('analytics.revenueBySection', 1)
            ->where('analytics.revenueBySection.0.section_name', 'Dry Goods Section')
            ->where('analytics.revenueBySection.0.revenue', 5000)
            ->where('analytics.revenueLeakage.monthly_potential', 5000)
            ->where('analytics.revenueLeakage.contracted_monthly', 5000)
            ->where('analytics.revenueLeakage.vacancy_loss', 0)
            ->has('analytics.collectorPerformance', 1)
            ->where('analytics.collectorPerformance.0.collector_name', 'Eniego Cagampang Jr.')
            ->where('analytics.collectorPerformance.0.total_collected', 5000)
            ->has('analytics.operationalMetrics.maintenance')
            ->has('analytics.operationalMetrics.tenancy')
        );
});

test('delinquent accounts watchlist includes aging bucket and respects establishment filter', function () {
    RentalBill::create([
        'rental_id' => $this->rental->rental_id,
        'bill_number' => 'BILL-2026-0801',
        'billing_month' => now()->subMonths(2)->startOfMonth()->toDateString(),
        'due_date' => now()->subDays(45)->toDateString(),
        'amount_due' => 5000.00,
        'amount_paid' => 1000.00,
        'status' => 'overdue',
    ]);

    $service = app(MarketAnalyticsService::class);
    $service->clearCache();

    $matching = $service->getDelinquentAccounts(10, 'public_market', 'Dry Goods Section');
    $nonMatching = $service->getDelinquentAccounts(10, 'non_existent_market');

    expect($matching)->toHaveCount(1)
        ->and($matching[0]['aging_bucket'])->toBe('days_31_60')
        ->and($matching[0]['total_overdue_amount'])->toBe(4000.0)
        ->and($nonMatching)->toBeEmpty();
});
