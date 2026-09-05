import {
    AlertTriangle,
    ArrowDownRight,
    ArrowUpRight,
    Building2,
    CheckCircle2,
    ChevronRight,
    CircleDollarSign,
    Clock,
    FileText,
    Receipt,
    ShieldAlert,
    TrendingUp,
} from 'lucide-react';
import { useEffect, useState } from 'react';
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
import type { AnalyticsProps } from '../type';
import { formatCompactPHP, formatPercent, formatPHP } from '../utils';

interface AnalyticsViewProps {
    analytics: AnalyticsProps;
    onSelectReport?: (reportType: string) => void;
}

export default function AnalyticsView({
    analytics,
    onSelectReport,
}: AnalyticsViewProps) {
    const {
        financialMetrics,
        monthlyTrend,
        revenueByEstablishment = [],
        occupancyMetrics,
        delinquentAccounts,
        recentCollections,
    } = analytics;

    const [isChartsReady, setIsChartsReady] = useState(false);

    useEffect(() => {
        // Defer mounting heavy recharts until the primary DOM and cards paint
        const frame = requestAnimationFrame(() => {
            setIsChartsReady(true);
        });
        return () => cancelAnimationFrame(frame);
    }, []);

    // Data for Occupancy Donut
    const occupancyPieData = [
        {
            name: 'Occupied',
            value: occupancyMetrics.occupied_stalls,
            color: '#2563eb', // blue-600
        },
        {
            name: 'Available / Vacant',
            value: occupancyMetrics.vacant_stalls,
            color: '#10b981', // emerald-500
        },
        {
            name: 'Under Maintenance',
            value: occupancyMetrics.maintenance_stalls,
            color: '#f59e0b', // amber-500
        },
        {
            name: 'Reserved',
            value: occupancyMetrics.reserved_stalls,
            color: '#8b5cf6', // purple-500
        },
    ].filter((item) => item.value > 0);

    return (
        <div className="space-y-4 sm:space-y-5 pb-8 sm:pb-12">
            {/* ─── 1. TOP EXECUTIVE KPI CARDS (4-GRID) ──────────────────────── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                {/* Card 1: Total Revenue Collected */}
                <div className="rounded-xl border border-blue-200/80 dark:border-blue-900/40 bg-linear-to-br from-blue-50/70 to-white dark:from-blue-950/30 dark:to-slate-900 p-4 shadow-xs relative overflow-hidden">
                    <div className="flex items-start justify-between">
                        <div className="space-y-1">
                            <span className="text-[11px] font-semibold tracking-wider text-blue-700 dark:text-blue-400 uppercase">
                                Total Collected
                            </span>
                            <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                                {formatPHP(financialMetrics.total_collected)}
                            </h3>
                        </div>
                        <div className="p-2.5 bg-blue-600 text-white rounded-lg shadow-xs shrink-0">
                            <CircleDollarSign className="w-5 h-5" />
                        </div>
                    </div>
                    <div className="mt-3 pt-2.5 border-t border-blue-100 dark:border-blue-900/30 flex items-center justify-between text-xs">
                        <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                            <Receipt className="w-3.5 h-3.5" />
                            {financialMetrics.completed_transactions_count} OR
                            transactions
                        </span>
                        {financialMetrics.collection_growth_percent !== 0 && (
                            <span
                                className={`inline-flex items-center font-semibold ${
                                    financialMetrics.collection_growth_percent >
                                    0
                                        ? 'text-emerald-600 dark:text-emerald-400'
                                        : 'text-rose-600 dark:text-rose-400'
                                }`}
                            >
                                {financialMetrics.collection_growth_percent >
                                0 ? (
                                    <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />
                                ) : (
                                    <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />
                                )}
                                {Math.abs(
                                    financialMetrics.collection_growth_percent,
                                )}
                                %
                            </span>
                        )}
                    </div>
                </div>

                {/* Card 2: Total Amount Billed */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-linear-to-br from-slate-50/70 to-white dark:from-slate-900/60 dark:to-slate-900 p-4 shadow-xs relative overflow-hidden">
                    <div className="flex items-start justify-between">
                        <div className="space-y-1">
                            <span className="text-[11px] font-semibold tracking-wider text-slate-600 dark:text-slate-400 uppercase">
                                Amount Billed
                            </span>
                            <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                                {formatPHP(financialMetrics.total_billed)}
                            </h3>
                        </div>
                        <div className="p-2.5 bg-slate-700 dark:bg-slate-800 text-white rounded-lg shadow-xs shrink-0">
                            <FileText className="w-5 h-5" />
                        </div>
                    </div>
                    <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs">
                        <span className="text-slate-500 dark:text-slate-400">
                            Outstanding:{' '}
                            {formatPHP(financialMetrics.total_outstanding)}
                        </span>
                        <span className="font-semibold text-blue-600 dark:text-blue-400">
                            {formatPercent(financialMetrics.collection_rate)}{' '}
                            collected
                        </span>
                    </div>
                </div>

                {/* Card 3: Overdue Arrears */}
                <div className="rounded-xl border border-amber-200/80 dark:border-amber-900/40 bg-linear-to-br from-amber-50/70 to-white dark:from-amber-950/30 dark:to-slate-900 p-4 shadow-xs relative overflow-hidden">
                    <div className="flex items-start justify-between">
                        <div className="space-y-1">
                            <span className="text-[11px] font-semibold tracking-wider text-amber-800 dark:text-amber-400 uppercase">
                                Overdue Arrears
                            </span>
                            <h3 className="text-xl sm:text-2xl font-bold text-amber-950 dark:text-amber-100 tracking-tight">
                                {formatPHP(financialMetrics.total_overdue)}
                            </h3>
                        </div>
                        <div className="p-2.5 bg-amber-600 text-white rounded-lg shadow-xs shrink-0">
                            <ShieldAlert className="w-5 h-5" />
                        </div>
                    </div>
                    <div className="mt-3 pt-2.5 border-t border-amber-100 dark:border-amber-900/30 flex items-center justify-between text-xs">
                        <span className="text-amber-800/90 dark:text-amber-300 font-medium">
                            {financialMetrics.overdue_accounts_count} delinquent
                            accounts
                        </span>
                        {onSelectReport && (
                            <button
                                onClick={() =>
                                    onSelectReport('vendor_delinquency')
                                }
                                className="text-amber-700 dark:text-amber-400 font-semibold hover:underline cursor-pointer flex items-center"
                            >
                                View list{' '}
                                <ChevronRight className="w-3 h-3 ml-0.5" />
                            </button>
                        )}
                    </div>
                </div>

                {/* Card 4: Market Stall Occupancy */}
                <div className="rounded-xl border border-emerald-200/80 dark:border-emerald-900/40 bg-linear-to-br from-emerald-50/70 to-white dark:from-emerald-950/30 dark:to-slate-900 p-4 shadow-xs relative overflow-hidden">
                    <div className="flex items-start justify-between">
                        <div className="space-y-1">
                            <span className="text-[11px] font-semibold tracking-wider text-emerald-800 dark:text-emerald-400 uppercase">
                                Stall Occupancy Rate
                            </span>
                            <h3 className="text-xl sm:text-2xl font-bold text-emerald-950 dark:text-emerald-100 tracking-tight">
                                {formatPercent(occupancyMetrics.occupancy_rate)}
                            </h3>
                        </div>
                        <div className="p-2.5 bg-emerald-600 text-white rounded-lg shadow-xs shrink-0">
                            <Building2 className="w-5 h-5" />
                        </div>
                    </div>
                    <div className="mt-3 pt-2.5 border-t border-emerald-100 dark:border-emerald-900/30 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                        <span>
                            <strong className="text-emerald-700 dark:text-emerald-300 font-semibold">
                                {occupancyMetrics.occupied_stalls}
                            </strong>{' '}
                            / {occupancyMetrics.total_stalls} Stalls Occupied
                        </span>
                        <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                            {occupancyMetrics.vacant_stalls} Vacant
                        </span>
                    </div>
                </div>
            </div>

            {/* ─── 2. CHARTS ROW: REVENUE TREND & OCCUPANCY BREAKDOWN ───────── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Monthly Collection Trend (2 Cols) */}
                <div className="lg:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-4">
                        <div>
                            <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                                <TrendingUp className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                Monthly Collections vs. Billing Obligations
                            </h4>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                Verified monthly revenue receipts compared with
                                generated rental billing
                            </p>
                        </div>
                        <div className="flex items-center gap-3 text-xs">
                            <div className="flex items-center gap-1.5">
                                <span className="w-3 h-3 rounded-xs bg-blue-600"></span>
                                <span className="text-slate-600 dark:text-slate-400 font-medium">
                                    Collected
                                </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <span className="w-3 h-3 rounded-xs bg-slate-300 dark:bg-slate-700"></span>
                                <span className="text-slate-600 dark:text-slate-400 font-medium">
                                    Billed
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="h-64 sm:h-72 w-full">
                        {isChartsReady ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    data={monthlyTrend}
                                    margin={{
                                        top: 10,
                                        right: 10,
                                        left: -10,
                                        bottom: 0,
                                    }}
                                >
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        vertical={false}
                                        stroke="#e2e8f0"
                                    />
                                    <XAxis
                                        dataKey="label"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fontSize: 12, fill: '#64748b' }}
                                    />
                                    <YAxis
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fontSize: 11, fill: '#64748b' }}
                                        tickFormatter={(v) =>
                                            formatCompactPHP(v)
                                        }
                                    />
                                    <Tooltip
                                        formatter={(v: any, name: any) => [
                                            formatPHP(v),
                                            name === 'collected'
                                                ? 'Collected Revenue'
                                                : 'Amount Billed',
                                        ]}
                                        contentStyle={{
                                            backgroundColor: '#0f172a',
                                            borderColor: '#1e293b',
                                            borderRadius: '8px',
                                            color: '#fff',
                                            fontSize: '12px',
                                        }}
                                    />
                                    <Bar
                                        dataKey="billed"
                                        fill="#cbd5e1"
                                        radius={[4, 4, 0, 0]}
                                        maxBarSize={32}
                                    />
                                    <Bar
                                        dataKey="collected"
                                        fill="#2563eb"
                                        radius={[4, 4, 0, 0]}
                                        maxBarSize={32}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="w-full h-full rounded-lg bg-slate-100 dark:bg-slate-800/40 animate-pulse flex items-center justify-center">
                                <span className="text-xs text-slate-400">
                                    Loading chart analytics...
                                </span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Stall Occupancy Gauge / Donut (1 Col) */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs flex flex-col justify-between">
                    <div>
                        <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                            <Building2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                            Market Stall Capacity
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            Status distribution across all usable market spaces
                        </p>
                    </div>

                    <div className="h-48 w-full my-auto relative flex items-center justify-center">
                        {isChartsReady ? (
                            <>
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={occupancyPieData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={55}
                                            outerRadius={75}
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
                                                borderColor: '#1e293b',
                                                borderRadius: '8px',
                                                color: '#fff',
                                                fontSize: '12px',
                                            }}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                    <span className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                                        {formatPercent(
                                            occupancyMetrics.occupancy_rate,
                                        )}
                                    </span>
                                    <span className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
                                        Occupancy
                                    </span>
                                </div>
                            </>
                        ) : (
                            <div className="w-32 h-32 rounded-full border-4 border-slate-200 dark:border-slate-800 border-t-blue-500 animate-pulse flex items-center justify-center">
                                <span className="text-xs font-bold text-slate-500">
                                    {formatPercent(
                                        occupancyMetrics.occupancy_rate,
                                    )}
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Legend stats */}
                    <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                        {occupancyPieData.map((item) => (
                            <div
                                key={item.name}
                                className="flex items-center gap-1.5"
                            >
                                <span
                                    className="w-2.5 h-2.5 rounded-full shrink-0"
                                    style={{ backgroundColor: item.color }}
                                />
                                <span className="text-slate-600 dark:text-slate-400 truncate">
                                    {item.name}: <strong>{item.value}</strong>
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* ─── 3. MUNICIPAL ESTABLISHMENTS PERFORMANCE & CAPACITY ─────── */}
            {revenueByEstablishment.length > 0 && (
                <div className="rounded-xl border border-slate-200/80 dark:border-white/5 bg-white dark:bg-[#161B26] p-4 sm:p-5 shadow-2xs dark:shadow-xl transition-colors duration-300">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3.5">
                        <div>
                            <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                                <Building2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                Municipal Establishments Performance & Occupancy
                            </h4>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                Revenue generation, capacity allocation, and
                                occupancy metrics across all MEEDO commercial
                                centers
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                        {revenueByEstablishment.map((est) => (
                            <div
                                key={est.establishment_id}
                                className="rounded-lg border border-slate-200/80 dark:border-slate-800/80 bg-slate-50/60 dark:bg-slate-900/40 p-3.5 space-y-2.5 transition-colors duration-200"
                            >
                                <div className="flex items-center justify-between">
                                    <span className="font-bold text-xs text-slate-900 dark:text-slate-100 truncate">
                                        {est.name}
                                    </span>
                                    <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-bold bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">
                                        {formatPercent(est.occupancy_rate)}
                                    </span>
                                </div>

                                {/* Capacity Bar */}
                                <div className="w-full bg-slate-200 dark:bg-slate-700/60 h-2 rounded-full overflow-hidden">
                                    <div
                                        className="bg-blue-600 dark:bg-blue-500 h-full rounded-full transition-all duration-500"
                                        style={{
                                            width: `${Math.min(100, est.occupancy_rate)}%`,
                                        }}
                                    />
                                </div>

                                <div className="space-y-1 text-[11px]">
                                    <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                                        <span>Stall Capacity:</span>
                                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                                            {est.occupied_stalls} /{' '}
                                            {est.total_stalls} occupied
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                                        <span>Vacant Stalls:</span>
                                        <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                                            {est.vacant_stalls} available
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                                        <span>Collected Revenue:</span>
                                        <span className="font-bold text-slate-900 dark:text-slate-100">
                                            {formatPHP(est.revenue)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* ─── 4. BOTTOM OPERATIONAL TABLES: DELINQUENCY & RECENT RECEIPTS */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Left: Top Delinquent Accounts */}
                <div className="rounded-xl border border-amber-200/80 dark:border-amber-900/40 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                            <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                                Priority Delinquency Watchlist
                            </h4>
                        </div>
                        {onSelectReport && (
                            <button
                                onClick={() =>
                                    onSelectReport('vendor_delinquency')
                                }
                                className="text-xs text-amber-600 dark:text-amber-400 font-semibold hover:underline cursor-pointer"
                            >
                                Full Report
                            </button>
                        )}
                    </div>

                    {delinquentAccounts.length === 0 ? (
                        <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/40 rounded-lg">
                            <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-1.5 opacity-80" />
                            No delinquent or overdue accounts detected.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead>
                                    <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-500 font-semibold">
                                        <th className="pb-2">Vendor / Stall</th>
                                        <th className="pb-2">Overdue</th>
                                        <th className="pb-2 text-right">
                                            Balance Due
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                                    {delinquentAccounts
                                        .slice(0, 5)
                                        .map((acc, i) => (
                                            <tr
                                                key={i}
                                                className="hover:bg-amber-50/40 dark:hover:bg-amber-950/20"
                                            >
                                                <td className="py-2.5 font-medium text-slate-900 dark:text-slate-100">
                                                    <div>{acc.vendor_name}</div>
                                                    <div className="text-[11px] text-slate-400">
                                                        Stall {acc.stall_number}{' '}
                                                        ({acc.section_name})
                                                    </div>
                                                </td>
                                                <td className="py-2.5 text-amber-700 dark:text-amber-400">
                                                    <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-[11px] font-semibold">
                                                        {acc.days_overdue} days
                                                        (
                                                        {
                                                            acc.overdue_bills_count
                                                        }{' '}
                                                        bills)
                                                    </span>
                                                </td>
                                                <td className="py-2.5 text-right font-bold text-rose-600 dark:text-rose-400">
                                                    {formatPHP(
                                                        acc.total_overdue_amount,
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Right: Recent Official Collections (OR) */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                            <Receipt className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                            <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                                Recent Official Receipts Issued
                            </h4>
                        </div>
                        {onSelectReport && (
                            <button
                                onClick={() =>
                                    onSelectReport('daily_collection')
                                }
                                className="text-xs text-blue-600 dark:text-blue-400 font-semibold hover:underline cursor-pointer"
                            >
                                View DCR
                            </button>
                        )}
                    </div>

                    {recentCollections.length === 0 ? (
                        <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/40 rounded-lg">
                            <Clock className="w-8 h-8 text-slate-400 mx-auto mb-1.5 opacity-60" />
                            No payment transactions recorded yet.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead>
                                    <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-500 font-semibold">
                                        <th className="pb-2">OR / Date</th>
                                        <th className="pb-2">Vendor / Stall</th>
                                        <th className="pb-2 text-right">
                                            Amount
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                                    {recentCollections
                                        .slice(0, 5)
                                        .map((pay) => (
                                            <tr
                                                key={pay.payment_id}
                                                className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40"
                                            >
                                                <td className="py-2.5 font-mono text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                                                    <div>{pay.or_number}</div>
                                                    <div className="text-[10px] text-slate-400 font-sans font-normal">
                                                        {pay.payment_date}
                                                    </div>
                                                </td>
                                                <td className="py-2.5 font-medium text-slate-900 dark:text-slate-100">
                                                    <div>{pay.vendor_name}</div>
                                                    <div className="text-[11px] text-slate-400">
                                                        Stall {pay.stall_number}{' '}
                                                        • {pay.payment_method}
                                                    </div>
                                                </td>
                                                <td className="py-2.5 text-right font-bold text-emerald-600 dark:text-emerald-400">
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
        </div>
    );
}
