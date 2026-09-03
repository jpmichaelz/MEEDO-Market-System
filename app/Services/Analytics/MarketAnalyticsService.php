<?php

namespace App\Services\Analytics;

use App\Enums\RentalPaymentStatus;
use App\Models\Establishment;
use App\Models\RentalBill;
use App\Models\RentalPayment;
use App\Models\Section;
use App\Models\Stall;
use Carbon\Carbon;

class MarketAnalyticsService
{
    /**
     * Get aggregate KPI financial metrics for a specific date range or filters.
     *
     * @return array<string, mixed>
     */
    public function getFinancialMetrics(?Carbon $startDate = null, ?Carbon $endDate = null, ?string $establishmentName = null, ?string $sectionName = null): array
    {
        // 1. Total Collections (Completed, Non-voided Payments)
        $paymentQuery = RentalPayment::query()
            ->where('status', '!=', RentalPaymentStatus::VOIDED)
            ->whereNull('voided_at');

        if ($startDate && $endDate) {
            $paymentQuery->whereBetween('payment_date', [$startDate->startOfDay(), $endDate->endOfDay()]);
        }

        if ($establishmentName && $establishmentName !== 'all') {
            $paymentQuery->whereHas('rental.stall.establishment', fn ($q) => $q->where('name', $establishmentName));
        }

        if ($sectionName && $sectionName !== 'all') {
            $paymentQuery->whereHas('rental.stall.section', fn ($q) => $q->where('section_name', $sectionName));
        }

        $totalCollected = (float) $paymentQuery->sum('amount');
        $completedTransactionsCount = (int) $paymentQuery->count();

        // Previous period comparison for growth percentage
        $prevGrowth = 0.0;
        if ($startDate && $endDate) {
            $diffDays = $startDate->diffInDays($endDate) + 1;
            $prevStart = (clone $startDate)->subDays($diffDays);
            $prevEnd = (clone $startDate)->subDay();

            $prevCollected = (float) RentalPayment::query()
                ->where('status', '!=', RentalPaymentStatus::VOIDED)
                ->whereNull('voided_at')
                ->whereBetween('payment_date', [$prevStart->startOfDay(), $prevEnd->endOfDay()])
                ->sum('amount');

            if ($prevCollected > 0) {
                $prevGrowth = round((($totalCollected - $prevCollected) / $prevCollected) * 100, 1);
            }
        }

        // 2. Total Billed Obligations
        $billQuery = RentalBill::query();

        if ($startDate && $endDate) {
            $billQuery->whereBetween('due_date', [$startDate->toDateString(), $endDate->toDateString()]);
        }

        if ($establishmentName && $establishmentName !== 'all') {
            $billQuery->whereHas('rental.stall.establishment', fn ($q) => $q->where('name', $establishmentName));
        }

        if ($sectionName && $sectionName !== 'all') {
            $billQuery->whereHas('rental.stall.section', fn ($q) => $q->where('section_name', $sectionName));
        }

        $totalBilled = (float) (clone $billQuery)->sum('amount_due');
        $totalBillPaid = (float) (clone $billQuery)->sum('amount_paid');
        $totalOutstanding = max(0.0, $totalBilled - $totalBillPaid);

        // 3. Overdue Balance (Unpaid bills whose due_date has elapsed)
        $overdueQuery = RentalBill::query()
            ->whereIn('status', ['overdue', 'partial', 'pending'])
            ->where('due_date', '<', now()->toDateString());

        if ($establishmentName && $establishmentName !== 'all') {
            $overdueQuery->whereHas('rental.stall.establishment', fn ($q) => $q->where('name', $establishmentName));
        }

        if ($sectionName && $sectionName !== 'all') {
            $overdueQuery->whereHas('rental.stall.section', fn ($q) => $q->where('section_name', $sectionName));
        }

        $totalOverdue = (float) $overdueQuery->selectRaw('SUM(amount_due - amount_paid) as overdue_balance')->value('overdue_balance') ?? 0.0;
        $overdueAccountsCount = (int) $overdueQuery->distinct('rental_id')->count('rental_id');

        // 4. Collection Efficiency Rate
        $collectionRate = $totalBilled > 0
            ? round(($totalCollected / $totalBilled) * 100, 1)
            : ($totalCollected > 0 ? 100.0 : 0.0);

        return [
            'total_collected' => $totalCollected,
            'total_billed' => $totalBilled,
            'total_outstanding' => $totalOutstanding,
            'total_overdue' => $totalOverdue,
            'collection_rate' => $collectionRate,
            'collection_growth_percent' => $prevGrowth,
            'completed_transactions_count' => $completedTransactionsCount,
            'overdue_accounts_count' => $overdueAccountsCount,
        ];
    }

