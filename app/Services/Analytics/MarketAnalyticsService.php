<?php

namespace App\Services\Analytics;

use App\Enums\RentalPaymentStatus;
use App\Models\Establishment;
use App\Models\RentalBill;
use App\Models\RentalPayment;
use App\Models\Section;
use App\Models\Stall;
use Carbon\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class MarketAnalyticsService
{
    /**
     * Cache TTL in seconds (5 minutes).
     */
    protected const CACHE_TTL = 300;

    /**
     * Get the current analytics cache version number.
     */
    protected function getCacheVersion(): int
    {
        return (int) Cache::get('market_analytics_cache_version', 1);
    }

    /**
     * Invalidate all cached analytics calculations.
     */
    public function clearCache(): void
    {
        Cache::increment('market_analytics_cache_version');
    }

    /**
     * Get aggregate KPI financial metrics for a specific date range or filters.
     *
     * @return array<string, mixed>
     */
    public function getFinancialMetrics(?Carbon $startDate = null, ?Carbon $endDate = null, ?string $establishmentName = null, ?string $sectionName = null): array
    {
        $v = $this->getCacheVersion();
        $key = "market_analytics_v{$v}_financial_".md5(json_encode([
            $startDate?->toDateString(),
            $endDate?->toDateString(),
            $establishmentName,
            $sectionName,
        ]));

        return Cache::remember($key, self::CACHE_TTL, function () use ($startDate, $endDate, $establishmentName, $sectionName) {
            $filterByEstablishment = $establishmentName && $establishmentName !== 'all';
            $filterBySection = $sectionName && $sectionName !== 'all';
            $needsPaymentStallJoin = $filterByEstablishment || $filterBySection;

            // 1. Total Collections (Completed, Non-voided Payments)
            $paymentQuery = RentalPayment::query()
                ->where('rental_payments.status', '!=', RentalPaymentStatus::VOIDED)
                ->whereNull('rental_payments.voided_at');

            if ($needsPaymentStallJoin) {
                $paymentQuery->join('stall_rentals', 'rental_payments.rental_id', '=', 'stall_rentals.rental_id')
                    ->join('stalls', 'stalls.stall_id', '=', 'stall_rentals.stall_id');

                if ($filterByEstablishment) {
                    $paymentQuery->join('establishments', 'establishments.id', '=', 'stalls.establishment_id')
                        ->where('establishments.name', $establishmentName);
                }

                if ($filterBySection) {
                    $paymentQuery->join('sections', 'sections.section_id', '=', 'stalls.section_id')
                        ->where('sections.section_name', $sectionName);
                }
            }

            if ($startDate && $endDate) {
                $paymentQuery->whereBetween('rental_payments.payment_date', [$startDate->startOfDay(), $endDate->endOfDay()]);
            }

            $paymentTotals = (clone $paymentQuery)
                ->selectRaw('COALESCE(SUM(rental_payments.amount), 0) as total_collected, COUNT(rental_payments.payment_id) as tx_count')
                ->first();

            $totalCollected = (float) ($paymentTotals?->total_collected ?? 0.0);
            $completedTransactionsCount = (int) ($paymentTotals?->tx_count ?? 0);

            // Previous period comparison for growth percentage
            $prevGrowth = 0.0;
            if ($startDate && $endDate) {
                $diffDays = $startDate->diffInDays($endDate) + 1;
                $prevStart = (clone $startDate)->subDays($diffDays);
                $prevEnd = (clone $startDate)->subDay();

                $prevQuery = RentalPayment::query()
                    ->where('rental_payments.status', '!=', RentalPaymentStatus::VOIDED)
                    ->whereNull('rental_payments.voided_at')
                    ->whereBetween('rental_payments.payment_date', [$prevStart->startOfDay(), $prevEnd->endOfDay()]);

                if ($needsPaymentStallJoin) {
                    $prevQuery->join('stall_rentals', 'rental_payments.rental_id', '=', 'stall_rentals.rental_id')
                        ->join('stalls', 'stalls.stall_id', '=', 'stall_rentals.stall_id');

                    if ($filterByEstablishment) {
                        $prevQuery->join('establishments', 'establishments.id', '=', 'stalls.establishment_id')
                            ->where('establishments.name', $establishmentName);
                    }

                    if ($filterBySection) {
                        $prevQuery->join('sections', 'sections.section_id', '=', 'stalls.section_id')
                            ->where('sections.section_name', $sectionName);
                    }
                }

                $prevCollected = (float) $prevQuery->sum('rental_payments.amount');

                if ($prevCollected > 0) {
                    $prevGrowth = round((($totalCollected - $prevCollected) / $prevCollected) * 100, 1);
                }
            }

            // 2. Total Billed Obligations
            $billQuery = RentalBill::query();

            if ($needsPaymentStallJoin) {
                $billQuery->join('stall_rentals', 'rental_bills.rental_id', '=', 'stall_rentals.rental_id')
                    ->join('stalls', 'stalls.stall_id', '=', 'stall_rentals.stall_id');

                if ($filterByEstablishment) {
                    $billQuery->join('establishments', 'establishments.id', '=', 'stalls.establishment_id')
                        ->where('establishments.name', $establishmentName);
                }

                if ($filterBySection) {
                    $billQuery->join('sections', 'sections.section_id', '=', 'stalls.section_id')
                        ->where('sections.section_name', $sectionName);
                }
            }

            if ($startDate && $endDate) {
                $billQuery->whereBetween('rental_bills.due_date', [$startDate->toDateString(), $endDate->toDateString()]);
            }

            $billTotals = (clone $billQuery)
                ->selectRaw('COALESCE(SUM(rental_bills.amount_due), 0) as total_billed, COALESCE(SUM(rental_bills.amount_paid), 0) as total_paid')
                ->first();

            $totalBilled = (float) ($billTotals?->total_billed ?? 0.0);
            $totalBillPaid = (float) ($billTotals?->total_paid ?? 0.0);
            $totalOutstanding = max(0.0, $totalBilled - $totalBillPaid);

            // 3. Overdue Balance (Unpaid bills whose due_date has elapsed)
            $overdueQuery = RentalBill::query()
                ->whereIn('rental_bills.status', ['overdue', 'partial', 'pending'])
                ->where('rental_bills.due_date', '<', now()->toDateString());

            if ($needsPaymentStallJoin) {
                $overdueQuery->join('stall_rentals', 'rental_bills.rental_id', '=', 'stall_rentals.rental_id')
                    ->join('stalls', 'stalls.stall_id', '=', 'stall_rentals.stall_id');

                if ($filterByEstablishment) {
                    $overdueQuery->join('establishments', 'establishments.id', '=', 'stalls.establishment_id')
                        ->where('establishments.name', $establishmentName);
                }

                if ($filterBySection) {
                    $overdueQuery->join('sections', 'sections.section_id', '=', 'stalls.section_id')
                        ->where('sections.section_name', $sectionName);
                }
            }

            $overdueStats = (clone $overdueQuery)
                ->selectRaw('COALESCE(SUM(rental_bills.amount_due - rental_bills.amount_paid), 0) as overdue_balance, COUNT(DISTINCT rental_bills.rental_id) as overdue_accounts')
                ->first();

            $totalOverdue = (float) ($overdueStats?->overdue_balance ?? 0.0);
            $overdueAccountsCount = (int) ($overdueStats?->overdue_accounts ?? 0);

            // 4. Collection Efficiency Rate
            $collectionRate = $totalBilled > 0
                ? round(($totalCollected / $totalBilled) * 100, 1)
                : ($totalCollected > 0 ? 100.0 : 0.0);

            // 5. Official Receipt (AF #51) Audit Summary
            $orQuery = (clone $paymentQuery)
                ->whereNotNull('rental_payments.or_number')
                ->where('rental_payments.or_number', '!=', '');

            $orStats = (clone $orQuery)
                ->selectRaw('MIN(rental_payments.or_number) as min_or, MAX(rental_payments.or_number) as max_or, COUNT(rental_payments.payment_id) as or_count')
                ->first();

            $voidedQuery = RentalPayment::query()
                ->where(function ($q) {
                    $q->where('rental_payments.status', RentalPaymentStatus::VOIDED)
                        ->orWhereNotNull('rental_payments.voided_at');
                });
            if ($startDate && $endDate) {
                $voidedQuery->whereBetween('rental_payments.payment_date', [$startDate->startOfDay(), $endDate->endOfDay()]);
            }
            $voidedCount = $voidedQuery->count();

            $orAuditSummary = [
                'total_or_issued' => (int) ($orStats?->or_count ?? 0),
                'earliest_or' => $orStats?->min_or ?? null,
                'latest_or' => $orStats?->max_or ?? null,
                'voided_count' => $voidedCount,
            ];

            return [
                'total_collected' => $totalCollected,
                'total_billed' => $totalBilled,
                'total_outstanding' => $totalOutstanding,
                'total_overdue' => $totalOverdue,
                'collection_rate' => $collectionRate,
                'collection_growth_percent' => $prevGrowth,
                'completed_transactions_count' => $completedTransactionsCount,
                'overdue_accounts_count' => $overdueAccountsCount,
                'or_audit_summary' => $orAuditSummary,
            ];
        });
    }

    /**
     * Get Aging of Accounts Receivable (Arrears Schedule) according to Philippine LGU/COA standards.
     *
     * @return array<string, mixed>
     */
    public function getAgingOfReceivables(?string $establishmentName = null): array
    {
        $v = $this->getCacheVersion();
        $key = "market_analytics_v{$v}_aging_".($establishmentName ?? 'all');

        return Cache::remember($key, self::CACHE_TTL, function () use ($establishmentName) {
            $query = RentalBill::query()
                ->whereIn('rental_bills.status', ['overdue', 'partial', 'pending'])
                ->where('rental_bills.due_date', '<', now()->toDateString())
                ->whereRaw('rental_bills.amount_due > rental_bills.amount_paid');

            if ($establishmentName && $establishmentName !== 'all') {
                $query->join('stall_rentals', 'rental_bills.rental_id', '=', 'stall_rentals.rental_id')
                    ->join('stalls', 'stalls.stall_id', '=', 'stall_rentals.stall_id')
                    ->join('establishments', 'establishments.id', '=', 'stalls.establishment_id')
                    ->where('establishments.name', $establishmentName);
            }

            $overdueBills = $query->select([
                'rental_bills.bill_id',
                'rental_bills.rental_id',
                'rental_bills.due_date',
                'rental_bills.amount_due',
                'rental_bills.amount_paid',
            ])->get();

            $now = now();
            $buckets = [
                'days_1_30' => [
                    'code' => 'days_1_30',
                    'label' => '1 - 30 Days',
                    'sublabel' => 'Recent Arrears',
                    'amount' => 0.0,
                    'rental_ids' => [],
                    'severity' => 'low',
                ],
                'days_31_60' => [
                    'code' => 'days_31_60',
                    'label' => '31 - 60 Days',
                    'sublabel' => '1st Notice Due',
                    'amount' => 0.0,
                    'rental_ids' => [],
                    'severity' => 'medium',
                ],
                'days_61_90' => [
                    'code' => 'days_61_90',
                    'label' => '61 - 90 Days',
                    'sublabel' => 'Final Demand',
                    'amount' => 0.0,
                    'rental_ids' => [],
                    'severity' => 'high',
                ],
                'over_90' => [
                    'code' => 'over_90',
                    'label' => 'Over 90 Days',
                    'sublabel' => 'Default / Revocation Risk',
                    'amount' => 0.0,
                    'rental_ids' => [],
                    'severity' => 'critical',
                ],
            ];

            $totalArrears = 0.0;

            foreach ($overdueBills as $bill) {
                $days = Carbon::parse($bill->due_date)->diffInDays($now);
                $balance = (float) ($bill->amount_due - $bill->amount_paid);
                if ($balance <= 0) {
                    continue;
                }

                $totalArrears += $balance;

                if ($days <= 30) {
                    $bucketKey = 'days_1_30';
                } elseif ($days <= 60) {
                    $bucketKey = 'days_31_60';
                } elseif ($days <= 90) {
                    $bucketKey = 'days_61_90';
                } else {
                    $bucketKey = 'over_90';
                }

                $buckets[$bucketKey]['amount'] += $balance;
                $buckets[$bucketKey]['rental_ids'][$bill->rental_id] = true;
            }

            $formattedBuckets = [];
            foreach ($buckets as $key => $data) {
                $amount = round($data['amount'], 2);
                $percent = $totalArrears > 0 ? round(($amount / $totalArrears) * 100, 1) : 0.0;
                $formattedBuckets[] = [
                    'code' => $data['code'],
                    'label' => $data['label'],
                    'sublabel' => $data['sublabel'],
                    'amount' => $amount,
                    'accounts_count' => count($data['rental_ids']),
                    'percent_of_total' => $percent,
                    'severity' => $data['severity'],
                ];
            }

            return [
                'total_arrears' => round($totalArrears, 2),
                'critical_default_count' => count($buckets['over_90']['rental_ids']),
                'buckets' => $formattedBuckets,
            ];
        });
    }

    /**
     * Get monthly collection trend data for charts.
     *
     * @return array<int, array<string, mixed>>
     */
    public function getMonthlyRevenueTrend(int $year, ?string $establishmentName = null): array
    {
        $v = $this->getCacheVersion();
        $key = "market_analytics_v{$v}_trend_{$year}_".($establishmentName ?? 'all');

        return Cache::remember($key, self::CACHE_TTL, function () use ($year, $establishmentName) {
            $months = [
                1 => 'Jan', 2 => 'Feb', 3 => 'Mar', 4 => 'Apr',
                5 => 'May', 6 => 'Jun', 7 => 'Jul', 8 => 'Aug',
                9 => 'Sep', 10 => 'Oct', 11 => 'Nov', 12 => 'Dec',
            ];

            $driver = DB::connection()->getDriverName();
            $paymentMonthExpr = $driver === 'sqlite'
                ? "CAST(strftime('%m', payment_date) AS INTEGER)"
                : 'MONTH(payment_date)';
            $billMonthExpr = $driver === 'sqlite'
                ? "CAST(strftime('%m', due_date) AS INTEGER)"
                : 'MONTH(due_date)';

            $filterByEstablishment = $establishmentName && $establishmentName !== 'all';

            $paymentsQuery = RentalPayment::query()
                ->where('rental_payments.status', '!=', RentalPaymentStatus::VOIDED)
                ->whereNull('rental_payments.voided_at')
                ->whereYear('rental_payments.payment_date', $year);

            if ($filterByEstablishment) {
                $paymentsQuery->join('stall_rentals', 'rental_payments.rental_id', '=', 'stall_rentals.rental_id')
                    ->join('stalls', 'stalls.stall_id', '=', 'stall_rentals.stall_id')
                    ->join('establishments', 'establishments.id', '=', 'stalls.establishment_id')
                    ->where('establishments.name', $establishmentName);
            }

            $monthlyPayments = (clone $paymentsQuery)
                ->selectRaw("{$paymentMonthExpr} as month_num, SUM(rental_payments.amount) as total_collected")
                ->groupBy('month_num')
                ->pluck('total_collected', 'month_num');

            $billsQuery = RentalBill::query()->whereYear('rental_bills.due_date', $year);
            if ($filterByEstablishment) {
                $billsQuery->join('stall_rentals', 'rental_bills.rental_id', '=', 'stall_rentals.rental_id')
                    ->join('stalls', 'stalls.stall_id', '=', 'stall_rentals.stall_id')
                    ->join('establishments', 'establishments.id', '=', 'stalls.establishment_id')
                    ->where('establishments.name', $establishmentName);
            }

            $monthlyBilled = (clone $billsQuery)
                ->selectRaw("{$billMonthExpr} as month_num, SUM(rental_bills.amount_due) as total_billed")
                ->groupBy('month_num')
                ->pluck('total_billed', 'month_num');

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
        });
    }

    /**
     * Get revenue distribution grouped by market section.
     *
     * @return array<int, array<string, mixed>>
     */
    public function getRevenueBySection(?Carbon $startDate = null, ?Carbon $endDate = null): array
    {
        $v = $this->getCacheVersion();
        $key = "market_analytics_v{$v}_rev_section_".md5(json_encode([
            $startDate?->toDateString(),
            $endDate?->toDateString(),
        ]));

        return Cache::remember($key, self::CACHE_TTL, function () use ($startDate, $endDate) {
            $sections = Section::withCount('stalls')->get();

            $revenueQuery = RentalPayment::query()
                ->join('stall_rentals', 'rental_payments.rental_id', '=', 'stall_rentals.rental_id')
                ->join('stalls', 'stalls.stall_id', '=', 'stall_rentals.stall_id')
                ->where('rental_payments.status', '!=', RentalPaymentStatus::VOIDED)
                ->whereNull('rental_payments.voided_at')
                ->whereNull('stall_rentals.deleted_at');

            if ($startDate && $endDate) {
                $revenueQuery->whereBetween('rental_payments.payment_date', [$startDate->startOfDay(), $endDate->endOfDay()]);
            }

            $revenueBySectionId = $revenueQuery
                ->groupBy('stalls.section_id')
                ->selectRaw('stalls.section_id, SUM(rental_payments.amount) as total_revenue')
                ->pluck('total_revenue', 'section_id');

            $occupiedCounts = Stall::query()
                ->where('status', 'occupied')
                ->groupBy('section_id')
                ->selectRaw('section_id, COUNT(*) as count')
                ->pluck('count', 'section_id');

            $data = [];
            foreach ($sections as $section) {
                $revenue = (float) ($revenueBySectionId[$section->section_id] ?? 0.0);
                $occupiedCount = (int) ($occupiedCounts[$section->section_id] ?? 0);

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
        });
    }

    /**
     * Get revenue and stall occupancy metrics grouped by municipal establishment.
     *
     * @return array<int, array<string, mixed>>
     */
    public function getRevenueByEstablishment(?Carbon $startDate = null, ?Carbon $endDate = null): array
    {
        $v = $this->getCacheVersion();
        $key = "market_analytics_v{$v}_rev_est_".md5(json_encode([
            $startDate?->toDateString(),
            $endDate?->toDateString(),
        ]));

        return Cache::remember($key, self::CACHE_TTL, function () use ($startDate, $endDate) {
            $establishments = Establishment::withCount('stalls')->get();

            $revenueQuery = RentalPayment::query()
                ->join('stall_rentals', 'rental_payments.rental_id', '=', 'stall_rentals.rental_id')
                ->join('stalls', 'stalls.stall_id', '=', 'stall_rentals.stall_id')
                ->where('rental_payments.status', '!=', RentalPaymentStatus::VOIDED)
                ->whereNull('rental_payments.voided_at')
                ->whereNull('stall_rentals.deleted_at');

            if ($startDate && $endDate) {
                $revenueQuery->whereBetween('rental_payments.payment_date', [$startDate->startOfDay(), $endDate->endOfDay()]);
            }

            $revenueByEstId = $revenueQuery
                ->groupBy('stalls.establishment_id')
                ->selectRaw('stalls.establishment_id, SUM(rental_payments.amount) as total_revenue')
                ->pluck('total_revenue', 'establishment_id');

            $stallStatusCounts = Stall::query()
                ->selectRaw('establishment_id,
                    SUM(CASE WHEN status = "occupied" THEN 1 ELSE 0 END) as occupied_count,
                    SUM(CASE WHEN status = "available" THEN 1 ELSE 0 END) as vacant_count,
                    SUM(CASE WHEN status = "maintenance" THEN 1 ELSE 0 END) as maintenance_count')
                ->groupBy('establishment_id')
                ->get()
                ->keyBy('establishment_id');

            $data = [];
            foreach ($establishments as $est) {
                $revenue = (float) ($revenueByEstId[$est->id] ?? 0.0);
                $counts = $stallStatusCounts->get($est->id);
                $occupiedCount = (int) ($counts?->occupied_count ?? 0);
                $vacantCount = (int) ($counts?->vacant_count ?? 0);
                $maintenanceCount = (int) ($counts?->maintenance_count ?? 0);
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
        });
    }

    /**
     * Get overall market stall occupancy metrics.
     *
     * @return array<string, mixed>
     */
    public function getOccupancyMetrics(?string $establishmentName = null): array
    {
        $v = $this->getCacheVersion();
        $key = "market_analytics_v{$v}_occupancy_".($establishmentName ?? 'all');

        return Cache::remember($key, self::CACHE_TTL, function () use ($establishmentName) {
            $stallQuery = Stall::query();

            if ($establishmentName && $establishmentName !== 'all') {
                $stallQuery->whereHas('establishment', fn ($q) => $q->where('name', $establishmentName));
            }

            $metrics = $stallQuery->selectRaw('
                COUNT(*) as total_stalls,
                SUM(CASE WHEN status = "occupied" THEN 1 ELSE 0 END) as occupied_stalls,
                SUM(CASE WHEN status = "available" THEN 1 ELSE 0 END) as vacant_stalls,
                SUM(CASE WHEN status = "maintenance" THEN 1 ELSE 0 END) as maintenance_stalls,
                SUM(CASE WHEN status = "reserved" THEN 1 ELSE 0 END) as reserved_stalls
            ')->first();

            $totalStalls = (int) ($metrics?->total_stalls ?? 0);
            $occupiedStalls = (int) ($metrics?->occupied_stalls ?? 0);
            $vacantStalls = (int) ($metrics?->vacant_stalls ?? 0);
            $maintenanceStalls = (int) ($metrics?->maintenance_stalls ?? 0);
            $reservedStalls = (int) ($metrics?->reserved_stalls ?? 0);

            $occupancyRate = $totalStalls > 0 ? round(($occupiedStalls / $totalStalls) * 100, 1) : 0.0;

            return [
                'total_stalls' => $totalStalls,
                'occupied_stalls' => $occupiedStalls,
                'vacant_stalls' => $vacantStalls,
                'maintenance_stalls' => $maintenanceStalls,
                'reserved_stalls' => $reservedStalls,
                'occupancy_rate' => $occupancyRate,
            ];
        });
    }

    /**
     * Get top delinquent/overdue accounts requiring collection enforcement.
     *
     * @return array<int, array<string, mixed>>
     */
    public function getDelinquentAccounts(int $limit = 10): array
    {
        $v = $this->getCacheVersion();
        $key = "market_analytics_v{$v}_delinquent_{$limit}";

        return Cache::remember($key, self::CACHE_TTL, function () use ($limit) {
            $topRentalIds = RentalBill::query()
                ->whereIn('status', ['overdue', 'partial', 'pending'])
                ->where('due_date', '<', now()->toDateString())
                ->groupBy('rental_id')
                ->selectRaw('rental_id, SUM(amount_due - amount_paid) as total_balance')
                ->orderByDesc('total_balance')
                ->limit($limit)
                ->pluck('rental_id');

            if ($topRentalIds->isEmpty()) {
                return [];
            }

            return RentalBill::with([
                'rental.vendor',
                'rental.stall.section',
                'rental.stall.establishment',
            ])
                ->whereIn('rental_id', $topRentalIds)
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
                ->values()
                ->toArray();
        });
    }

    /**
     * Get recent official collections for quick audit verification.
     *
     * @return array<int, array<string, mixed>>
     */
    public function getRecentCollections(int $limit = 10): array
    {
        $v = $this->getCacheVersion();
        $key = "market_analytics_v{$v}_recent_collections_{$limit}";

        return Cache::remember($key, self::CACHE_TTL, function () use ($limit) {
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
        });
    }
}
