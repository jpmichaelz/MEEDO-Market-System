import { Head } from '@inertiajs/react';
import {
    AlertTriangle,
    Building,
    CheckCircle,
    Download,
    FileText,
    PhilippinePeso,
    Printer,
    Users,
} from 'lucide-react';
import { useRef, useState } from 'react';
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Legend,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';
import { printReportViaIframe } from '@/pages/Market-Supervisor/Payment-reports/utils';

// ─── Breadcrumbs ─────────────────────────────────────────────────────────────
const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Reports & Analytics',
        href: '/head/reports',
    },
];

// ─── Establishment Color Mapping ───────────────────────────────────────────
const establishmentColors: Record<string, { bg: string; text: string }> = {
    'Public Market': { bg: 'bg-blue-100', text: 'text-blue-700' },
    'Public Gymnasium': { bg: 'bg-emerald-100', text: 'text-emerald-700' },
    'Bus Terminal': { bg: 'bg-amber-100', text: 'text-amber-700' },
    'Lambago Cafe': { bg: 'bg-purple-100', text: 'text-purple-700' },
};

// ─── Chart Data ───────────────────────────────────────────────────────────────
const weeklyData = [
    {
        label: 'Mon',
        revenue: 42000,
        vendors: 42,
        stalls: 60,
        compliant: 38,
        nonCompliant: 4,
        establishment: 'Public Market',
    },
    {
        label: 'Tue',
        revenue: 58000,
        vendors: 45,
        stalls: 60,
        compliant: 40,
        nonCompliant: 5,
        establishment: 'Public Market',
    },
    {
        label: 'Wed',
        revenue: 37000,
        vendors: 49,
        stalls: 60,
        compliant: 44,
        nonCompliant: 5,
        establishment: 'Bus Terminal',
    },
    {
        label: 'Thu',
        revenue: 65000,
        vendors: 52,
        stalls: 60,
        compliant: 47,
        nonCompliant: 5,
        establishment: 'Public Gymnasium',
    },
    {
        label: 'Fri',
        revenue: 73000,
        vendors: 54,
        stalls: 60,
        compliant: 51,
        nonCompliant: 4,
        establishment: 'Lambago Cafe',
    },
    {
        label: 'Sat',
        revenue: 88000,
        vendors: 55,
        stalls: 60,
        compliant: 55,
        nonCompliant: 5,
        establishment: 'Public Market',
    },
    {
        label: 'Sun',
        revenue: 51000,
        vendors: 58,
        stalls: 60,
        compliant: 58,
        nonCompliant: 4,
        establishment: 'Bus Terminal',
    },
];

const monthlyData = [
    {
        label: 'Jan',
        revenue: 280000,
        vendors: 42,
        stalls: 60,
        compliant: 38,
        nonCompliant: 4,
        establishment: 'Public Market',
    },
    {
        label: 'Feb',
        revenue: 320000,
        vendors: 45,
        stalls: 60,
        compliant: 40,
        nonCompliant: 5,
        establishment: 'Bus Terminal',
    },
    {
        label: 'Mar',
        revenue: 350000,
        vendors: 49,
        stalls: 60,
        compliant: 44,
        nonCompliant: 5,
        establishment: 'Public Gymnasium',
    },
    {
        label: 'Apr',
        revenue: 310000,
        vendors: 52,
        stalls: 60,
        compliant: 47,
        nonCompliant: 5,
        establishment: 'Lambago Cafe',
    },
    {
        label: 'May',
        revenue: 360000,
        vendors: 54,
        stalls: 60,
        compliant: 51,
        nonCompliant: 4,
        establishment: 'Public Market',
    },
    {
        label: 'Jun',
        revenue: 340000,
        vendors: 55,
        stalls: 60,
        compliant: 55,
        nonCompliant: 5,
        establishment: 'Bus Terminal',
    },
    {
        label: 'Jul',
        revenue: 390000,
        vendors: 58,
        stalls: 60,
        compliant: 58,
        nonCompliant: 4,
        establishment: 'Public Gymnasium',
    },
    {
        label: 'Aug',
        revenue: 420000,
        vendors: 61,
        stalls: 60,
        compliant: 60,
        nonCompliant: 3,
        establishment: 'Lambago Cafe',
    },
    {
        label: 'Sep',
        revenue: 405000,
        vendors: 63,
        stalls: 60,
        compliant: 63,
        nonCompliant: 3,
        establishment: 'Public Market',
    },
    {
        label: 'Oct',
        revenue: 445000,
        vendors: 67,
        stalls: 60,
        compliant: 65,
        nonCompliant: 2,
        establishment: 'Bus Terminal',
    },
    {
        label: 'Nov',
        revenue: 470000,
        vendors: 70,
        stalls: 60,
        compliant: 68,
        nonCompliant: 2,
        establishment: 'Public Gymnasium',
    },
    {
        label: 'Dec',
        revenue: 510000,
        vendors: 73,
        stalls: 60,
        compliant: 70,
        nonCompliant: 3,
        establishment: 'Lambago Cafe',
    },
];