    /**
     * Get monthly collection trend data for charts.
     *
     * @return array<int, array<string, mixed>>
     */
    public function getMonthlyRevenueTrend(int $year, ?string $establishmentName = null): array
    {
        $months = [
            1 => 'Jan', 2 => 'Feb', 3 => 'Mar', 4 => 'Apr',
            5 => 'May', 6 => 'Jun', 7 => 'Jul', 8 => 'Aug',
            9 => 'Sep', 10 => 'Oct', 11 => 'Nov', 12 => 'Dec',
        ];

        $paymentsQuery = RentalPayment::query()
            ->where('status', '!=', RentalPaymentStatus::VOIDED)
            ->whereNull('voided_at')
            ->whereYear('payment_date', $year);

        if ($establishmentName && $establishmentName !== 'all') {
            $paymentsQuery->whereHas('rental.stall.establishment', fn ($q) => $q->where('name', $establishmentName));
        }

        $payments = $paymentsQuery->get(['amount', 'payment_date']);
        $monthlyPayments = [];
        foreach ($payments as $payment) {
            $monthNum = (int) Carbon::parse($payment->payment_date)->format('n');
            $monthlyPayments[$monthNum] = ($monthlyPayments[$monthNum] ?? 0.0) + (float) $payment->amount;
        }

        $billsQuery = RentalBill::query()->whereYear('due_date', $year);
        if ($establishmentName && $establishmentName !== 'all') {
            $billsQuery->whereHas('rental.stall.establishment', fn ($q) => $q->where('name', $establishmentName));
        }
        $bills = $billsQuery->get(['amount_due', 'due_date']);
        $monthlyBilled = [];
        foreach ($bills as $bill) {
            $monthNum = (int) Carbon::parse($bill->due_date)->format('n');
            $monthlyBilled[$monthNum] = ($monthlyBilled[$monthNum] ?? 0.0) + (float) $bill->amount_due;
        }

        $trend = [];
        foreach ($months as $num => $label) {
            $collected = (float) ($monthlyPayments[$num] ?? 0.0);
            $billed = (float) ($monthlyBilled[$num] ?? 0.0);

            $trend[] = [
                'label' => $label,
                'month_num' => $num,
                'revenue' => $collected,
                'collected' => $collected,
                'billed' => $billed,
                'balance' => max(0.0, $billed - $collected),
            ];
        }

        return $trend;
    }

    /**
     * Get revenue distribution grouped by market section.
     *
     * @return array<int, array<string, mixed>>
     */
    public function getRevenueBySection(?Carbon $startDate = null, ?Carbon $endDate = null): array
    {
        $sections = Section::withCount('stalls')->get();

        $data = [];
        foreach ($sections as $section) {
            $query = RentalPayment::query()
                ->where('status', '!=', RentalPaymentStatus::VOIDED)
                ->whereNull('voided_at')
                ->whereHas('rental.stall', fn ($q) => $q->where('section_id', $section->section_id));

            if ($startDate && $endDate) {
                $query->whereBetween('payment_date', [$startDate->startOfDay(), $endDate->endOfDay()]);
            }

            $revenue = (float) $query->sum('amount');
            $occupiedCount = Stall::where('section_id', $section->section_id)->where('status', 'occupied')->count();

            $data[] = [
                'section_id' => $section->section_id,
                'section_name' => $section->section_name,
                'revenue' => $revenue,
                'total_stalls' => $section->stalls_count,
                'occupied_stalls' => $occupiedCount,
                'occupancy_rate' => $section->stalls_count > 0 ? round(($occupiedCount / $section->stalls_count) * 100, 1) : 0,
            ];
        }

        return $data;
    }

    /**
     * Get revenue and stall occupancy metrics grouped by municipal establishment.
     *
     * @return array<int, array<string, mixed>>
     */
    public function getRevenueByEstablishment(?Carbon $startDate = null, ?Carbon $endDate = null): array
    {
        $establishments = Establishment::withCount('stalls')->get();

        $data = [];
        foreach ($establishments as $est) {
            $query = RentalPayment::query()
                ->where('status', '!=', RentalPaymentStatus::VOIDED)
                ->whereNull('voided_at')
                ->whereHas('rental.stall', fn ($q) => $q->where('establishment_id', $est->id));

            if ($startDate && $endDate) {
                $query->whereBetween('payment_date', [$startDate->startOfDay(), $endDate->endOfDay()]);
            }

            $revenue = (float) $query->sum('amount');
            $occupiedCount = Stall::where('establishment_id', $est->id)->where('status', 'occupied')->count();
            $vacantCount = Stall::where('establishment_id', $est->id)->where('status', 'available')->count();
            $maintenanceCount = Stall::where('establishment_id', $est->id)->where('status', 'maintenance')->count();
            $totalStalls = $est->stalls_count;

            $data[] = [
                'establishment_id' => $est->id,
                'name' => $est->name,
                'revenue' => $revenue,
                'total_stalls' => $totalStalls,
                'occupied_stalls' => $occupiedCount,
                'vacant_stalls' => $vacantCount,
                'maintenance_stalls' => $maintenanceCount,
                'occupancy_rate' => $totalStalls > 0 ? round(($occupiedCount / $totalStalls) * 100, 1) : 0.0,
            ];
        }

        return $data;
    }

