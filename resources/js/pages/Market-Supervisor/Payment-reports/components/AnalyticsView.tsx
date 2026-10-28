import {
    AlertTriangle,
    Building,
    CheckCircle2,
    Clock,
    FileCheck,
    Layers,
    Receipt,
    RotateCcw,
    TrendingUp,
    UserCheck,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { PesoSign } from '@/components/CurrencyIcon';
import { Button } from '@/components/ui/button';
import type {
    AnalyticsProps,
    Period,
    ReferenceData,
    ReportFilters,
} from '../type';
import { formatCompactPHP, formatPercent, formatPHP } from '../utils';

interface AnalyticsViewProps {
    analytics: AnalyticsProps;
    filters: ReportFilters;
    referenceData: ReferenceData;
    onSelectReport?: (reportType: string) => void;
    onFilterChange?: (active: {
        period: Period;
        month: number;
        year: number;
        establishment: string;
        section: string;
    }) => void;
}

function formatEstablishmentLabel(rawName: string): string {
    if (!rawName) return 'Market Building';
    return rawName
        .replace(/[_-]+/g, ' ')
        .replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function AnalyticsView({
    analytics,
    filters,
    referenceData,
    onSelectReport,
    onFilterChange,
}: AnalyticsViewProps) {
    const {
        financialMetrics: initialFinancial,
        monthlyTrend: initialMonthlyTrend,
        revenueBySection: initialRevenueBySection = [],
        occupancyMetrics: initialOccupancy,
        delinquentAccounts: initialDelinquent,
        recentCollections: initialRecentCollections,
        agingOfReceivables: initialAging,
        collectorPerformance: initialCollectors = [],
        clientDataset,
    } = analytics;

    const [period, setPeriod] = useState<Period>('all');
    const [selectedMonth, setSelectedMonth] = useState<number>(
        filters.month || new Date().getMonth() + 1,
    );
    const [selectedYear, setSelectedYear] = useState<number>(
        filters.year || new Date().getFullYear(),
    );
    const [selectedEstablishment, setSelectedEstablishment] = useState<string>(
        filters.establishment || 'all',
    );
    const [selectedSection, setSelectedSection] = useState<string>(
        filters.section || 'all',
    );
    const [selectedAgingBucket, setSelectedAgingBucket] = useState<
        string | null
    >(null);
    const [isChartsReady, setIsChartsReady] = useState(false);

    useEffect(() => {
        const frame = requestAnimationFrame(() => {
            setIsChartsReady(true);
        });
        return () => cancelAnimationFrame(frame);
    }, []);

    useEffect(() => {
        onFilterChange?.({
            period,
            month: selectedMonth,
            year: selectedYear,
            establishment: selectedEstablishment,
            section: selectedSection,
        });
    }, [
        period,
        selectedMonth,
        selectedYear,
        selectedEstablishment,
        selectedSection,
        onFilterChange,
    ]);

    const handleResetFilters = () => {
        setPeriod('all');
        setSelectedMonth(new Date().getMonth() + 1);
        setSelectedYear(new Date().getFullYear());
        setSelectedEstablishment('all');
        setSelectedSection('all');
        setSelectedAgingBucket(null);
    };

    const months = [
        { val: 1, name: 'Jan' },
        { val: 2, name: 'Feb' },
        { val: 3, name: 'Mar' },
        { val: 4, name: 'Apr' },
        { val: 5, name: 'May' },
        { val: 6, name: 'Jun' },
        { val: 7, name: 'Jul' },
        { val: 8, name: 'Aug' },
        { val: 9, name: 'Sep' },
        { val: 10, name: 'Oct' },
        { val: 11, name: 'Nov' },
        { val: 12, name: 'Dec' },
    ];

    const currentYear = new Date().getFullYear();
    const years = [
        currentYear,
        currentYear - 1,
        currentYear - 2,
        currentYear - 3,
    ];

    const periodOptions: { value: Period; label: string }[] = [
        { value: 'all', label: 'All' },
        { value: 'daily', label: 'Today' },
        { value: 'weekly', label: 'Week' },
        { value: 'monthly', label: 'Month' },
        { value: 'yearly', label: 'Year' },
    ];

    const shortBucketLabels: Record<string, string> = {
        days_1_30: '1–30 Days Late',
        days_31_60: '31–60 Days Late',
        days_61_90: '61–90 Days Late',
        over_90: '90+ Days Late',
    };

    // ─── INSTANT IN-MEMORY LOCAL REACT FILTERING (NO URL QUERY PARAMS) ───
    const computed = useMemo(() => {
        if (!clientDataset) {
            return {
                financialMetrics: initialFinancial,
                monthlyTrend: initialMonthlyTrend,
                revenueBySection: initialRevenueBySection,
                occupancyMetrics: initialOccupancy,
                delinquentAccounts: initialDelinquent,
                recentCollections: initialRecentCollections,
                agingOfReceivables: initialAging,
                collectorPerformance: initialCollectors,
            };
        }

        const now = new Date();
        const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

        // Start and end of current week (Monday - Sunday)
        const dayOfWeek = now.getDay() || 7;
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - dayOfWeek + 1);
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);
        const weekStartStr = `${weekStart.getFullYear()}-${String(weekStart.getMonth() + 1).padStart(2, '0')}-${String(weekStart.getDate()).padStart(2, '0')}`;
        const weekEndStr = `${weekEnd.getFullYear()}-${String(weekEnd.getMonth() + 1).padStart(2, '0')}-${String(weekEnd.getDate()).padStart(2, '0')}`;

        const monthPrefix = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}`;
        const yearPrefix = `${selectedYear}-`;

        const matchesDate = (dateStr: string): boolean => {
            if (!dateStr) return false;
            if (period === 'all') return true;
            if (period === 'daily') return dateStr === todayStr;
            if (period === 'weekly')
                return dateStr >= weekStartStr && dateStr <= weekEndStr;
            if (period === 'monthly') return dateStr.startsWith(monthPrefix);
            if (period === 'yearly') return dateStr.startsWith(yearPrefix);
            return true;
        };

        const matchesLocation = (item: {
            establishment_name?: string;
            section_name?: string;
        }): boolean => {
            if (
                selectedEstablishment !== 'all' &&
                item.establishment_name !== selectedEstablishment
            ) {
                return false;
            }
            if (
                selectedSection !== 'all' &&
                item.section_name !== selectedSection
            ) {
                return false;
            }
            return true;
        };

        // 1. Occupancy Metrics
        const filteredStalls = clientDataset.stalls.filter(matchesLocation);
        const totalStalls = filteredStalls.length;
        const occupiedStalls = filteredStalls.filter(
            (s) => s.status === 'occupied',
        ).length;
        const vacantStalls = filteredStalls.filter(
            (s) => s.status === 'available',
        ).length;
        const maintenanceStalls = filteredStalls.filter(
            (s) => s.status === 'maintenance',
        ).length;
        const reservedStalls = filteredStalls.filter(
            (s) => s.status === 'reserved',
        ).length;
        const occupancyRate =
            totalStalls > 0
                ? Math.round((occupiedStalls / totalStalls) * 1000) / 10
                : 0;

        const occupancyMetrics = {
            total_stalls: totalStalls,
            occupied_stalls: occupiedStalls,
            vacant_stalls: vacantStalls,
            maintenance_stalls: maintenanceStalls,
            reserved_stalls: reservedStalls,
            occupancy_rate: occupancyRate,
        };

        // 2. Payments & Bills in Period + Location
        const filteredPayments = clientDataset.payments.filter(
            (p) => matchesLocation(p) && matchesDate(p.payment_date),
        );
        const filteredBills = clientDataset.bills.filter(
            (b) =>
                matchesLocation(b) &&
                matchesDate(b.billing_date || b.due_date),
        );
        const overdueBills = clientDataset.bills.filter(
            (b) => b.is_overdue && matchesLocation(b),
        );

        const totalCollected = filteredPayments.reduce(
            (sum, p) => sum + p.amount,
            0,
        );
        const totalBilled = filteredBills.reduce(
            (sum, b) => sum + b.amount_due,
            0,
        );
        const totalOutstanding = filteredBills
            .filter((b) =>
                ['pending', 'partial', 'overdue'].includes(b.status),
            )
            .reduce((sum, b) => sum + b.balance, 0);
        const totalOverdue = overdueBills.reduce(
            (sum, b) => sum + b.balance,
            0,
        );
        const overdueRentalIds = new Set(overdueBills.map((b) => b.rental_id));
        const collectionRate =
            totalBilled > 0
                ? Math.min(
                      100,
                      Math.round((totalCollected / totalBilled) * 1000) / 10,
                  )
                : 0;

        const financialMetrics = {
            ...initialFinancial,
            total_collected: totalCollected,
            completed_transactions_count: filteredPayments.length,
            total_billed: totalBilled,
            total_outstanding: totalOutstanding,
            total_overdue: totalOverdue,
            overdue_accounts_count: overdueRentalIds.size,
            collection_rate: collectionRate,
        };

        // 3. Monthly Trend for selectedYear (filtered by location)
        const monthShortNames = [
            'Jan',
            'Feb',
            'Mar',
            'Apr',
            'May',
            'Jun',
            'Jul',
            'Aug',
            'Sep',
            'Oct',
            'Nov',
            'Dec',
        ];
        const monthlyTrend = monthShortNames.map((label, idx) => {
            const mNum = idx + 1;
            const prefix = `${selectedYear}-${String(mNum).padStart(2, '0')}`;
            const mCollected = clientDataset.payments
                .filter(
                    (p) =>
                        matchesLocation(p) &&
                        p.payment_date.startsWith(prefix),
                )
                .reduce((sum, p) => sum + p.amount, 0);
            const mBilled = clientDataset.bills
                .filter(
                    (b) =>
                        matchesLocation(b) &&
                        (b.billing_date || b.due_date).startsWith(prefix),
                )
                .reduce((sum, b) => sum + b.amount_due, 0);

            return {
                label,
                month_num: mNum,
                revenue: mCollected,
                collected: mCollected,
                billed: mBilled,
                balance: Math.max(0, mBilled - mCollected),
            };
        });

        // 4. Aging of Receivables (filtered by location)
        const bucketCodes: Array<
            'days_1_30' | 'days_31_60' | 'days_61_90' | 'over_90'
        > = ['days_1_30', 'days_31_60', 'days_61_90', 'over_90'];
        const buckets = bucketCodes.map((code) => {
            const bBills = overdueBills.filter((b) => b.aging_bucket === code);
            const bAmount = bBills.reduce((sum, b) => sum + b.balance, 0);
            const bVendors = new Set(bBills.map((b) => b.rental_id)).size;
            return {
                code,
                label: shortBucketLabels[code],
                sublabel: '',
                amount: bAmount,
                accounts_count: bVendors,
                percent_of_total:
                    totalOverdue > 0
                        ? Math.round((bAmount / totalOverdue) * 1000) / 10
                        : 0,
                severity: (code === 'over_90'
                    ? 'critical'
                    : code === 'days_61_90'
                      ? 'high'
                      : code === 'days_31_60'
                        ? 'medium'
                        : 'low') as 'low' | 'medium' | 'high' | 'critical',
            };
        });

        const agingOfReceivables = {
            total_arrears: totalOverdue,
            critical_default_count:
                buckets.find((b) => b.code === 'over_90')?.accounts_count ?? 0,
            buckets,
        };

        // 5. Delinquent Accounts Watchlist
        const delinquentMap = new Map<
            number,
            {
                rental_id: number;
                vendor_id: number;
                vendor_name: string;
                contact_number: string;
                stall_number: string;
                section_name: string;
                establishment_name: string;
                overdue_bills_count: number;
                oldest_due_date: string;
                days_overdue: number;
                aging_bucket:
                    | 'days_1_30'
                    | 'days_31_60'
                    | 'days_61_90'
                    | 'over_90';
                total_overdue_amount: number;
            }
        >();

        for (const b of overdueBills) {
            const existing = delinquentMap.get(b.rental_id);
            if (!existing) {
                delinquentMap.set(b.rental_id, {
                    rental_id: b.rental_id,
                    vendor_id: b.rental_id,
                    vendor_name: b.vendor_name,
                    contact_number: '',
                    stall_number: b.stall_number,
                    section_name: b.section_name,
                    establishment_name: b.establishment_name,
                    overdue_bills_count: 1,
                    oldest_due_date: b.due_date,
                    days_overdue: b.days_overdue,
                    aging_bucket: b.aging_bucket,
                    total_overdue_amount: b.balance,
                });
            } else {
                existing.overdue_bills_count += 1;
                existing.total_overdue_amount += b.balance;
                if (b.days_overdue > existing.days_overdue) {
                    existing.days_overdue = b.days_overdue;
                    existing.oldest_due_date = b.due_date;
                    existing.aging_bucket = b.aging_bucket;
                }
            }
        }

        const delinquentAccounts = Array.from(delinquentMap.values()).sort(
            (a, b) => b.total_overdue_amount - a.total_overdue_amount,
        );

        // 6. Recent Collections
        const recentCollections = filteredPayments.slice(0, 8).map((p) => ({
            payment_id: p.payment_id,
            or_number: p.or_number,
            payment_tracking_number: p.or_number,
            vendor_name: p.vendor_name,
            stall_number: p.stall_number,
            amount: p.amount,
            payment_method: p.payment_method,
            payment_date: p.payment_date_label,
            collector_name: p.collector_name,
        }));

        // 7. Revenue by Section (respects period & establishment filter)
        const revenueBySection = referenceData.sections
            .map((sec) => {
                const secStalls = clientDataset.stalls.filter(
                    (s) =>
                        s.section_name === sec.section_name &&
                        (selectedEstablishment === 'all' ||
                            s.establishment_name === selectedEstablishment),
                );
                const secTotal = secStalls.length;
                const secOccupied = secStalls.filter(
                    (s) => s.status === 'occupied',
                ).length;
                const secRev = clientDataset.payments
                    .filter(
                        (p) =>
                            p.section_name === sec.section_name &&
                            (selectedEstablishment === 'all' ||
                                p.establishment_name ===
                                    selectedEstablishment) &&
                            matchesDate(p.payment_date),
                    )
                    .reduce((sum, p) => sum + p.amount, 0);

                return {
                    section_id: sec.section_id,
                    section_name: sec.section_name,
                    revenue: secRev,
                    total_stalls: secTotal,
                    occupied_stalls: secOccupied,
                    occupancy_rate:
                        secTotal > 0
                            ? Math.round((secOccupied / secTotal) * 1000) / 10
                            : 0,
                };
            })
            .filter((sec) => sec.total_stalls > 0 || sec.revenue > 0)
            .sort((a, b) => b.revenue - a.revenue);

        // 8. Collector Performance
        const collectorMap = new Map<
            number,
            {
                user_id: number;
                collector_name: string;
                position: string;
                total_collected: number;
                cash_collected: number;
                digital_collected: number;
                transactions_count: number;
                voided_count: number;
                share_percent: number;
            }
        >();

        for (const p of filteredPayments) {
            const uid = p.collector_user_id || 0;
            const existing = collectorMap.get(uid);
            if (!existing) {
                collectorMap.set(uid, {
                    user_id: uid,
                    collector_name: p.collector_name,
                    position: p.collector_position,
                    total_collected: p.amount,
                    cash_collected: p.amount,
                    digital_collected: 0,
                    transactions_count: 1,
                    voided_count: 0,
                    share_percent: 0,
                });
            } else {
                existing.total_collected += p.amount;
                existing.transactions_count += 1;
            }
        }

        const collectorPerformance = Array.from(collectorMap.values())
            .map((c) => ({
                ...c,
                share_percent:
                    totalCollected > 0
                        ? Math.round(
                              (c.total_collected / totalCollected) * 1000,
                          ) / 10
                        : 0,
            }))
            .sort((a, b) => b.total_collected - a.total_collected);

        return {
            financialMetrics,
            monthlyTrend,
            revenueBySection,
            occupancyMetrics,
            delinquentAccounts,
            recentCollections,
            agingOfReceivables,
            collectorPerformance,
        };
    }, [
        clientDataset,
        period,
        selectedMonth,
        selectedYear,
        selectedEstablishment,
        selectedSection,
        initialFinancial,
        initialMonthlyTrend,
        initialRevenueBySection,
        initialOccupancy,
        initialDelinquent,
        initialRecentCollections,
        initialAging,
        initialCollectors,
        referenceData.sections,
    ]);

    const {
        financialMetrics,
        monthlyTrend,
        revenueBySection,
        occupancyMetrics,
        delinquentAccounts,
        recentCollections,
        agingOfReceivables,
        collectorPerformance,
    } = computed;

    const occupancyPieData = [
        {
            name: 'Occupied',
            value: occupancyMetrics.occupied_stalls,
            color: '#1d4ed8',
        },
        {
            name: 'Vacant',
            value: occupancyMetrics.vacant_stalls,
            color: '#059669',
        },
        {
            name: 'Repair',
            value: occupancyMetrics.maintenance_stalls,
            color: '#d97706',
        },
        {
            name: 'Reserved',
            value: occupancyMetrics.reserved_stalls,
            color: '#7c3aed',
        },
    ].filter((item) => item.value > 0);

    return (
        <div className="space-y-2.5 sm:space-y-3 pb-8">
            {/* ─── 1. COMPACT FILTER BAR (LOCAL REACT STATE — NO URL PARAMS) ─ */}
            <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 shadow-2xs flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                    <div
                        role="group"
                        aria-label="Analytics Time Period"
                        className="inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                    >
                        {periodOptions.map((opt) => (
                            <button
                                key={opt.value}
                                type="button"
                                onClick={() => setPeriod(opt.value)}
                                className={`px-2.5 py-1 text-xs rounded-md transition-all cursor-pointer whitespace-nowrap ${
                                    period === opt.value
                                        ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 font-bold shadow-2xs'
                                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'
                                }`}
                            >
                                {opt.label}
                            </button>
                        ))}
                    </div>

                    {period === 'monthly' && (
                        <select
                            id="analytics_month_select"
                            aria-label="Analytics Month"
                            value={selectedMonth}
                            onChange={(e) =>
                                setSelectedMonth(Number(e.target.value))
                            }
                            className="h-8 text-xs font-medium px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
                        >
                            {months.map((m) => (
                                <option key={m.val} value={m.val}>
                                    {m.name}
                                </option>
                            ))}
                        </select>
                    )}

                    {(period === 'monthly' || period === 'yearly') && (
                        <select
                            id="analytics_year_select"
                            aria-label="Analytics Year"
                            value={selectedYear}
                            onChange={(e) =>
                                setSelectedYear(Number(e.target.value))
                            }
                            className="h-8 text-xs font-medium px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
                        >
                            {years.map((y) => (
                                <option key={y} value={y}>
                                    {y}
                                </option>
                            ))}
                        </select>
                    )}

                    <select
                        id="analytics_establishment_select"
                        aria-label="Analytics Establishment"
                        value={selectedEstablishment}
                        onChange={(e) => {
                            const nextEst = e.target.value;
                            setSelectedEstablishment(nextEst);
                            if (
                                nextEst.toLowerCase().replace(/\s+/g, '_') !==
                                'public_market'
                            ) {
                                setSelectedSection('all');
                            }
                        }}
                        className="h-8 text-xs font-medium px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 max-w-[160px] truncate cursor-pointer"
                    >
                        <option value="all">All Buildings</option>
                        {referenceData.establishments.map((est) => (
                            <option key={est} value={est}>
                                {formatEstablishmentLabel(est)}
                            </option>
                        ))}
                    </select>

                    {selectedEstablishment
                        .toLowerCase()
                        .replace(/\s+/g, '_') === 'public_market' && (
                        <select
                            id="analytics_section_select"
                            aria-label="Analytics Section"
                            value={selectedSection}
                            onChange={(e) => setSelectedSection(e.target.value)}
                            className="h-8 text-xs font-medium px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 max-w-[160px] truncate cursor-pointer"
                        >
                            <option value="all">All Sections</option>
                            {referenceData.sections.map((s) => (
                                <option
                                    key={s.section_id}
                                    value={s.section_name}
                                >
                                    {s.section_name}
                                </option>
                            ))}
                        </select>
                    )}
                </div>

                <Button
                    type="button"
                    variant="outline"
                    onClick={handleResetFilters}
                    className="h-8 px-2.5 text-xs font-semibold gap-1 cursor-pointer"
                >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset</span>
                </Button>
            </div>

            {/* ─── 2. 4 COMPACT METRIC CARDS (MATCHING DASHBOARD METRICS.TSX) ─ */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-2.5">
                {/* Card 1: Money Collected */}
                <div className="relative bg-emerald-100/70 dark:bg-emerald-950/40 border border-emerald-300/60 dark:border-emerald-800/50 rounded-xl p-2.5 sm:p-3 shadow-xs overflow-hidden group">
                    <div className="absolute top-0 left-0 w-full h-1 bg-emerald-600" />
                    <PesoSign className="absolute top-4 -right-2 w-12 sm:w-14 h-12 sm:h-14 text-emerald-500 opacity-10 pointer-events-none" />

                    <div className="relative z-10 flex items-start space-x-2 sm:space-x-2.5">
                        <PesoSign className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <div className="flex-1 min-w-0">
                            <p className="text-[10px] sm:text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 uppercase tracking-wide truncate">
                                Money Collected
                            </p>
                            <p className="text-base sm:text-xl font-bold text-emerald-950 dark:text-emerald-100 mt-0.5 truncate">
                                {formatPHP(financialMetrics.total_collected)}
                            </p>
                            <p className="text-[10px] sm:text-[11px] text-emerald-800/80 dark:text-emerald-400 mt-0.5 truncate">
                                {financialMetrics.completed_transactions_count}{' '}
                                Official Receipts
                            </p>
                        </div>
                    </div>
                </div>

                {/* Card 2: Expected Rent */}
                <div className="relative bg-blue-100/80 dark:bg-blue-950/40 border border-blue-300/60 dark:border-blue-800/50 rounded-xl p-2.5 sm:p-3 shadow-xs overflow-hidden group">
                    <div className="absolute top-0 left-0 w-full h-1 bg-blue-600" />
                    <FileCheck className="absolute top-4 -right-2 w-12 sm:w-14 h-12 sm:h-14 text-blue-500 opacity-10 pointer-events-none" />

                    <div className="relative z-10 flex items-start space-x-2 sm:space-x-2.5">
                        <FileCheck className="w-5 h-5 sm:w-6 sm:h-6 text-blue-700 dark:text-blue-400 shrink-0 mt-0.5" />
                        <div className="flex-1 min-w-0">
                            <p className="text-[10px] sm:text-[11px] font-semibold text-blue-800 dark:text-blue-300 uppercase tracking-wide truncate">
                                Expected Rent
                            </p>
                            <p className="text-base sm:text-xl font-bold text-blue-950 dark:text-blue-100 mt-0.5 truncate">
                                {formatPHP(financialMetrics.total_billed)}
                            </p>
                            <p className="text-[10px] sm:text-[11px] text-blue-800/80 dark:text-blue-400 mt-0.5 truncate">
                                {formatPercent(
                                    financialMetrics.collection_rate,
                                )}{' '}
                                paid •{' '}
                                {formatPHP(financialMetrics.total_outstanding)}{' '}
                                unpaid
                            </p>
                        </div>
                    </div>
                </div>

                {/* Card 3: Overdue Rent */}
                <div className="relative bg-rose-100/70 dark:bg-rose-950/40 border border-rose-300/60 dark:border-rose-800/50 rounded-xl p-2.5 sm:p-3 shadow-xs overflow-hidden group">
                    <div className="absolute top-0 left-0 w-full h-1 bg-rose-600" />
                    <AlertTriangle className="absolute top-4 -right-2 w-12 sm:w-14 h-12 sm:h-14 text-rose-500 opacity-10 pointer-events-none" />

                    <div className="relative z-10 flex items-start space-x-2 sm:space-x-2.5">
                        <AlertTriangle className="w-5 h-5 sm:w-6 sm:h-6 text-rose-700 dark:text-rose-400 shrink-0 mt-0.5" />
                        <div className="flex-1 min-w-0">
                            <p className="text-[10px] sm:text-[11px] font-semibold text-rose-800 dark:text-rose-300 uppercase tracking-wide truncate">
                                Overdue Rent
                            </p>
                            <p className="text-base sm:text-xl font-bold text-rose-950 dark:text-rose-100 mt-0.5 truncate">
                                {formatPHP(financialMetrics.total_overdue)}
                            </p>
                            <p className="text-[10px] sm:text-[11px] text-rose-800/80 dark:text-rose-400 mt-0.5 truncate">
                                {financialMetrics.overdue_accounts_count}{' '}
                                vendors behind
                            </p>
                        </div>
                    </div>
                </div>

                {/* Card 4: Occupied Stalls */}
                <div className="relative bg-indigo-100/70 dark:bg-indigo-950/40 border border-indigo-300/60 dark:border-indigo-800/50 rounded-xl p-2.5 sm:p-3 shadow-xs overflow-hidden group">
                    <div className="absolute top-0 left-0 w-full h-1 bg-indigo-600" />
                    <Building className="absolute top-4 -right-2 w-12 sm:w-14 h-12 sm:h-14 text-indigo-500 opacity-10 pointer-events-none" />

                    <div className="relative z-10 flex items-start space-x-2 sm:space-x-2.5">
                        <Building className="w-5 h-5 sm:w-6 sm:h-6 text-indigo-700 dark:text-indigo-400 shrink-0 mt-0.5" />
                        <div className="flex-1 min-w-0">
                            <p className="text-[10px] sm:text-[11px] font-semibold text-indigo-800 dark:text-indigo-300 uppercase tracking-wide truncate">
                                Occupied Stalls
                            </p>
                            <p className="text-base sm:text-xl font-bold text-indigo-950 dark:text-indigo-100 mt-0.5 truncate">
                                {occupancyMetrics.occupied_stalls} /{' '}
                                {occupancyMetrics.total_stalls} (
                                {formatPercent(occupancyMetrics.occupancy_rate)}
                                )
                            </p>
                            <p className="text-[10px] sm:text-[11px] text-indigo-800/80 dark:text-indigo-400 mt-0.5 truncate">
                                {occupancyMetrics.vacant_stalls} empty stalls
                                available
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* ─── 3. CHARTS ROW: MONTHLY COLLECTED & STALL STATUS ─────────── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-2.5 sm:gap-3">
                {/* Left: Monthly Collected vs Expected */}
                <div className="lg:col-span-2 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-4 shadow-2xs">
                    <div className="flex items-center justify-between gap-2 mb-3">
                        <div className="flex items-center gap-2 min-w-0">
                            <TrendingUp className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                            <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                                Monthly Collected vs. Expected Rent (
                                {selectedYear})
                            </h4>
                        </div>
                        <div className="flex items-center gap-3 text-[11px] shrink-0">
                            <span className="flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300">
                                <span className="w-2.5 h-2.5 rounded-xs bg-blue-600" />
                                Collected
                            </span>
                            <span className="flex items-center gap-1 font-medium text-slate-500 dark:text-slate-400">
                                <span className="w-2.5 h-2.5 rounded-xs bg-slate-300 dark:bg-slate-600" />
                                Expected
                            </span>
                        </div>
                    </div>

                    <div className="h-56 sm:h-60 w-full">
                        {isChartsReady ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    data={monthlyTrend}
                                    margin={{
                                        top: 5,
                                        right: 5,
                                        left: -10,
                                        bottom: 0,
                                    }}
                                >
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        vertical={false}
                                        stroke="#cbd5e1"
                                        opacity={0.5}
                                    />
                                    <XAxis
                                        dataKey="label"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{
                                            fontSize: 11,
                                            fill: '#475569',
                                            fontWeight: 600,
                                        }}
                                    />
                                    <YAxis
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{
                                            fontSize: 11,
                                            fill: '#475569',
                                            fontWeight: 600,
                                        }}
                                        tickFormatter={(v) =>
                                            formatCompactPHP(v)
                                        }
                                    />
                                    <Tooltip
                                        formatter={(v: any, name: any) => [
                                            formatPHP(v),
                                            name === 'collected'
                                                ? 'Collected'
                                                : 'Expected Rent',
                                        ]}
                                        contentStyle={{
                                            backgroundColor: '#0f172a',
                                            borderColor: '#334155',
                                            borderRadius: '8px',
                                            color: '#fff',
                                            fontSize: '12px',
                                            fontWeight: 600,
                                        }}
                                    />
                                    <Bar
                                        dataKey="billed"
                                        fill="#cbd5e1"
                                        radius={[4, 4, 0, 0]}
                                        maxBarSize={28}
                                    />
                                    <Bar
                                        dataKey="collected"
                                        fill="#1d4ed8"
                                        radius={[4, 4, 0, 0]}
                                        maxBarSize={28}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="w-full h-full rounded-lg bg-slate-100 dark:bg-slate-800/40 animate-pulse" />
                        )}
                    </div>
                </div>

                {/* Right: Stall Status Donut */}
                <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-4 shadow-2xs flex flex-col justify-between">
                    <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                            <Building className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                                Stall Status
                            </h4>
                        </div>
                        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">
                            {occupancyMetrics.total_stalls} Total
                        </span>
                    </div>

                    <div className="h-40 w-full my-auto relative flex items-center justify-center">
                        {isChartsReady ? (
                            <>
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={occupancyPieData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={46}
                                            outerRadius={64}
                                            paddingAngle={3}
                                            dataKey="value"
                                        >
                                            {occupancyPieData.map(
                                                (entry, index) => (
                                                    <Cell
                                                        key={`cell-${index}`}
                                                        fill={entry.color}
                                                    />
                                                ),
                                            )}
                                        </Pie>
                                        <Tooltip
                                            formatter={(v: any) => [
                                                `${v} Stalls`,
                                                'Count',
                                            ]}
                                            contentStyle={{
                                                backgroundColor: '#0f172a',
                                                borderColor: '#334155',
                                                borderRadius: '8px',
                                                color: '#fff',
                                                fontSize: '12px',
                                                fontWeight: 600,
                                            }}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                    <span className="text-xl font-black text-slate-900 dark:text-slate-50">
                                        {formatPercent(
                                            occupancyMetrics.occupancy_rate,
                                        )}
                                    </span>
                                    <span className="text-[10px] uppercase text-slate-500 dark:text-slate-400 font-bold">
                                        Occupied
                                    </span>
                                </div>
                            </>
                        ) : (
                            <div className="w-28 h-28 rounded-full border-4 border-slate-200 animate-pulse" />
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 pt-2.5 border-t border-slate-100 dark:border-slate-800 text-[11px]">
                        {occupancyPieData.map((item) => (
                            <div
                                key={item.name}
                                className="flex items-center justify-between px-2 py-1 rounded bg-slate-50 dark:bg-slate-800/50 truncate"
                            >
                                <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 truncate">
                                    <span
                                        className="w-2 h-2 rounded-full shrink-0"
                                        style={{ backgroundColor: item.color }}
                                    />
                                    {item.name}
                                </span>
                                <strong className="text-slate-900 dark:text-slate-100 font-bold ml-1">
                                    {item.value}
                                </strong>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* ─── 4. OVERDUE BY DAYS LATE (COMPACT 4-BOX STRIP) ────────────── */}
            {agingOfReceivables && (
                <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-4 shadow-2xs space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                            <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                                Overdue Rent by Days Late
                            </h4>
                            <span className="hidden sm:inline text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                (Click a box to filter unpaid vendors below)
                            </span>
                        </div>
                        <span className="text-xs font-bold text-rose-700 dark:text-rose-400 whitespace-nowrap">
                            Total: {formatPHP(agingOfReceivables.total_arrears)}
                        </span>
                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-2.5">
                        {agingOfReceivables.buckets.map((b) => {
                            const isSelected = selectedAgingBucket === b.code;
                            const style =
                                b.code === 'over_90'
                                    ? 'border-rose-200 dark:border-rose-800/70 bg-rose-50/70 dark:bg-rose-950/30 text-rose-950 dark:text-rose-200'
                                    : b.code === 'days_61_90'
                                      ? 'border-amber-200 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/30 text-amber-950 dark:text-amber-200'
                                      : b.code === 'days_31_60'
                                        ? 'border-yellow-200 dark:border-yellow-800/70 bg-yellow-50/70 dark:bg-yellow-950/30 text-yellow-950 dark:text-yellow-200'
                                        : 'border-blue-200 dark:border-blue-800/70 bg-blue-50/70 dark:bg-blue-950/30 text-blue-950 dark:text-blue-200';

                            return (
                                <button
                                    key={b.code}
                                    type="button"
                                    onClick={() =>
                                        setSelectedAgingBucket(
                                            isSelected ? null : b.code,
                                        )
                                    }
                                    className={`text-left rounded-lg border p-2.5 sm:p-3 transition-all cursor-pointer ${style} ${
                                        isSelected
                                            ? 'ring-2 ring-blue-600 dark:ring-blue-400'
                                            : 'hover:opacity-90'
                                    }`}
                                >
                                    <div className="flex items-center justify-between gap-1">
                                        <span className="text-[11px] font-bold uppercase tracking-wide truncate">
                                            {shortBucketLabels[b.code] ||
                                                b.label}
                                        </span>
                                        <span className="text-[10px] font-semibold opacity-80 whitespace-nowrap">
                                            {b.accounts_count} vendors
                                        </span>
                                    </div>
                                    <p className="text-sm sm:text-base font-bold mt-1 truncate">
                                        {formatPHP(b.amount)}
                                    </p>
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* ─── 5. UNPAID VENDORS & RECENT PAYMENTS TABLES ──────────────── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5 sm:gap-3">
                {/* Left: Vendors with Unpaid Rent */}
                <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-4 shadow-2xs">
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                        <div className="flex items-center gap-2 min-w-0">
                            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                            <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                                Vendors with Unpaid Rent
                            </h4>
                            {selectedAgingBucket && (
                                <button
                                    type="button"
                                    onClick={() => setSelectedAgingBucket(null)}
                                    className="px-1.5 py-0.5 rounded bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300 text-[10px] font-bold whitespace-nowrap cursor-pointer"
                                >
                                    {shortBucketLabels[selectedAgingBucket]} ×
                                </button>
                            )}
                        </div>
                    </div>

                    {(() => {
                        const filteredDelinquent = selectedAgingBucket
                            ? delinquentAccounts.filter((acc) => {
                                  const bucket =
                                      acc.aging_bucket ||
                                      (acc.days_overdue <= 30
                                          ? 'days_1_30'
                                          : acc.days_overdue <= 60
                                            ? 'days_31_60'
                                            : acc.days_overdue <= 90
                                              ? 'days_61_90'
                                              : 'over_90');
                                  return bucket === selectedAgingBucket;
                              })
                            : delinquentAccounts;

                        if (filteredDelinquent.length === 0) {
                            return (
                                <div className="p-5 text-center text-xs text-slate-500 bg-slate-50 dark:bg-slate-800/40 rounded-lg">
                                    <CheckCircle2 className="w-6 h-6 text-emerald-600 mx-auto mb-1" />
                                    No overdue vendors found.
                                </div>
                            );
                        }

                        return (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs">
                                    <thead>
                                        <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold text-[11px]">
                                            <th className="pb-2">Vendor</th>
                                            <th className="pb-2">Days Late</th>
                                            <th className="pb-2 text-right">
                                                Amount Unpaid
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                                        {filteredDelinquent
                                            .slice(0, 5)
                                            .map((acc, i) => (
                                                <tr
                                                    key={acc.rental_id || i}
                                                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                                                >
                                                    <td className="py-2 pr-2">
                                                        <div className="font-semibold text-slate-900 dark:text-slate-100 truncate max-w-[160px]">
                                                            {acc.vendor_name}
                                                        </div>
                                                        <div className="text-[11px] text-slate-500 truncate max-w-[160px]">
                                                            Stall{' '}
                                                            {acc.stall_number} •{' '}
                                                            {acc.section_name}
                                                        </div>
                                                    </td>
                                                    <td className="py-2 whitespace-nowrap">
                                                        <span className="px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 text-[11px] font-semibold">
                                                            {acc.days_overdue}d
                                                            ({acc.overdue_bills_count})
                                                        </span>
                                                    </td>
                                                    <td className="py-2 text-right font-bold text-rose-700 dark:text-rose-400 whitespace-nowrap">
                                                        {formatPHP(
                                                            acc.total_overdue_amount,
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                    </tbody>
                                </table>
                            </div>
                        );
                    })()}
                </div>

                {/* Right: Recent Payments (OR) */}
                <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-4 shadow-2xs">
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                        <div className="flex items-center gap-2 min-w-0">
                            <Receipt className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                            <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                                Latest Payments (Official Receipts)
                            </h4>
                        </div>
                    </div>

                    {recentCollections.length === 0 ? (
                        <div className="p-5 text-center text-xs text-slate-500 bg-slate-50 dark:bg-slate-800/40 rounded-lg">
                            <Clock className="w-6 h-6 text-slate-400 mx-auto mb-1" />
                            No payments recorded in this period.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead>
                                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold text-[11px]">
                                        <th className="pb-2">OR #</th>
                                        <th className="pb-2">Vendor</th>
                                        <th className="pb-2 text-right">
                                            Paid
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                                    {recentCollections
                                        .slice(0, 5)
                                        .map((pay) => (
                                            <tr
                                                key={pay.payment_id}
                                                className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                                            >
                                                <td className="py-2 pr-2 whitespace-nowrap">
                                                    <div className="font-mono font-bold text-blue-700 dark:text-blue-400">
                                                        {pay.or_number}
                                                    </div>
                                                    <div className="text-[10px] text-slate-500">
                                                        {pay.payment_date}
                                                    </div>
                                                </td>
                                                <td className="py-2 pr-2">
                                                    <div className="font-semibold text-slate-900 dark:text-slate-100 truncate max-w-[160px]">
                                                        {pay.vendor_name}
                                                    </div>
                                                    <div className="text-[11px] text-slate-500 truncate max-w-[160px]">
                                                        Stall {pay.stall_number}{' '}
                                                        • {pay.payment_method}
                                                    </div>
                                                </td>
                                                <td className="py-2 text-right font-bold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                                                    {formatPHP(pay.amount)}
                                                </td>
                                            </tr>
                                        ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* ─── 6. SECTIONS & COLLECTORS SUMMARY ────────────────────────── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5 sm:gap-3">
                {/* Left: Market Sections */}
                <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-4 shadow-2xs">
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                        <div className="flex items-center gap-2 min-w-0">
                            <Layers className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                                Collections by Market Section
                            </h4>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead>
                                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold text-[11px]">
                                    <th className="pb-2">Section</th>
                                    <th className="pb-2">Occupied</th>
                                    <th className="pb-2 text-right">
                                        Collected
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                                {revenueBySection.map((sec) => (
                                    <tr
                                        key={sec.section_id}
                                        onClick={() =>
                                            setSelectedSection(
                                                selectedSection ===
                                                    sec.section_name
                                                    ? 'all'
                                                    : sec.section_name,
                                            )
                                        }
                                        className={`cursor-pointer ${
                                            selectedSection === sec.section_name
                                                ? 'bg-blue-50/70 dark:bg-blue-950/30'
                                                : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40'
                                        }`}
                                    >
                                        <td className="py-2 pr-2 font-semibold text-slate-900 dark:text-slate-100 truncate max-w-[160px]">
                                            {sec.section_name}
                                        </td>
                                        <td className="py-2 whitespace-nowrap text-slate-600 dark:text-slate-300">
                                            {sec.occupied_stalls} /{' '}
                                            {sec.total_stalls} (
                                            {formatPercent(sec.occupancy_rate)})
                                        </td>
                                        <td className="py-2 text-right font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                                            {formatPHP(sec.revenue)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Right: Collectors (RCC) */}
                <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-4 shadow-2xs">
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                        <div className="flex items-center gap-2 min-w-0">
                            <UserCheck className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                            <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                                Collections by Collector (RCC)
                            </h4>
                        </div>
                    </div>

                    {collectorPerformance.length === 0 ? (
                        <div className="p-5 text-center text-xs text-slate-500 bg-slate-50 dark:bg-slate-800/40 rounded-lg">
                            No collector payments in this period.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead>
                                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold text-[11px]">
                                        <th className="pb-2">Collector</th>
                                        <th className="pb-2">Receipts</th>
                                        <th className="pb-2 text-right">
                                            Collected
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                                    {collectorPerformance.map((col) => (
                                        <tr
                                            key={col.user_id}
                                            className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                                        >
                                            <td className="py-2 pr-2">
                                                <div className="font-semibold text-slate-900 dark:text-slate-100 truncate max-w-[160px]">
                                                    {col.collector_name}
                                                </div>
                                                <div className="text-[11px] text-slate-500 truncate max-w-[160px]">
                                                    {col.position}
                                                </div>
                                            </td>
                                            <td className="py-2 whitespace-nowrap text-slate-700 dark:text-slate-300">
                                                {col.transactions_count} ORs
                                            </td>
                                            <td className="py-2 text-right font-bold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                                                {formatPHP(col.total_collected)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
