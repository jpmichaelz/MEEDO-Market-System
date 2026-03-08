<?php

namespace App\Http\Controllers\MarketSupervisor;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Vendor;
use App\Models\Stall;
use App\Models\Section;
use App\Models\RentalPayment;
use App\Models\WaterBilling;
use App\Models\StallRental;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index()
    {
        // Get current date ranges
        $currentMonth = Carbon::now()->month;
        $currentYear = Carbon::now()->year;
        $sixMonthsAgo = Carbon::now()->subMonths(5)->startOfMonth();

        // Vendor Metrics
        $totalVendors = Vendor::count();
        $activeVendors = Vendor::where('account_status', 'active')->count();
        $approvedVendors = Vendor::where('approval_status', 'approved')->count();
        $newVendorsThisMonth = Vendor::whereMonth('created_at', $currentMonth)
            ->whereYear('created_at', $currentYear)
            ->count();

        // Calculate vendor growth percentage
        $vendorsLastMonth = Vendor::whereMonth('created_at', Carbon::now()->subMonth()->month)
            ->whereYear('created_at', Carbon::now()->subMonth()->year)
            ->count();
        $vendorGrowth = $vendorsLastMonth > 0 
            ? round((($newVendorsThisMonth - $vendorsLastMonth) / $vendorsLastMonth) * 100, 1)
            : 0;

        // Stall Metrics
        $totalStalls = Stall::count();
        $occupiedStalls = Stall::where('status', 'occupied')->count();
        $availableStalls = $totalStalls - $occupiedStalls;
        $occupancyRate = $totalStalls > 0 ? round(($occupiedStalls / $totalStalls) * 100, 1) : 0;

        // Calculate occupancy growth
        $lastMonthOccupancy = Stall::where('status', 'occupied')
            ->whereMonth('updated_at', Carbon::now()->subMonth()->month)
            ->count();
        $occupancyGrowth = $lastMonthOccupancy > 0 
            ? round((($occupiedStalls - $lastMonthOccupancy) / $lastMonthOccupancy) * 100, 1)
            : 0;

        // Revenue Metrics
        $monthlyRevenue = RentalPayment::where('payment_status', 'completed')
            ->whereMonth('payment_date', $currentMonth)
            ->whereYear('payment_date', $currentYear)
            ->sum('amount_paid');

        $yearlyRevenue = RentalPayment::where('payment_status', 'completed')
            ->whereYear('payment_date', $currentYear)
            ->sum('amount_paid');

        $waterRevenue = WaterBilling::where('status', 'paid')
            ->whereMonth('payment_date', $currentMonth)
            ->whereYear('payment_date', $currentYear)
            ->sum('total_billing');

        $totalMonthlyRevenue = $monthlyRevenue + $waterRevenue;

        // Calculate revenue growth
        $lastMonthRevenue = RentalPayment::where('payment_status', 'completed')
            ->whereMonth('payment_date', Carbon::now()->subMonth()->month)
            ->whereYear('payment_date', Carbon::now()->subMonth()->year)
            ->sum('amount_paid');

        $lastMonthWaterRevenue = WaterBilling::where('status', 'paid')
            ->whereMonth('payment_date', Carbon::now()->subMonth()->month)
            ->whereYear('payment_date', Carbon::now()->subMonth()->year)
            ->sum('total_billing');

        $lastMonthTotalRevenue = $lastMonthRevenue + $lastMonthWaterRevenue;
        $revenueGrowth = $lastMonthTotalRevenue > 0 
            ? round((($totalMonthlyRevenue - $lastMonthTotalRevenue) / $lastMonthTotalRevenue) * 100, 1)
            : 0;

        // Transaction Metrics
        $monthlyTransactions = RentalPayment::whereMonth('payment_date', $currentMonth)
            ->whereYear('payment_date', $currentYear)
            ->count();

        $dailyAverageTransactions = $monthlyTransactions / Carbon::now()->daysInMonth;

        // Monthly Trend Data (Last 6 months)
        $monthlyTrend = [];
        for ($i = 5; $i >= 0; $i--) {
            $date = Carbon::now()->subMonths($i);
            $monthRevenue = RentalPayment::where('payment_status', 'completed')
                ->whereMonth('payment_date', $date->month)
                ->whereYear('payment_date', $date->year)
                ->sum('amount_paid');
            
            $monthVendors = Vendor::whereMonth('created_at', $date->month)
                ->whereYear('created_at', $date->year)
                ->count();

            $monthlyTrend[] = [
                'month' => $date->format('M'),
                'revenue' => $monthRevenue,
                'vendors' => $monthVendors,
            ];
        }

        // Risk Distribution (based on payment status)
        $overduePayments = RentalPayment::where('payment_status', 'pending')
            ->where('due_date', '<', Carbon::now())
            ->count();

        $pendingPayments = RentalPayment::where('payment_status', 'pending')
            ->where('due_date', '>=', Carbon::now())
            ->count();

        $completedPayments = RentalPayment::where('payment_status', 'completed')
            ->count();

        $totalPayments = $overduePayments + $pendingPayments + $completedPayments;
        $riskDistribution = [
            'high' => $overduePayments,
            'medium' => $pendingPayments,
            'low' => $completedPayments,
        ];

        // Payment Breakdown
        $paymentBreakdown = RentalPayment::where('payment_status', 'completed')
            ->whereMonth('payment_date', $currentMonth)
            ->whereYear('payment_date', $currentYear)
            ->selectRaw('payment_method, SUM(amount_paid) as total, COUNT(*) as count')
            ->groupBy('payment_method')
            ->get()
            ->map(function ($payment) use ($totalMonthlyRevenue) {
                return [
                    'method' => $payment->payment_method ?: 'Other',
                    'amount' => $payment->total,
                    'percentage' => $totalMonthlyRevenue > 0 
                        ? round(($payment->total / $totalMonthlyRevenue) * 100, 1)
                        : 0,
                ];
            });

        // Recent Activities
        $recentActivities = [];
        
        // Recent vendor registrations
        $recentVendors = Vendor::with('user')
            ->orderBy('created_at', 'desc')
            ->take(3)
            ->get();

        foreach ($recentVendors as $vendor) {
            $recentActivities[] = [
                'id' => 'v_' . $vendor->vendor_id,
                'type' => 'vendor',
                'title' => 'New vendor registered',
                'desc' => $vendor->full_name,
                'time' => $vendor->created_at->diffForHumans(),
                'color' => 'emerald',
            ];
        }

        // Recent payments
        $recentPayments = RentalPayment::with(['rental.vendor.user'])
            ->where('payment_status', 'completed')
            ->orderBy('payment_date', 'desc')
            ->take(3)
            ->get();

        foreach ($recentPayments as $payment) {
            $recentActivities[] = [
                'id' => 'p_' . $payment->payment_id,
                'type' => 'payment',
                'title' => 'Payment received',
                'desc' => $payment->rental->vendor->full_name ?? 'Unknown Vendor',
                'amount' => $payment->amount_paid,
                'time' => $payment->payment_date->diffForHumans(),
                'color' => 'blue',
            ];
        }

        // Sort activities by time
        usort($recentActivities, function ($a, $b) {
            return strtotime($b['time']) - strtotime($a['time']);
        });

        // Weekly total
        $weeklyTotal = RentalPayment::where('payment_status', 'completed')
            ->whereBetween('payment_date', [Carbon::now()->startOfWeek(), Carbon::now()->endOfWeek()])
            ->sum('amount_paid');

        // Monthly projection
        $daysInMonth = Carbon::now()->daysInMonth;
        $currentDay = Carbon::now()->day;
        $dailyAverage = $currentDay > 0 ? $totalMonthlyRevenue / $currentDay : 0;
        $monthlyProjection = $dailyAverage * $daysInMonth;

        return Inertia::render('Market-Supervisor/Dashboard', [
            'analyticsData' => [
                'revenueMetrics' => [
                    'monthly' => $totalMonthlyRevenue,
                    'yearly' => $yearlyRevenue + $waterRevenue,
                    'growth' => $revenueGrowth,
                    'dailyAverage' => $dailyAverage,
                ],
                'vendorMetrics' => [
                    'total' => $totalVendors,
                    'active' => $activeVendors,
                    'newThisMonth' => $newVendorsThisMonth,
                    'growth' => $vendorGrowth,
                    'riskDistribution' => $riskDistribution,
                ],
                'stallMetrics' => [
                    'total' => $totalStalls,
                    'occupied' => $occupiedStalls,
                    'vacant' => $availableStalls,
                    'occupancyRate' => $occupancyRate,
                ],
                'transactionMetrics' => [
                    'monthly' => $monthlyTransactions,
                    'dailyAverage' => round($dailyAverageTransactions, 1),
                    'weeklyTotal' => $weeklyTotal,
                    'projection' => $monthlyProjection,
                ],
                'monthlyTrend' => $monthlyTrend,
                'recentActivities' => array_slice($recentActivities, 0, 6),
                'paymentBreakdown' => $paymentBreakdown,
            ],
        ]);
    }
}