const yearlyData = [
    {
        label: '2019',
        revenue: 2800000,
        vendors: 35,
        stalls: 50,
        compliant: 320,
        nonCompliant: 40,
        establishment: 'Public Market',
    },
    {
        label: '2020',
        revenue: 3200000,
        vendors: 42,
        stalls: 55,
        compliant: 375,
        nonCompliant: 35,
        establishment: 'Bus Terminal',
    },
    {
        label: '2021',
        revenue: 3750000,
        vendors: 48,
        stalls: 58,
        compliant: 440,
        nonCompliant: 30,
        establishment: 'Public Gymnasium',
    },
    {
        label: '2022',
        revenue: 4300000,
        vendors: 55,
        stalls: 60,
        compliant: 510,
        nonCompliant: 28,
        establishment: 'Lambago Cafe',
    },
    {
        label: '2023',
        revenue: 4790000,
        vendors: 65,
        stalls: 60,
        compliant: 580,
        nonCompliant: 25,
        establishment: 'Public Market',
    },
    {
        label: '2024',
        revenue: 5200000,
        vendors: 73,
        stalls: 60,
        compliant: 620,
        nonCompliant: 22,
        establishment: 'Bus Terminal',
    },
];

const vendorStatusData = [
    { name: 'Active', value: 285, color: '#2563eb' },
    { name: 'Inactive', value: 45, color: '#ef4444' },
    { name: 'Pending', value: 23, color: '#f59e0b' },
];

const stallOccupancyData = [
    { name: 'Occupied', value: 136, color: '#2563eb' },
    { name: 'Vacant', value: 234, color: '#93c5fd' },
    { name: 'Maintenance', value: 15, color: '#f59e0b' },
];

type Period = 'weekly' | 'monthly' | 'yearly';

const PERIOD_DATA: Record<Period, typeof weeklyData> = {
    weekly: weeklyData,
    monthly: monthlyData,
    yearly: yearlyData,
};

const formatPHP = (v: number) =>
    new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
        maximumFractionDigits: 0,
    }).format(v);

