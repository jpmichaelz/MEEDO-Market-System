import {
    AlertTriangle,
    ArrowDownRight,
    ArrowUpRight,
    Building2,
    CheckCircle2,
    ChevronRight,
    Clock,
    FileCheck,
    Receipt,
    ShieldCheck,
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
        agingOfReceivables,
    } = analytics;

    const [isChartsReady, setIsChartsReady] = useState(false);

    useEffect(() => {
        // Defer mounting heavy recharts until the primary DOM and cards paint
        const frame = requestAnimationFrame(() => {
            setIsChartsReady(true);
        });
        return () => cancelAnimationFrame(frame);
    }, []);

    // Data for Occupancy Donut with high-contrast, accessible palette
    const occupancyPieData = [
        {
            name: 'Occupied',
            value: occupancyMetrics.occupied_stalls,
            color: '#1d4ed8', // blue-700
        },
        {
            name: 'Available / Vacant',
            value: occupancyMetrics.vacant_stalls,
            color: '#059669', // emerald-600
        },
        {
            name: 'Under Maintenance',
            value: occupancyMetrics.maintenance_stalls,
            color: '#d97706', // amber-600
        },
        {
            name: 'Reserved',
            value: occupancyMetrics.reserved_stalls,
            color: '#7c3aed', // purple-600
        },
    ].filter((item) => item.value > 0);

    return (
        <div className="space-y-4 sm:space-y-5 pb-8 sm:pb-12">
            {/* ─── 1. TOP EXECUTIVE KPI CARDS ──────────────────────────────── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                {/* Card 1: Total Collections */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs relative overflow-hidden transition-all">
                    <div className="space-y-1">
                        <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                            Total Collections
                        </span>
                        <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                            {formatPHP(financialMetrics.total_collected)}
                        </h3>
                    </div>
                    <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-medium">
                        <span className="text-slate-600 dark:text-slate-400 flex items-center gap-1">
                            <Receipt className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                            {financialMetrics.completed_transactions_count} OR
                            transactions
                        </span>
                        {financialMetrics.collection_growth_percent !== 0 && (
                            <span
                                className={`inline-flex items-center font-semibold text-xs ${
                                    financialMetrics.collection_growth_percent >
                                    0
                                        ? 'text-emerald-700 dark:text-emerald-300'
                                        : 'text-rose-700 dark:text-rose-300'
                                }`}
                                aria-label={`Collection growth: ${financialMetrics.collection_growth_percent > 0 ? 'increase' : 'decrease'} of ${Math.abs(financialMetrics.collection_growth_percent)}%`}
                            >
                                {financialMetrics.collection_growth_percent >
                                0 ? (
                                    <>
                                        <ArrowUpRight
                                            className="w-3.5 h-3.5 mr-0.5 shrink-0"
                                            aria-hidden="true"
                                        />
                                        <span>
                                            +
                                            {Math.abs(
                                                financialMetrics.collection_growth_percent,
                                            )}
                                            % increase
                                        </span>
                                    </>
                                ) : (
                                    <>
                                        <ArrowDownRight
                                            className="w-3.5 h-3.5 mr-0.5 shrink-0"
                                            aria-hidden="true"
                                        />
                                        <span>
                                            -
                                            {Math.abs(
                                                financialMetrics.collection_growth_percent,
                                            )}
                                            % decrease
                                        </span>
                                    </>
                                )}
                            </span>
                        )}
                    </div>
                </div>

                {/* Card 2: Gross Billed Dues */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs relative overflow-hidden transition-all">
                    <div className="space-y-1">
                        <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                            Gross Billed Dues
                        </span>
                        <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                            {formatPHP(financialMetrics.total_billed)}
                        </h3>
                    </div>
                    <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-medium">
                        <span className="text-slate-600 dark:text-slate-400">
                            Unpaid:{' '}
                            <strong className="text-slate-900 dark:text-slate-100 font-semibold">
                                {formatPHP(financialMetrics.total_outstanding)}
                            </strong>
                        </span>
                        <span className="font-semibold text-slate-600 dark:text-slate-300">
                            {formatPercent(financialMetrics.collection_rate)}{' '}
                            collected
                        </span>
                    </div>
                </div>

                {/* Card 3: Overdue Arrears */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs relative overflow-hidden transition-all">
                    <div className="space-y-1">
                        <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                            Uncollected Arrears
                        </span>
                        <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                            {formatPHP(financialMetrics.total_overdue)}
                        </h3>
                    </div>
                    <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                        <span className="text-slate-600 dark:text-slate-400 font-medium">
                            <strong className="text-rose-600 dark:text-rose-400 font-semibold">
                                {financialMetrics.overdue_accounts_count}
                            </strong>{' '}
                            delinquent accounts
                        </span>
                        {onSelectReport && (
                            <button
                                onClick={() =>
                                    onSelectReport('vendor_delinquency')
                                }
                                className="text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white font-medium hover:underline cursor-pointer flex items-center text-xs"
                            >
                                View list{' '}
                                <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                            </button>
                        )}
                    </div>
                </div>

                {/* Card 4: Market Stall Occupancy */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs relative overflow-hidden transition-all">
                    <div className="space-y-1">
                        <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                            Stall Occupancy Rate
                        </span>
                        <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                            {formatPercent(occupancyMetrics.occupancy_rate)}
                        </h3>
                    </div>
                    <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 font-medium">
                        <span>
                            <strong className="text-slate-900 dark:text-slate-100 font-semibold">
                                {occupancyMetrics.occupied_stalls}
                            </strong>{' '}
                            / {occupancyMetrics.total_stalls} Stalls Occupied
                        </span>
                        <span className="text-slate-600 dark:text-slate-300 font-medium">
                            {occupancyMetrics.vacant_stalls} Vacant
                        </span>
                    </div>
                </div>
            </div>

            {/* ─── 2. OFFICIAL RECEIPT (AF #51) AUDIT CONTINUITY RIBBON ──────── */}
            {financialMetrics.or_audit_summary && (
                <div className="rounded-xl border border-slate-300 dark:border-slate-700/80 bg-white dark:bg-slate-900 px-4 py-3 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 rounded-lg shrink-0">
                            <ShieldCheck className="w-5 h-5" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wide">
                                    Accountable Form No. 51 Audit Status
                                </span>
                                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                                    COA Compliant
                                </span>
                            </div>
                            <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">
                                OR Sequence:{' '}
                                <strong className="font-mono text-slate-900 dark:text-slate-100 font-bold">
                                    {financialMetrics.or_audit_summary
                                        .earliest_or || 'None'}
                                </strong>{' '}
                                to{' '}
                                <strong className="font-mono text-slate-900 dark:text-slate-100 font-bold">
                                    {financialMetrics.or_audit_summary
                                        .latest_or || 'None'}
                                </strong>{' '}
                                • Total Valid Issued:{' '}
                                <strong className="text-slate-900 dark:text-slate-100 font-bold">
                                    {
                                        financialMetrics.or_audit_summary
                                            .total_or_issued
                                    }{' '}
                                    Receipts
                                </strong>
                                {financialMetrics.or_audit_summary
                                    .voided_count > 0 && (
                                    <span className="ml-2 text-rose-700 dark:text-rose-400 font-bold">
                                        (
                                        {
                                            financialMetrics.or_audit_summary
                                                .voided_count
                                        }{' '}
                                        Voided)
                                    </span>
                                )}
                            </p>
                        </div>
                    </div>
                    {onSelectReport && (
                        <button
                            onClick={() => onSelectReport('rcd')}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-bold text-blue-800 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/50 border border-blue-300 dark:border-blue-800 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors cursor-pointer shrink-0"
                        >
                            <FileCheck className="w-3.5 h-3.5" />
                            <span>Generate Official RCD (A.F. #51)</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                    )}
                </div>
            )}

            {/* ─── 3. AGING OF RECEIVABLES (COA ARREARS SCHEDULE) ───────────── */}
            {agingOfReceivables && (
                <div className="rounded-xl border border-slate-300 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                        <div>
                            <div className="flex items-center gap-2 flex-wrap">
                                <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                                    <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                                    Aging of Accounts Receivable (Arrears
                                    Schedule)
                                </h4>
                                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700">
                                    COA Audit Standard
                                </span>
                            </div>
                            <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">
                                Stratification of unpaid vendor rental dues by
                                days past statutory due date
                            </p>
                        </div>
                        <div className="flex items-center gap-2 text-xs flex-wrap">
                            <span className="text-slate-600 dark:text-slate-400 font-medium">
                                Total Arrears:
                            </span>
                            <span className="text-sm font-bold text-rose-700 dark:text-rose-400">
                                {formatPHP(agingOfReceivables.total_arrears)}
                            </span>
                            {agingOfReceivables.critical_default_count > 0 && (
                                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300 border border-rose-300 dark:border-rose-700">
                                    {agingOfReceivables.critical_default_count}{' '}
                                    in Critical Default (&gt;90d)
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
                        {agingOfReceivables.buckets.map((b) => {
                            const badgeColor =
                                b.code === 'over_90'
                                    ? 'border-rose-300 dark:border-rose-800 bg-rose-50/80 dark:bg-rose-950/40 text-rose-950 dark:text-rose-200'
                                    : b.code === 'days_61_90'
                                      ? 'border-amber-300 dark:border-amber-800 bg-amber-50/80 dark:bg-amber-950/40 text-amber-950 dark:text-amber-200'
                                      : b.code === 'days_31_60'
                                        ? 'border-yellow-300 dark:border-yellow-800 bg-yellow-50/80 dark:bg-yellow-950/40 text-yellow-950 dark:text-yellow-200'
                                        : 'border-blue-300 dark:border-blue-800 bg-blue-50/80 dark:bg-blue-950/40 text-blue-950 dark:text-blue-200';

                            const progressBg =
                                b.code === 'over_90'
                                    ? 'bg-rose-600'
                                    : b.code === 'days_61_90'
                                      ? 'bg-amber-600'
                                      : b.code === 'days_31_60'
                                        ? 'bg-yellow-500'
                                        : 'bg-blue-600';

                            return (
                                <div
                                    key={b.code}
                                    className={`rounded-lg border p-3.5 space-y-2 transition-all ${badgeColor}`}
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="font-bold text-xs uppercase tracking-wide">
                                            {b.label}
                                        </span>
                                        <span className="text-[11px] font-semibold opacity-90">
                                            {b.sublabel}
                                        </span>
                                    </div>
                                    <div className="text-lg font-black tracking-tight">
                                        {formatPHP(b.amount)}
                                    </div>
                                    {/* Progress Bar */}
                                    <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full rounded-full ${progressBg}`}
                                            style={{
                                                width: `${Math.min(100, b.percent_of_total)}%`,
                                            }}
                                        />
                                    </div>
                                    <div className="flex items-center justify-between text-[11px] opacity-90 pt-0.5 font-medium">
                                        <span>{b.accounts_count} accounts</span>
                                        <span className="font-bold">
                                            {b.percent_of_total}% of total
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* ─── 4. CHARTS ROW: REVENUE TREND & OCCUPANCY BREAKDOWN ───────── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Monthly Collection Trend (2 Cols) */}
                <div className="lg:col-span-2 rounded-xl border border-slate-300 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-4">
                        <div>
                            <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                                <TrendingUp className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                Monthly Collections vs. Billing Obligations
                            </h4>
                            <p className="text-xs text-slate-700 dark:text-slate-300 font-medium mt-0.5">
                                Verified monthly revenue receipts compared with
                                generated rental billing
                            </p>
                        </div>
                        <div className="flex items-center gap-3 text-xs">
                            <div className="flex items-center gap-1.5">
                                <span className="w-3 h-3 rounded-xs bg-blue-600"></span>
                                <span className="text-slate-800 dark:text-slate-200 font-bold">
                                    Collected
                                </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <span className="w-3 h-3 rounded-xs bg-slate-300 dark:bg-slate-600"></span>
                                <span className="text-slate-700 dark:text-slate-300 font-medium">
                                    Billed
                                </span>
                            </div>
                        </div>
                    </div>

                    <div
                        className="h-64 sm:h-72 w-full"
                        role="img"
                        aria-label="Monthly Billing versus Collections comparison bar chart"
                    >
                        <div className="sr-only">
                            <table>
                                <caption>
                                    Monthly Billing versus Collections
                                    Comparison
                                </caption>
                                <thead>
                                    <tr>
                                        <th scope="col">Month</th>
                                        <th scope="col">Amount Billed</th>
                                        <th scope="col">Amount Collected</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {monthlyTrend.map((m) => (
                                        <tr key={m.label}>
                                            <td>{m.label}</td>
                                            <td>{formatPHP(m.billed)}</td>
                                            <td>{formatPHP(m.collected)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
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
                                        stroke="#cbd5e1"
                                    />
                                    <XAxis
                                        dataKey="label"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{
                                            fontSize: 12,
                                            fill: '#334155',
                                            fontWeight: 600,
                                        }}
                                    />
                                    <YAxis
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{
                                            fontSize: 11,
                                            fill: '#334155',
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
                                                ? 'Collected Revenue'
                                                : 'Amount Billed',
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
                                        maxBarSize={32}
                                    />
                                    <Bar
                                        dataKey="collected"
                                        fill="#1d4ed8"
                                        radius={[4, 4, 0, 0]}
                                        maxBarSize={32}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="w-full h-full rounded-lg bg-slate-100 dark:bg-slate-800/40 animate-pulse flex items-center justify-center">
                                <span className="text-xs text-slate-500 font-medium">
                                    Loading chart analytics...
                                </span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Stall Occupancy Gauge / Donut (1 Col) */}
                <div className="rounded-xl border border-slate-300 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs flex flex-col justify-between">
                    <div>
                        <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                            <Building2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                            Market Stall Capacity
                        </h4>
                        <p className="text-xs text-slate-700 dark:text-slate-300 font-medium mt-0.5">
                            Status distribution across all usable market spaces
                        </p>
                    </div>

                    <div
                        className="h-48 w-full my-auto relative flex items-center justify-center"
                        role="img"
                        aria-label={`Market Stall Capacity distribution chart: ${formatPercent(occupancyMetrics.occupancy_rate)} occupancy rate`}
                    >
                        <div className="sr-only">
                            <p>
                                Market Stall Capacity: Current occupancy rate is{' '}
                                {formatPercent(occupancyMetrics.occupancy_rate)}
                                .
                            </p>
                            <ul>
                                {occupancyPieData.map((item) => (
                                    <li key={item.name}>
                                        {item.name}: {item.value} stalls
                                    </li>
                                ))}
                            </ul>
                        </div>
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
                                    <span className="text-3xl font-black text-slate-900 dark:text-slate-50">
                                        {formatPercent(
                                            occupancyMetrics.occupancy_rate,
                                        )}
                                    </span>
                                    <span className="text-[10px] uppercase tracking-wider text-slate-700 dark:text-slate-300 font-bold">
                                        Occupancy
                                    </span>
                                </div>
                            </>
                        ) : (
                            <div className="w-32 h-32 rounded-full border-4 border-slate-300 dark:border-slate-700 border-t-blue-600 animate-pulse flex items-center justify-center">
                                <span className="text-xs font-bold text-slate-600">
                                    {formatPercent(
                                        occupancyMetrics.occupancy_rate,
                                    )}
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Legend stats */}
                    <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs">
                        {occupancyPieData.map((item) => (
                            <div
                                key={item.name}
                                className="flex items-center gap-1.5"
                            >
                                <span
                                    className="w-2.5 h-2.5 rounded-full shrink-0"
                                    style={{ backgroundColor: item.color }}
                                />
                                <span className="text-slate-700 dark:text-slate-300 truncate font-medium">
                                    {item.name}:{' '}
                                    <strong className="text-slate-900 dark:text-slate-100 font-bold">
                                        {item.value}
                                    </strong>
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* ─── 5. MUNICIPAL ESTABLISHMENTS PERFORMANCE & CAPACITY ─────── */}
            {revenueByEstablishment.length > 0 && (
                <div className="rounded-xl border border-slate-300 dark:border-slate-700/80 bg-white dark:bg-[#161B26] p-4 sm:p-5 shadow-2xs dark:shadow-xl transition-colors duration-300">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3.5">
                        <div>
                            <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                                <Building2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                Municipal Establishments Performance & Occupancy
                            </h4>
                            <p className="text-xs text-slate-700 dark:text-slate-300 font-medium mt-0.5">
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
                                className="rounded-lg border border-slate-300 dark:border-slate-700/80 bg-slate-50/80 dark:bg-slate-900/60 p-3.5 space-y-2.5 transition-colors duration-200"
                            >
                                <div className="flex items-center justify-between">
                                    <span className="font-bold text-xs text-slate-900 dark:text-slate-100 truncate">
                                        {est.name}
                                    </span>
                                    <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-bold bg-blue-100 dark:bg-blue-950/80 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                                        {formatPercent(est.occupancy_rate)}
                                    </span>
                                </div>

                                {/* Capacity Bar */}
                                <div className="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                                    <div
                                        className="bg-blue-600 dark:bg-blue-500 h-full rounded-full transition-all duration-500"
                                        style={{
                                            width: `${Math.min(100, est.occupancy_rate)}%`,
                                        }}
                                    />
                                </div>

                                <div className="space-y-1 text-[11px]">
                                    <div className="flex items-center justify-between text-slate-700 dark:text-slate-300 font-medium">
                                        <span>Stall Capacity:</span>
                                        <span className="font-bold text-slate-900 dark:text-slate-100">
                                            {est.occupied_stalls} /{' '}
                                            {est.total_stalls} occupied
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between text-slate-700 dark:text-slate-300 font-medium">
                                        <span>Vacant Stalls:</span>
                                        <span className="font-bold text-emerald-700 dark:text-emerald-400">
                                            {est.vacant_stalls} available
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between pt-1 border-t border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-medium">
                                        <span>Collected Revenue:</span>
                                        <span className="font-black text-slate-900 dark:text-slate-100">
                                            {formatPHP(est.revenue)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* ─── 6. BOTTOM OPERATIONAL TABLES: DELINQUENCY & RECENT RECEIPTS */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Left: Top Delinquent Accounts */}
                <div className="rounded-xl border border-amber-300 dark:border-amber-800/80 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs">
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
                                className="text-xs text-amber-800 dark:text-amber-300 font-bold hover:underline cursor-pointer"
                            >
                                Full Report
                            </button>
                        )}
                    </div>

                    {delinquentAccounts.length === 0 ? (
                        <div className="p-6 text-center text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/40 rounded-lg">
                            <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-1.5 opacity-90" />
                            No delinquent or overdue accounts detected.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead>
                                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-bold uppercase tracking-wider text-[11px]">
                                        <th scope="col" className="pb-2">
                                            Vendor / Stall
                                        </th>
                                        <th scope="col" className="pb-2">
                                            Overdue
                                        </th>
                                        <th
                                            scope="col"
                                            className="pb-2 text-right"
                                        >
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
                                                className="hover:bg-amber-50/60 dark:hover:bg-amber-950/20"
                                            >
                                                <td className="py-2.5 font-semibold text-slate-900 dark:text-slate-100">
                                                    <div>{acc.vendor_name}</div>
                                                    <div className="text-[11px] text-slate-600 dark:text-slate-400 font-medium">
                                                        Stall {acc.stall_number}{' '}
                                                        ({acc.section_name})
                                                    </div>
                                                </td>
                                                <td className="py-2.5 text-amber-900 dark:text-amber-300 font-semibold">
                                                    <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-[11px] font-bold border border-amber-300 dark:border-amber-800">
                                                        {acc.days_overdue} days
                                                        (
                                                        {
                                                            acc.overdue_bills_count
                                                        }{' '}
                                                        bills)
                                                    </span>
                                                </td>
                                                <td className="py-2.5 text-right font-black text-rose-700 dark:text-rose-400">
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
                <div className="rounded-xl border border-slate-300 dark:border-slate-700/80 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs">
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
                                className="text-xs text-blue-800 dark:text-blue-300 font-bold hover:underline cursor-pointer"
                            >
                                View DCR
                            </button>
                        )}
                    </div>

                    {recentCollections.length === 0 ? (
                        <div className="p-6 text-center text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/40 rounded-lg">
                            <Clock className="w-8 h-8 text-slate-400 mx-auto mb-1.5 opacity-60" />
                            No payment transactions recorded yet.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead>
                                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-bold uppercase tracking-wider text-[11px]">
                                        <th scope="col" className="pb-2">
                                            OR / Date
                                        </th>
                                        <th scope="col" className="pb-2">
                                            Vendor / Stall
                                        </th>
                                        <th
                                            scope="col"
                                            className="pb-2 text-right"
                                        >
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
                                                className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                                            >
                                                <td className="py-2.5 font-mono text-[11px] font-bold text-blue-700 dark:text-blue-400">
                                                    <div>{pay.or_number}</div>
                                                    <div className="text-[10px] text-slate-600 dark:text-slate-400 font-sans font-medium">
                                                        {pay.payment_date}
                                                    </div>
                                                </td>
                                                <td className="py-2.5 font-semibold text-slate-900 dark:text-slate-100">
                                                    <div>{pay.vendor_name}</div>
                                                    <div className="text-[11px] text-slate-600 dark:text-slate-400 font-medium">
                                                        Stall {pay.stall_number}{' '}
                                                        • {pay.payment_method}
                                                    </div>
                                                </td>
                                                <td className="py-2.5 text-right font-black text-emerald-700 dark:text-emerald-400">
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