    /**
     * Get overall market stall occupancy metrics.
     *
     * @return array<string, mixed>
     */
    public function getOccupancyMetrics(?string $establishmentName = null): array
    {
        $stallQuery = Stall::query();

        if ($establishmentName && $establishmentName !== 'all') {
            $stallQuery->whereHas('establishment', fn ($q) => $q->where('name', $establishmentName));
        }

        $totalStalls = (int) (clone $stallQuery)->count();
        $occupiedStalls = (int) (clone $stallQuery)->where('status', 'occupied')->count();
        $vacantStalls = (int) (clone $stallQuery)->where('status', 'available')->count();
        $maintenanceStalls = (int) (clone $stallQuery)->where('status', 'maintenance')->count();
        $reservedStalls = (int) (clone $stallQuery)->where('status', 'reserved')->count();

        $usableStalls = max(1, $totalStalls - $maintenanceStalls);
        $occupancyRate = $totalStalls > 0 ? round(($occupiedStalls / $totalStalls) * 100, 1) : 0.0;

        return [
            'total_stalls' => $totalStalls,
            'occupied_stalls' => $occupiedStalls,
            'vacant_stalls' => $vacantStalls,
            'maintenance_stalls' => $maintenanceStalls,
            'reserved_stalls' => $reservedStalls,
            'occupancy_rate' => $occupancyRate,
        ];
    }

    /**
     * Get top delinquent/overdue accounts requiring collection enforcement.
     *
     * @return array<int, array<string, mixed>>
     */
    public function getDelinquentAccounts(int $limit = 10): array
    {
        return RentalBill::with([
            'rental.vendor',
            'rental.stall.section',
            'rental.stall.establishment',
        ])
            ->whereIn('status', ['overdue', 'partial', 'pending'])
            ->where('due_date', '<', now()->toDateString())
            ->get()
            ->groupBy('rental_id')
            ->map(function ($bills) {
                $firstBill = $bills->first();
                $rental = $firstBill?->rental;
                $vendor = $rental?->vendor;
                $stall = $rental?->stall;

                $totalBalance = $bills->sum(fn ($b) => (float) ($b->amount_due - $b->amount_paid));
                $oldestDueDate = $bills->min('due_date');
                $daysOverdue = $oldestDueDate ? Carbon::parse($oldestDueDate)->diffInDays(now()) : 0;

                return [
                    'rental_id' => $rental?->rental_id,
                    'vendor_id' => $vendor?->vendor_id,
                    'vendor_name' => $vendor ? $vendor->first_name.' '.$vendor->last_name : 'N/A',
                    'contact_number' => $vendor?->contact_number ?? 'N/A',
                    'stall_number' => $stall?->stall_number ?? 'N/A',
                    'section_name' => $stall?->section?->section_name ?? 'N/A',
                    'establishment_name' => $stall?->establishment?->name ?? 'N/A',
                    'overdue_bills_count' => $bills->count(),
                    'oldest_due_date' => $oldestDueDate ? Carbon::parse($oldestDueDate)->format('M d, Y') : 'N/A',
                    'days_overdue' => (int) $daysOverdue,
                    'total_overdue_amount' => (float) $totalBalance,
                ];
            })
            ->sortByDesc('total_overdue_amount')
            ->take($limit)
            ->values()
            ->toArray();
    }

    /**
     * Get recent official collections for quick audit verification.
     *
     * @return array<int, array<string, mixed>>
     */
    public function getRecentCollections(int $limit = 10): array
    {
        return RentalPayment::with([
            'rental.vendor',
            'rental.stall.section',
            'recordedBy.staff',
        ])
            ->where('status', '!=', RentalPaymentStatus::VOIDED)
            ->whereNull('voided_at')
            ->latest('payment_date')
            ->take($limit)
            ->get()
            ->map(function ($payment) {
                $rental = $payment->rental;
                $vendor = $rental?->vendor;
                $collector = $payment->recordedBy?->staff;

                return [
                    'payment_id' => $payment->payment_id,
                    'or_number' => $payment->or_number ?? 'N/A',
                    'payment_tracking_number' => $payment->payment_tracking_number ?? 'N/A',
                    'vendor_name' => $vendor ? $vendor->first_name.' '.$vendor->last_name : 'N/A',
                    'stall_number' => $rental?->stall?->stall_number ?? 'N/A',
                    'amount' => (float) $payment->amount,
                    'payment_method' => $payment->payment_method ?? 'Cash',
                    'payment_date' => $payment->payment_date ? Carbon::parse($payment->payment_date)->format('M d, Y') : $payment->created_at->format('M d, Y'),
                    'collector_name' => $collector ? $collector->first_name.' '.$collector->last_name : ($payment->recordedBy?->username ?? 'System'),
                ];
            })
            ->toArray();
    }
}