function HeadReports() {
    const [period, setPeriod] = useState<Period>('monthly');
    const printRef = useRef<HTMLDivElement>(null);

    const data = PERIOD_DATA[period];
    const totalRevenue = data.reduce((s, d) => s + d.revenue, 0);
    const totalVendors = data[data.length - 1]?.vendors || 0;
    const totalStalls = data[data.length - 1]?.stalls || 0;
    const totalCompliant = data.reduce((s, d) => s + d.compliant, 0);
    const totalNonCompliant = data.reduce((s, d) => s + d.nonCompliant, 0);
    const complianceRate = (
        (totalCompliant / (totalCompliant + totalNonCompliant)) *
        100
    ).toFixed(1);

    const handlePrint = () => {
        printReportViaIframe('/head/reports/print-rcd?auto_print=1');
    };

    const handleExportCSV = () => {
        const headers = [
            'Period',
            'Revenue',
            'Vendors',
            'Stalls',
            'Compliant',
            'Non-Compliant',
        ];
        const rows = data.map((d) =>
            [
                d.label,
                d.revenue,
                d.vendors,
                d.stalls,
                d.compliant,
                d.nonCompliant,
            ].join(','),
        );
        const csv = [headers.join(','), ...rows].join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `market-report-${period}-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <>
            <Head title="Reports & Analytics" />

            {/* ── Print Styles ──────────────────────────────────────────────── */}
            <style>{`
                @media print {
                    body * { visibility: hidden !important; }
                    #print-area, #print-area * { visibility: visible !important; }
                    #print-area { position: absolute; inset: 0; padding: 28px; font-family: sans-serif; }
                    .no-print { display: none !important; }

                    /* Plain table — no color at all */
                    #print-payment-table {
                        border-collapse: collapse;
                        width: 100%;
                        margin-top: 12px;
                    }
                    #print-payment-table th,
                    #print-payment-table td {
                        border: 1px solid #ccc !important;
                        padding: 6px 10px !important;
                        text-align: left !important;
                        background: transparent !important;
                        color: #000 !important;
                        font-size: 11px !important;
                        font-weight: normal !important;
                    }
                }
            `}</style>

            <div className="p-1.5 sm:p-2 md:p-2.5 bg-slate-100 dark:bg-gray-900 transition-colors duration-300">
                <div className="mx-auto max-w-[1600px] space-y-3">
                    <div className="rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-xs dark:shadow-2xl overflow-hidden transition-colors duration-300 w-full min-w-0">
                        {/* Header Banner */}
                        <div className="relative border-b border-blue-500/20 dark:border-blue-400/30 bg-blue-50/40 dark:bg-blue-900/10 px-3.5 py-2.5 sm:px-4 sm:py-3 backdrop-blur-xl transition-colors duration-300">
                            <div className="relative flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <div className="flex items-center gap-2.5">
                                        <h1 className="text-base sm:text-lg font-bold tracking-tight text-blue-900 dark:text-blue-100 flex items-center gap-2">
                                            <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                            Reports & Analytics
                                        </h1>
                                        <span className="rounded-md border border-blue-600/30 bg-blue-600/15 px-2 py-0.5 text-[11px] font-semibold text-blue-800 dark:border-blue-400/40 dark:bg-blue-400/20 dark:text-blue-300">
                                            Executive Insights
                                        </span>
                                    </div>
                                    <p className="mt-0.5 text-xs font-medium text-blue-700/80 dark:text-blue-300/80">
                                        Comprehensive Market Management
                                        Analytics, Collections, and Compliance
                                        Overview.
                                    </p>
                                </div>

                                <div className="no-print flex flex-wrap items-center gap-2">
                                    {/* Period toggle */}
                                    <div className="flex items-center bg-white/80 dark:bg-slate-800 border border-slate-200 dark:border-gray-700 rounded-md p-0.5 gap-0.5 shadow-2xs">
                                        {(
                                            [
                                                'weekly',
                                                'monthly',
                                                'yearly',
                                            ] as Period[]
                                        ).map((p) => (
                                            <button
                                                key={p}
                                                onClick={() => setPeriod(p)}
                                                className={`px-2.5 py-1 rounded-md text-xs font-semibold capitalize transition-all ${
                                                    period === p
                                                        ? 'bg-blue-600 text-white shadow-2xs'
                                                        : 'text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white'
                                                }`}
                                            >
                                                {p}
                                            </button>
                                        ))}
                                    </div>

                                    <button
                                        onClick={handleExportCSV}
                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white/80 dark:bg-slate-800 border border-slate-200 dark:border-gray-700 text-slate-700 dark:text-gray-200 rounded-md text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 transition-all shadow-2xs h-8"
                                    >
                                        <Download className="w-3.5 h-3.5" />
                                        Export CSV
                                    </button>

                                    <button
                                        onClick={handlePrint}
                                        className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-xs font-semibold shadow-2xs transition-all h-8"
                                    >
                                        <Printer className="w-3.5 h-3.5" />
                                        Print
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Printable Area Container */}
                        <div
                            id="print-area"
                            ref={printRef}
                            className="p-3 sm:p-4 space-y-3.5"
                        >
                            {/* Print-only header */}
                            <div className="hidden print:block mb-3 pb-2 border-b border-gray-300">
                                <h2 className="text-base font-bold text-gray-900">
                                    Market Management Report
                                </h2>
                                <p className="text-[11px] text-gray-500 mt-0.5">
                                    Period:{' '}
                                    <span className="font-semibold capitalize">
                                        {period}
                                    </span>
                                    &nbsp;&nbsp;|&nbsp;&nbsp; Generated:{' '}
                                    {new Date().toLocaleDateString('en-PH', {
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric',
                                    })}
                                </p>
                            </div>

                            {/* METRICS - 4 COLUMNS */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-2.5">
                                {/* Card 1 - Total Revenue */}
                                <div className="relative bg-blue-100/80 dark:bg-blue-950/40 border border-blue-300/50 dark:border-blue-800/40 rounded-xl p-2.5 sm:p-3 shadow-2xs overflow-hidden group">
                                    <div className="absolute top-0 left-0 w-full h-1 bg-blue-600"></div>
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p className="text-[10px] sm:text-[11px] font-semibold text-blue-800 dark:text-blue-300 uppercase tracking-wide">
                                                Total Revenue
                                            </p>
                                            <p className="text-lg sm:text-xl font-bold text-blue-950 dark:text-blue-100 mt-0.5">
                                                {formatPHP(totalRevenue)}
                                            </p>
                                            <p className="text-xs text-blue-700/80 dark:text-blue-400 mt-0.5">
                                                Revenue this period
                                            </p>
                                        </div>
                                        <div className="p-2.5 bg-blue-600 text-white rounded-lg shadow-xs">
                                            <PhilippinePeso className="w-5 h-5" />
                                        </div>
                                    </div>
                                </div>

                                {/* Card 2 - Total Vendors */}
                                <div className="relative bg-emerald-100/70 dark:bg-emerald-950/40 border border-emerald-300/50 dark:border-emerald-800/40 rounded-xl p-4 shadow-xs overflow-hidden group">
                                    <div className="absolute top-0 left-0 w-full h-1 bg-emerald-600"></div>
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300 uppercase tracking-wide">
                                                Total Vendors
                                            </p>
                                            <p className="text-2xl font-bold text-emerald-950 dark:text-emerald-100 mt-1">
                                                {totalVendors}
                                            </p>
                                            <p className="text-xs text-emerald-700/80 dark:text-emerald-400 mt-0.5">
                                                Active registered vendors
                                            </p>
                                        </div>
                                        <div className="p-2.5 bg-emerald-600 text-white rounded-lg shadow-xs">
                                            <Users className="w-5 h-5" />
                                        </div>
                                    </div>
                                </div>

                                {/* Card 3 - Total Stalls */}
                                <div className="relative bg-amber-100/70 dark:bg-amber-950/40 border border-amber-300/50 dark:border-amber-800/40 rounded-xl p-4 shadow-xs overflow-hidden group">
                                    <div className="absolute top-0 left-0 w-full h-1 bg-amber-600"></div>
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p className="text-xs font-semibold text-amber-800 dark:text-amber-300 uppercase tracking-wide">
                                                Total Stalls
                                            </p>
                                            <p className="text-2xl font-bold text-amber-950 dark:text-amber-100 mt-1">
                                                {totalStalls}
                                            </p>
                                            <p className="text-xs text-amber-700/80 dark:text-amber-400 mt-0.5">
                                                Capacity available
                                            </p>
                                        </div>
                                        <div className="p-2.5 bg-amber-600 text-white rounded-lg shadow-xs">
                                            <Building className="w-5 h-5" />
                                        </div>
                                    </div>
                                </div>

                                {/* Card 4 - Compliance Rate */}
                                <div className="relative bg-purple-100/70 dark:bg-purple-950/40 border border-purple-300/50 dark:border-purple-800/40 rounded-xl p-4 shadow-xs overflow-hidden group">
                                    <div className="absolute top-0 left-0 w-full h-1 bg-purple-600"></div>
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p className="text-xs font-semibold text-purple-800 dark:text-purple-300 uppercase tracking-wide">
                                                Compliance Rate
                                            </p>
                                            <p className="text-2xl font-bold text-purple-950 dark:text-purple-100 mt-1">
                                                {complianceRate}%
                                            </p>
                                            <p className="text-xs text-purple-700/80 dark:text-purple-400 mt-0.5">
                                                Payment compliance
                                            </p>
                                        </div>
                                        <div className="p-2.5 bg-purple-600 text-white rounded-lg shadow-xs">
                                            <CheckCircle className="w-5 h-5" />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* CHARTS ROW */}
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
                                {/* Revenue Trend - WIDER */}
                                <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-gray-800 shadow-xs">
                                    <h2 className="font-semibold mb-3 text-slate-900 dark:text-white">
                                        Revenue Trend
                                    </h2>

                                    <div className="h-72">
                                        <ResponsiveContainer
                                            width="100%"
                                            height="100%"
                                        >
                                            <AreaChart data={data}>
                                                <defs>
                                                    <linearGradient
                                                        id="revenueBlue"
                                                        x1="0"
                                                        y1="0"
                                                        x2="0"
                                                        y2="1"
                                                    >
                                                        <stop
                                                            offset="0%"
                                                            stopColor="#3b82f6"
                                                        />
                                                        <stop
                                                            offset="100%"
                                                            stopColor="#1d4ed8"
                                                        />
                                                    </linearGradient>
                                                </defs>
                                                <CartesianGrid strokeDasharray="3 3" />
                                                <XAxis dataKey="label" />
                                                <YAxis
                                                    tickFormatter={(v) =>
                                                        `₱${(v / 1000).toFixed(0)}k`
                                                    }
                                                />
                                                <Tooltip
                                                    formatter={(v) => [
                                                        formatPHP(
                                                            typeof v ===
                                                                'number'
                                                                ? v
                                                                : 0,
                                                        ),
                                                        'Revenue',
                                                    ]}
                                                />
                                                <Area
                                                    type="monotone"
                                                    dataKey="revenue"
                                                    stroke="#3b82f6"
                                                    strokeWidth={2}
                                                    fill="url(#revenueBlue)"
                                                />
                                            </AreaChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>

                                {/* Vendor Status Distribution */}
                                <div className="bg-white p-4 rounded-lg shadow-sm">
                                    <h2 className="font-semibold mb-3 text-gray-900">
                                        Vendor Status
                                    </h2>

                                    <div className="relative h-72">
                                        <ResponsiveContainer
                                            width="100%"
                                            height="100%"
                                        >
                                            <PieChart>
                                                <defs>
                                                    {/* Blue Gradients */}
                                                    <linearGradient
                                                        id="activeBlue"
                                                        x1="0"
                                                        y1="0"
                                                        x2="0"
                                                        y2="1"
                                                    >
                                                        <stop
                                                            offset="0%"
                                                            stopColor="#3b82f6"
                                                        />
                                                        <stop
                                                            offset="100%"
                                                            stopColor="#1d4ed8"
                                                        />
                                                    </linearGradient>

                                                    <linearGradient
                                                        id="inactiveRed"
                                                        x1="0"
                                                        y1="0"
                                                        x2="0"
                                                        y2="1"
                                                    >
                                                        <stop
                                                            offset="0%"
                                                            stopColor="#ef4444"
                                                        />
                                                        <stop
                                                            offset="100%"
                                                            stopColor="#dc2626"
                                                        />
                                                    </linearGradient>

                                                    <linearGradient
                                                        id="pendingAmber"
                                                        x1="0"
                                                        y1="0"
                                                        x2="0"
                                                        y2="1"
                                                    >
                                                        <stop
                                                            offset="0%"
                                                            stopColor="#f59e0b"
                                                        />
                                                        <stop
                                                            offset="100%"
                                                            stopColor="#d97706"
                                                        />
                                                    </linearGradient>
                                                </defs>

                                                <Pie
                                                    data={vendorStatusData}
                                                    cx="50%"
                                                    cy="50%"
                                                    innerRadius={50}
                                                    outerRadius={80}
                                                    paddingAngle={4}
                                                    dataKey="value"
                                                >
                                                    <Cell fill="url(#activeBlue)" />
                                                    <Cell fill="url(#inactiveRed)" />
                                                    <Cell fill="url(#pendingAmber)" />
                                                </Pie>
                                                <Tooltip
                                                    formatter={(v) => [
                                                        typeof v === 'number'
                                                            ? v
                                                            : 0,
                                                        'Vendors',
                                                    ]}
                                                />
                                            </PieChart>
                                        </ResponsiveContainer>

                                        {/* Legend */}
                                        <div className="absolute bottom-0 left-0 right-0 flex justify-center gap-4 text-xs">
                                            {vendorStatusData.map((item) => (
                                                <div
                                                    key={item.name}
                                                    className="flex items-center gap-1"
                                                >
                                                    <div
                                                        className="w-3 h-3 rounded"
                                                        style={{
                                                            backgroundColor:
                                                                item.color,
                                                        }}
                                                    ></div>
                                                    <span>{item.name}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* ADDITIONAL CHARTS ROW */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
                                {/* Stall Occupancy */}
                                <div className="bg-white p-4 rounded-lg shadow-sm">
                                    <h2 className="font-semibold mb-3 text-gray-900">
                                        Stall Occupancy
                                    </h2>

                                    <div className="relative h-72">
                                        <ResponsiveContainer
                                            width="100%"
                                            height="100%"
                                        >
                                            <PieChart>
                                                <defs>
                                                    <linearGradient
                                                        id="occupiedBlue"
                                                        x1="0"
                                                        y1="0"
                                                        x2="0"
                                                        y2="1"
                                                    >
                                                        <stop
                                                            offset="0%"
                                                            stopColor="#3b82f6"
                                                        />
                                                        <stop
                                                            offset="100%"
                                                            stopColor="#1d4ed8"
                                                        />
                                                    </linearGradient>

                                                    <linearGradient
                                                        id="vacantLightBlue"
                                                        x1="0"
                                                        y1="0"
                                                        x2="0"
                                                        y2="1"
                                                    >
                                                        <stop
                                                            offset="0%"
                                                            stopColor="#93c5fd"
                                                        />
                                                        <stop
                                                            offset="100%"
                                                            stopColor="#60a5fa"
                                                        />
                                                    </linearGradient>

                                                    <linearGradient
                                                        id="maintenanceAmber"
                                                        x1="0"
                                                        y1="0"
                                                        x2="0"
                                                        y2="1"
                                                    >
                                                        <stop
                                                            offset="0%"
                                                            stopColor="#f59e0b"
                                                        />
                                                        <stop
                                                            offset="100%"
                                                            stopColor="#d97706"
                                                        />
                                                    </linearGradient>
                                                </defs>

                                                <Pie
                                                    data={stallOccupancyData}
                                                    cx="50%"
                                                    cy="50%"
                                                    innerRadius={50}
                                                    outerRadius={80}
                                                    paddingAngle={4}
                                                    dataKey="value"
                                                >
                                                    <Cell fill="url(#occupiedBlue)" />
                                                    <Cell fill="url(#vacantLightBlue)" />
                                                    <Cell fill="url(#maintenanceAmber)" />
                                                </Pie>
                                                <Tooltip
                                                    formatter={(v) => [
                                                        typeof v === 'number'
                                                            ? v
                                                            : 0,
                                                        'Stalls',
                                                    ]}
                                                />
                                            </PieChart>
                                        </ResponsiveContainer>

                                        {/* Legend */}
                                        <div className="absolute bottom-0 left-0 right-0 flex justify-center gap-4 text-xs">
                                            {stallOccupancyData.map((item) => (
                                                <div
                                                    key={item.name}
                                                    className="flex items-center gap-1"
                                                >
                                                    <div
                                                        className="w-3 h-3 rounded"
                                                        style={{
                                                            backgroundColor:
                                                                item.color,
                                                        }}
                                                    ></div>
                                                    <span>{item.name}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Vendor Compliance Trend */}
                                <div className="bg-white p-4 rounded-lg shadow-sm">
                                    <h2 className="font-semibold mb-3 text-gray-900">
                                        Vendor Compliance Trend
                                    </h2>

                                    <div className="h-72">
                                        <ResponsiveContainer
                                            width="100%"
                                            height="100%"
                                        >
                                            <BarChart data={data}>
                                                <CartesianGrid strokeDasharray="3 3" />
                                                <XAxis dataKey="label" />
                                                <YAxis />
                                                <Tooltip
                                                    formatter={(v) => [
                                                        typeof v === 'number'
                                                            ? v
                                                            : 0,
                                                        'Vendors',
                                                    ]}
                                                />
                                                <Legend />
                                                <Bar
                                                    dataKey="compliant"
                                                    fill="#3b82f6"
                                                    name="Compliant"
                                                    radius={[8, 8, 0, 0]}
                                                />
                                                <Bar
                                                    dataKey="nonCompliant"
                                                    fill="#ef4444"
                                                    name="Non-Compliant"
                                                    radius={[8, 8, 0, 0]}
                                                />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                </div>
                            </div>

                            {/* DATA TABLE */}
                            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                                <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-2">
                                    <FileText className="w-4 h-4 text-gray-400" />
                                    <p className="text-sm font-semibold text-gray-800">
                                        Period Summary
                                    </p>
                                </div>

                                <div className="overflow-x-auto">
                                    <table
                                        id="print-payment-table"
                                        className="w-full text-xs"
                                    >
                                        <thead>
                                            <tr className="bg-gray-50 border-b border-gray-100">
                                                {[
                                                    'Period',
                                                    'Establishment',
                                                    'Revenue',
                                                    'Vendors',
                                                    'Stalls',
                                                    'Compliant',
                                                    'Non-Compliant',
                                                ].map((h) => (
                                                    <th
                                                        key={h}
                                                        className="px-4 py-2.5 text-left text-[10px] uppercase tracking-wider font-semibold text-gray-500"
                                                    >
                                                        {h}
                                                    </th>
                                                ))}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50">
                                            {data.map((d, i) => (
                                                <tr
                                                    key={i}
                                                    className="hover:bg-gray-50/60 transition-colors"
                                                >
                                                    {/* Period */}
                                                    <td className="px-4 py-2.5 font-medium text-gray-800">
                                                        {d.label}
                                                    </td>

                                                    {/* Establishment */}
                                                    <td className="px-4 py-2.5">
                                                        <span
                                                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${establishmentColors[d.establishment]?.bg || 'bg-gray-100'} ${establishmentColors[d.establishment]?.text || 'text-gray-700'}`}
                                                        >
                                                            <Building className="w-3 h-3" />
                                                            {d.establishment}
                                                        </span>
                                                    </td>

                                                    {/* Revenue */}
                                                    <td className="px-4 py-2.5">
                                                        <span className="flex items-center gap-1 font-semibold text-gray-900">
                                                            <PhilippinePeso className="w-3 h-3 text-gray-400" />
                                                            {d.revenue.toLocaleString(
                                                                'en-PH',
                                                            )}
                                                        </span>
                                                    </td>

                                                    {/* Vendors */}
                                                    <td className="px-4 py-2.5 font-medium text-gray-800">
                                                        {d.vendors}
                                                    </td>

                                                    {/* Stalls */}
                                                    <td className="px-4 py-2.5 font-medium text-gray-800">
                                                        {d.stalls}
                                                    </td>

                                                    {/* Compliant */}
                                                    <td className="px-4 py-2.5">
                                                        <span className="flex items-center gap-1">
                                                            <CheckCircle className="w-3 h-3 text-emerald-500" />
                                                            <span className="text-emerald-600 font-medium">
                                                                {d.compliant}
                                                            </span>
                                                        </span>
                                                    </td>

                                                    {/* Non-Compliant */}
                                                    <td className="px-4 py-2.5">
                                                        <span className="flex items-center gap-1">
                                                            <AlertTriangle className="w-3 h-3 text-red-500" />
                                                            <span className="text-red-600 font-medium">
                                                                {d.nonCompliant}
                                                            </span>
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            {/* Print-only footer */}
                            <div className="hidden print:block mt-6 pt-3 border-t border-gray-300 text-[10px] text-gray-400 text-center">
                                Public Market Management System &mdash;
                                Confidential &mdash; Printed{' '}
                                {new Date().toLocaleString('en-PH')}
                            </div>
                        </div>
                        {/* /print-area */}
                    </div>
                </div>
            </div>
        </>
    );
}

HeadReports.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default HeadReports;
