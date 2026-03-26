import { Head } from '@inertiajs/react';
import {
    AlertTriangle,
    Building,
    CheckCircle,
    Clock,
    DollarSign,
    Download,
    FileText,
    PhilippinePeso,
    Printer,
} from 'lucide-react';
import { useRef, useState } from 'react';
import {
    Area,
    AreaChart,
    CartesianGrid,
    Cell,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';

// ─── Breadcrumbs ─────────────────────────────────────────────────────────────
const breadcrumbs = [
    {
        title: 'Reports & Analytics',
        href: '/market-supervisor/payment-reports',
    },
];

// ─── Chart Data ───────────────────────────────────────────────────────────────
const weeklyData = [
    { label: 'Mon', revenue: 42000, completed: 6, pending: 2 },
    { label: 'Tue', revenue: 58000, completed: 9, pending: 2 },
    { label: 'Wed', revenue: 37000, completed: 5, pending: 2 },
    { label: 'Thu', revenue: 65000, completed: 12, pending: 2 },
    { label: 'Fri', revenue: 73000, completed: 14, pending: 2 },
    { label: 'Sat', revenue: 88000, completed: 18, pending: 2 },
    { label: 'Sun', revenue: 51000, completed: 8, pending: 2 },
];

const monthlyData = [
    { label: 'Jan', revenue: 280000, completed: 38, pending: 7 },
    { label: 'Feb', revenue: 320000, completed: 42, pending: 6 },
    { label: 'Mar', revenue: 350000, completed: 47, pending: 5 },
    { label: 'Apr', revenue: 310000, completed: 48, pending: 7 },
    { label: 'May', revenue: 360000, completed: 50, pending: 7 },
    { label: 'Jun', revenue: 340000, completed: 51, pending: 7 },
    { label: 'Jul', revenue: 390000, completed: 54, pending: 6 },
    { label: 'Aug', revenue: 420000, completed: 58, pending: 5 },
    { label: 'Sep', revenue: 405000, completed: 55, pending: 6 },
    { label: 'Oct', revenue: 445000, completed: 60, pending: 5 },
    { label: 'Nov', revenue: 470000, completed: 62, pending: 5 },
    { label: 'Dec', revenue: 510000, completed: 65, pending: 5 },
];

const yearlyData = [
    { label: '2020', revenue: 2800000, completed: 320, pending: 40 },
    { label: '2021', revenue: 3200000, completed: 375, pending: 35 },
    { label: '2022', revenue: 3750000, completed: 440, pending: 30 },
    { label: '2023', revenue: 4300000, completed: 510, pending: 28 },
    { label: '2024', revenue: 4790000, completed: 580, pending: 25 },
];

// ─── Payment History ──────────────────────────────────────────────────────────
const samplePaymentHistory = [
    {
        ref: 'PAY-2024-001',
        vendor: 'Juan Santos',
        amount: 3500,
        status: 'Paid',
        date: 'Jan 15, 2024',
    },
    {
        ref: 'PAY-2024-002',
        vendor: 'Maria Reyes',
        amount: 2800,
        status: 'Partial Pay',
        date: 'Jan 16, 2024',
    },
    {
        ref: 'PAY-2024-003',
        vendor: 'Carlos Mendoza',
        amount: 450,
        status: 'Overdue',
        date: 'Jan 14, 2024',
    },
    {
        ref: 'PAY-2024-004',
        vendor: 'Elena Cruz',
        amount: 3200,
        status: 'Paid',
        date: 'Jan 17, 2024',
    },
    {
        ref: 'PAY-2024-005',
        vendor: 'Roberto Tan',
        amount: 2900,
        status: 'Paid',
        date: 'Jan 13, 2024',
    },
    {
        ref: 'PAY-2024-006',
        vendor: 'Linda Martinez',
        amount: 2750,
        status: 'Partial Pay',
        date: 'Jan 10, 2024',
    },
    {
        ref: 'PAY-2024-007',
        vendor: 'Antonio Garcia',
        amount: 3800,
        status: 'Paid',
        date: 'Jan 18, 2024',
    },
    {
        ref: 'PAY-2024-008',
        vendor: 'Rosa Flores',
        amount: 3100,
        status: 'Partial Pay',
        date: 'Jan 19, 2024',
    },
    {
        ref: 'PAY-2024-009',
        vendor: 'Felipe Del Rosario',
        amount: 4200,
        status: 'Paid',
        date: 'Jan 20, 2024',
    },
    {
        ref: 'PAY-2024-010',
        vendor: 'Carmen Santiago',
        amount: 2600,
        status: 'Paid',
        date: 'Jan 21, 2024',
    },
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

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function PaymentReports() {
    const [period, setPeriod] = useState<Period>('monthly');
    const printRef = useRef<HTMLDivElement>(null);

    const data = PERIOD_DATA[period];
    const totalRevenue = data.reduce((s, d) => s + d.revenue, 0);
    const totalCompleted = data.reduce((s, d) => s + d.completed, 0);
    const totalPending = data.reduce((s, d) => s + d.pending, 0);

    const handlePrint = () => window.print();

    const handleExportCSV = () => {
        const headers = ['Reference', 'Vendor', 'Amount', 'Status', 'Date'];
        const rows = samplePaymentHistory.map((p) =>
            [p.ref, `"${p.vendor}"`, p.amount, p.status, p.date].join(','),
        );
        const csv = [headers.join(','), ...rows].join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `payment-report-${period}-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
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
                        border: 1px solid #bbb !important;
                        padding: 5px 9px !important;
                        background: #fff !important;
                        color: #000 !important;
                        font-size: 11px !important;
                        text-align: left !important;
                    }
                    #print-payment-table th {
                        font-weight: 700 !important;
                        background: #f0f0f0 !important;
                        text-transform: uppercase;
                        font-size: 9px !important;
                        letter-spacing: 0.05em;
                    }
                    /* Hide icons inside table cells */
                    #print-payment-table svg { display: none !important; }
                    /* Remove badge styling */
                    #print-payment-table span {
                        background: none !important;
                        color: #000 !important;
                        border: none !important;
                        padding: 0 !important;
                        border-radius: 0 !important;
                        font-size: 11px !important;
                        font-weight: normal !important;
                    }
                }
            `}</style>

            <div className="min-h-screen p-2 md:p-3 bg-slate-100 dark:bg-gray-900 transition-colors duration-300">
                {/* ── Main Container ──────────────────────────────────────────── */}
                <div className="max-w-7xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-slate-200/50 dark:border-gray-700/50 p-4">
                    {/* ── Header ────────────────────────────────────────────────── */}
                    <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                        <div>
                            <h1 className="text-xl font-bold text-blue-900 dark:text-blue-100">
                                Reports & Analytics
                            </h1>
                            <p className="text-blue-700/80 dark:text-blue-300/80 text-sm mt-0.5">
                                Payment activity overview
                            </p>
                        </div>

                        <div className="no-print flex flex-wrap items-center gap-2">
                            {/* Period toggle */}
                            <div className="flex items-center bg-slate-50/80 dark:bg-gray-800/80 border border-slate-200/50 dark:border-gray-700/50 rounded-lg p-1 gap-0.5 backdrop-blur-sm transition-colors duration-300">
                                {(
                                    ['weekly', 'monthly', 'yearly'] as Period[]
                                ).map((p) => (
                                    <button
                                        key={p}
                                        onClick={() => setPeriod(p)}
                                        className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-all ${
                                            period === p
                                                ? 'bg-blue-600 text-white shadow-sm'
                                                : 'text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200'
                                        }`}
                                    >
                                        {p}
                                    </button>
                                ))}
                            </div>

                            <button
                                onClick={handleExportCSV}
                                className="flex items-center gap-1.5 px-3 py-2 bg-slate-50/80 dark:bg-gray-800/80 border border-slate-200/50 dark:border-gray-700/50 text-gray-600 text-xs font-medium rounded-lg hover:border-blue-300 hover:text-blue-600 transition-all backdrop-blur-sm transition-colors duration-300"
                            >
                                <Download className="w-3.5 h-3.5" />
                                Export CSV
                            </button>

                            <button
                                onClick={handlePrint}
                                className="flex items-center gap-1.5 px-3 py-2 bg-blue-600 text-white text-xs font-medium rounded-lg hover:bg-blue-700 transition-all"
                            >
                                <Printer className="w-3.5 h-3.5" />
                                Print
                            </button>
                        </div>
                    </div>

                    {/* ── Printable Area ────────────────────────────────────────── */}
                    <div id="print-area" ref={printRef}>
                        {/* Print-only header */}
                        <div className="hidden print:block mb-4 pb-3 border-b border-gray-300">
                            <h2 className="text-lg font-bold text-gray-900">
                                Payment Report
                            </h2>
                            <p className="text-xs text-gray-500 mt-0.5">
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
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                            {/* Card 1 - Total Revenue */}
                            <div className="bg-blue-500 p-3 rounded-lg text-white flex justify-between shadow-sm hover:shadow-md transition-all duration-200">
                                <div>
                                    <p className="text-xs font-medium">
                                        Total Revenue
                                    </p>
                                    <p className="text-lg font-bold">
                                        {formatPHP(totalRevenue)}
                                    </p>
                                    <p className="text-xs font-medium">
                                        This period
                                    </p>
                                </div>
                                <DollarSign className="w-5 h-5" />
                            </div>

                            {/* Card 2 - Paid */}
                            <div className="bg-blue-400 p-3 rounded-lg text-white flex justify-between shadow-sm hover:shadow-md transition-all duration-200">
                                <div>
                                    <p className="text-xs font-medium">Paid</p>
                                    <p className="text-lg font-bold">
                                        {totalCompleted}
                                    </p>
                                    <p className="text-xs font-medium">
                                        Payments
                                    </p>
                                </div>
                                <CheckCircle className="w-5 h-5" />
                            </div>

                            {/* Card 3 - Partial Pay */}
                            <div className="bg-blue-300 p-3 rounded-lg text-white flex justify-between shadow-sm hover:shadow-md transition-all duration-200">
                                <div>
                                    <p className="text-xs font-medium">
                                        Partial Pay
                                    </p>
                                    <p className="text-lg font-bold">
                                        {totalPending}
                                    </p>
                                    <p className="text-xs font-medium">
                                        Payments
                                    </p>
                                </div>
                                <Clock className="w-5 h-5" />
                            </div>

                            {/* Card 4 - Occupancy Rate */}
                            <div className="bg-blue-600 p-3 rounded-lg text-white flex justify-between shadow-sm hover:shadow-md transition-all duration-200">
                                <div>
                                    <p className="text-xs font-medium">
                                        Occupancy Rate
                                    </p>
                                    <p className="text-lg font-bold">75%</p>
                                    <p className="text-xs font-medium">
                                        Current
                                    </p>
                                </div>
                                <Building className="w-5 h-5" />
                            </div>
                        </div>

                        {/* CHARTS ROW */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 mb-3">
                            {/* Revenue Trend - WIDER */}
                            <div className="lg:col-span-2 bg-slate-50/80 dark:bg-gray-800/80 p-3 rounded-lg shadow-sm border border-slate-200/50 dark:border-gray-700/50 backdrop-blur-sm transition-colors duration-300">
                                <h2 className="font-semibold mb-3 text-gray-900 dark:text-white">
                                    Revenue Trend
                                </h2>

                                <div className="h-64">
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
                                                formatter={(value) => [
                                                    `₱${typeof value === 'number' ? value.toLocaleString() : '0'}`,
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

                            {/* Payment Status Distribution */}
                            <div className="bg-slate-50/80 dark:bg-gray-800/80 p-3 rounded-lg shadow-sm border border-slate-200/50 dark:border-gray-700/50 backdrop-blur-sm transition-colors duration-300">
                                <h2 className="font-semibold mb-3 text-gray-900 dark:text-white">
                                    Payment Status
                                </h2>

                                <div className="relative h-64">
                                    <ResponsiveContainer
                                        width="100%"
                                        height="100%"
                                    >
                                        <PieChart>
                                            <defs>
                                                {/* Blue Gradients */}
                                                <linearGradient
                                                    id="paidBlue"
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
                                                    id="partialBlue"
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
                                                    id="overdueRed"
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
                                            </defs>

                                            <Pie
                                                data={[
                                                    {
                                                        name: 'Paid',
                                                        value: totalCompleted,
                                                    },
                                                    {
                                                        name: 'Partial Pay',
                                                        value: totalPending,
                                                    },
                                                    {
                                                        name: 'Overdue',
                                                        value: 2,
                                                    },
                                                ]}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={50}
                                                outerRadius={80}
                                                paddingAngle={4}
                                                dataKey="value"
                                            >
                                                <Cell fill="url(#paidBlue)" />
                                                <Cell fill="url(#partialBlue)" />
                                                <Cell fill="url(#overdueRed)" />
                                            </Pie>
                                            <Tooltip
                                                formatter={(v) => [
                                                    typeof v === 'number'
                                                        ? v
                                                        : 0,
                                                    'Payments',
                                                ]}
                                            />
                                        </PieChart>
                                    </ResponsiveContainer>

                                    {/* Legend */}
                                    <div className="absolute bottom-0 left-0 right-0 flex justify-center gap-4 text-xs">
                                        <div className="flex items-center gap-1">
                                            <div className="w-3 h-3 rounded bg-blue-500"></div>
                                            <span className="text-blue-800 dark:text-blue-200">
                                                Paid
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <div className="w-3 h-3 rounded bg-blue-300"></div>
                                            <span className="text-blue-800 dark:text-blue-200">
                                                Partial
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <div className="w-3 h-3 rounded bg-red-500"></div>
                                            <span className="text-blue-800 dark:text-blue-200">
                                                Overdue
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* ── Payment History Table ──────────────────────────────── */}
                        <div className="bg-slate-50/80 dark:bg-gray-800/80 rounded-xl border border-slate-200/50 dark:border-gray-700/50 shadow-sm overflow-hidden backdrop-blur-sm transition-colors duration-300">
                            <div className="px-4 py-3 border-b border-blue-200/50 dark:border-blue-500/20 flex items-center gap-2 transition-colors duration-300">
                                <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                <p className="text-sm font-semibold text-blue-900 dark:text-blue-100">
                                    Payment History
                                </p>
                            </div>

                            <div className="overflow-x-auto">
                                <table
                                    id="print-payment-table"
                                    className="w-full text-xs"
                                >
                                    <thead>
                                        <tr className="bg-slate-100/50 dark:bg-gray-800/50 border-b border-slate-200/30 dark:border-gray-700/30 transition-colors duration-300">
                                            {[
                                                'Reference',
                                                'Vendor',
                                                'Amount',
                                                'Status',
                                                'Date',
                                            ].map((h) => (
                                                <th
                                                    key={h}
                                                    className="px-4 py-2.5 text-left text-[10px] uppercase tracking-wider font-semibold text-blue-700 dark:text-blue-300"
                                                >
                                                    {h}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-blue-200/20 dark:divide-blue-500/20 transition-colors duration-300">
                                        {samplePaymentHistory.map((p, i) => (
                                            <tr
                                                key={i}
                                                className="hover:bg-blue-50/60 dark:hover:bg-blue-900/20 transition-colors duration-200"
                                            >
                                                {/* Reference */}
                                                <td className="px-4 py-2.5">
                                                    <span className="font-mono bg-blue-100/50 text-blue-700 dark:text-blue-300 px-1.5 py-0.5 rounded text-[11px]">
                                                        {p.ref}
                                                    </span>
                                                </td>

                                                {/* Vendor */}
                                                <td className="px-4 py-2.5 font-medium text-blue-900 dark:text-blue-100 whitespace-nowrap">
                                                    {p.vendor}
                                                </td>

                                                {/* Amount */}
                                                <td className="px-4 py-2.5">
                                                    <span className="flex items-center gap-1 font-semibold text-blue-900 dark:text-blue-100">
                                                        <PhilippinePeso className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                                                        {p.amount.toLocaleString(
                                                            'en-PH',
                                                        )}
                                                        .00
                                                    </span>
                                                </td>

                                                {/* Status */}
                                                <td className="px-4 py-2.5">
                                                    <span className="flex items-center gap-1">
                                                        {p.status ===
                                                            'Paid' && (
                                                            <CheckCircle className="w-3 h-3 text-emerald-500" />
                                                        )}
                                                        {p.status ===
                                                            'Partial Pay' && (
                                                            <Clock className="w-3 h-3 text-amber-500" />
                                                        )}
                                                        {p.status ===
                                                            'Overdue' && (
                                                            <AlertTriangle className="w-3 h-3 text-red-500" />
                                                        )}
                                                        <span
                                                            className={`text-[11px] font-medium ${
                                                                p.status ===
                                                                'Paid'
                                                                    ? 'text-blue-700 dark:text-blue-300'
                                                                    : p.status ===
                                                                        'Partial Pay'
                                                                      ? 'text-blue-600 dark:text-blue-400'
                                                                      : 'text-red-600 dark:text-red-400'
                                                            }`}
                                                        >
                                                            {p.status}
                                                        </span>
                                                    </span>
                                                </td>

                                                {/* Date */}
                                                <td className="px-4 py-2.5 text-blue-600/70 dark:text-blue-400/70 whitespace-nowrap">
                                                    {p.date}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Print-only footer */}
                        <div className="hidden print:block mt-6 pt-3 border-t border-gray-300 text-[10px] text-gray-400 text-center">
                            Public Market Management System &mdash; Confidential
                            &mdash; Printed {new Date().toLocaleString('en-PH')}
                        </div>
                    </div>
                    {/* /print-area */}
                </div>
            </div>
        </AppSidebarLayout>
    );
}
