<?php

namespace App\Http\Controllers\MarketSupervisor\PaymentController;

use App\Enums\RentalPaymentStatus;
use App\Http\Controllers\Controller;
use App\Models\Establishment;
use App\Models\RentalPayment;
use App\Models\Section;
use App\Models\Staff;
use App\Services\Analytics\MarketAnalyticsService;
use App\Services\Reports\ReportGenerationService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PaymentReportsController extends Controller
{
    public function __construct(
        protected MarketAnalyticsService $analyticsService,
        protected ReportGenerationService $reportService
    ) {}

    /**
     * Display the Reports and Analytics management console.
     */
    public function index(Request $request): Response
    {
        $year = (int) $request->input('year', now()->year);
        $month = (int) $request->input('month', now()->month);
        $period = $request->input('period', 'monthly'); // 'daily', 'weekly', 'monthly', 'yearly', 'all'
        $establishment = $request->input('establishment', 'all');
        $section = $request->input('section', 'all');
        $reportType = $request->input('report_type', 'monthly_revenue');

        // Resolve Date Range for Financial Metrics
        $startDate = null;
        $endDate = null;

        if ($period === 'daily') {
            $startDate = now()->startOfDay();
            $endDate = now()->endOfDay();
        } elseif ($period === 'weekly') {
            $startDate = now()->startOfWeek();
            $endDate = now()->endOfWeek();
        } elseif ($period === 'monthly') {
            $startDate = Carbon::createFromDate($year, $month, 1)->startOfMonth();
            $endDate = (clone $startDate)->endOfMonth();
        } elseif ($period === 'yearly') {
            $startDate = Carbon::createFromDate($year, 1, 1)->startOfYear();
            $endDate = Carbon::createFromDate($year, 12, 31)->endOfYear();
        }

        // 1. Core Analytics Metrics
        $financialMetrics = $this->analyticsService->getFinancialMetrics(
            $startDate,
            $endDate,
            $establishment !== 'all' ? $establishment : null,
            $section !== 'all' ? $section : null
        );

        $monthlyTrend = $this->analyticsService->getMonthlyRevenueTrend(
            $year,
            $establishment !== 'all' ? $establishment : null
        );

        $revenueBySection = $this->analyticsService->getRevenueBySection($startDate, $endDate);
        $revenueByEstablishment = $this->analyticsService->getRevenueByEstablishment($startDate, $endDate);

        $occupancyMetrics = $this->analyticsService->getOccupancyMetrics(
            $establishment !== 'all' ? $establishment : null
        );

        $delinquentAccounts = $this->analyticsService->getDelinquentAccounts(15);
        $recentCollections = $this->analyticsService->getRecentCollections(15);
        $agingOfReceivables = $this->analyticsService->getAgingOfReceivables(
            $establishment !== 'all' ? $establishment : null
        );

        // 2. Active Report Generation Data
        $generatedReport = match ($reportType) {
            'rcd' => $this->reportService->generateRcdReport(
                $request->filled('date') ? Carbon::parse($request->input('date')) : now(),
                $request->input('collector_id'),
                $request->input('fund', 'GENERAL FUND'),
                $request->input('report_no')
            ),
            'daily_collection' => $this->reportService->generateDailyCollectionReport(
                $request->filled('date') ? Carbon::parse($request->input('date')) : now(),
                $request->input('payment_method')
            ),
            'vendor_delinquency' => $this->reportService->generateVendorDelinquencyReport(
                $section !== 'all' ? $section : null
            ),
            'stall_inventory' => $this->reportService->generateStallInventoryReport(
                $establishment !== 'all' ? $establishment : null,
                $request->input('stall_status')
            ),
            default => $this->reportService->generateMonthlyRevenueReport(
                $month,
                $year,
                $establishment !== 'all' ? $establishment : null,
                $section !== 'all' ? $section : null
            ),
        };

        // Reference lists for UI filter dropdowns
        $establishments = Establishment::pluck('name');
        $sections = Section::select(['section_id', 'section_name'])->get();
        $collectors = Staff::whereHas('user', fn ($q) => $q->where('role', 'revenue_clerk_collector'))
            ->select(['staff_id', 'first_name', 'last_name'])
            ->get();

        $paymentHistory = RentalPayment::query()
            ->where('status', '!=', RentalPaymentStatus::VOIDED)
            ->whereNull('voided_at')
            ->select(['payment_id', 'amount', 'or_number', 'payment_date', 'created_at'])
            ->latest('payment_date')
            ->take(50)
            ->get()
            ->map(function ($payment) {
                return [
                    'id' => $payment->payment_id,
                    'amount' => (float) $payment->amount,
                    'ref' => $payment->or_number ?? 'PAY-'.$payment->payment_id,
                    'status' => 'Paid',
                    'date' => $payment->payment_date ? Carbon::parse($payment->payment_date)->format('M d, Y') : $payment->created_at->format('M d, Y'),
                ];
            });

        return Inertia::render('Market-Supervisor/Payment-reports/Index', [
            'paymentHistory' => $paymentHistory,
            'analytics' => [
                'financialMetrics' => $financialMetrics,
                'monthlyTrend' => $monthlyTrend,
                'revenueBySection' => $revenueBySection,
                'revenueByEstablishment' => $revenueByEstablishment,
                'occupancyMetrics' => $occupancyMetrics,
                'delinquentAccounts' => $delinquentAccounts,
                'recentCollections' => $recentCollections,
                'agingOfReceivables' => $agingOfReceivables,
            ],
            'generatedReport' => $generatedReport,
            'filters' => [
                'period' => $period,
                'year' => $year,
                'month' => $month,
                'date' => $request->input('date', now()->format('Y-m-d')),
                'establishment' => $establishment,
                'section' => $section,
                'report_type' => $reportType,
                'stall_status' => $request->input('stall_status', 'all'),
                'payment_method' => $request->input('payment_method', 'all'),
                'collector_id' => $request->input('collector_id', 'all'),
                'fund' => $request->input('fund', 'GENERAL FUND'),
                'report_no' => $request->input('report_no', ''),
            ],
            'referenceData' => [
                'establishments' => $establishments,
                'sections' => $sections,
                'collectors' => $collectors,
            ],
        ]);
    }

    /**
     * Render the official Report of Collections and Deposits (RCD) Blade view for printing.
     */
    public function printRcd(Request $request)
    {
        $date = $request->filled('date') ? Carbon::parse($request->input('date')) : now();
        $collectorId = $request->input('collector_id');
        $fund = $request->input('fund', 'GENERAL FUND');
        $reportNo = $request->input('report_no');

        $report = $this->reportService->generateRcdReport($date, $collectorId, $fund, $reportNo);

        return view('pdf.rcd_template', [
            'report' => $report,
        ]);
    }
}
