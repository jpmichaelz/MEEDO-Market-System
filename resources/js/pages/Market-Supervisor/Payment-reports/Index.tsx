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
    Bar,
    BarChart,
    CartesianGrid,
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
        type: 'Rental',
        status: 'Completed',
        date: 'Jan 15, 2024',
    },
    {
        ref: 'PAY-2024-002',
        vendor: 'Maria Reyes',
        amount: 2800,
        type: 'Rental',
        status: 'Pending',
        date: 'Jan 16, 2024',
    },
    {
        ref: 'PAY-2024-003',
        vendor: 'Carlos Mendoza',
        amount: 450,
        type: 'Water Bill',
        status: 'Overdue',
        date: 'Jan 14, 2024',
    },
    {
        ref: 'PAY-2024-004',
        vendor: 'Elena Cruz',
        amount: 3200,
        type: 'Rental',
        status: 'Completed',
        date: 'Jan 17, 2024',
    },
    {
        ref: 'PAY-2024-005',
        vendor: 'Roberto Tan',
        amount: 2900,
        type: 'Water Bill',
        status: 'Completed',
        date: 'Jan 13, 2024',
    },
    {
        ref: 'PAY-2024-006',
        vendor: 'Linda Martinez',
        amount: 2750,
        type: 'Rental',
        status: 'Pending',
        date: 'Jan 10, 2024',
    },
    {
        ref: 'PAY-2024-007',
        vendor: 'Antonio Garcia',
        amount: 3800,
        type: 'Rental',
        status: 'Completed',
        date: 'Jan 18, 2024',
    },
    {
        ref: 'PAY-2024-008',
        vendor: 'Rosa Flores',
        amount: 3100,
        type: 'Water Bill',
        status: 'Pending',
        date: 'Jan 19, 2024',
    },
    {
        ref: 'PAY-2024-009',
        vendor: 'Felipe Del Rosario',
        amount: 4200,
        type: 'Rental',
        status: 'Completed',
        date: 'Jan 20, 2024',
    },
    {
        ref: 'PAY-2024-010',
        vendor: 'Carmen Santiago',
        amount: 2600,
        type: 'Water Bill',
        status: 'Completed',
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
        const headers = [
            'Reference',
            'Vendor',
            'Amount',
            'Type',
            'Status',
            'Date',
        ];
        const rows = samplePaymentHistory.map((p) =>
            [p.ref, `"${p.vendor}"`, p.amount, p.type, p.status, p.date].join(
                ',',
            ),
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

            <div className="min-h-screen p-4 md:p-6 bg-gray-50">
                {/* ── Header ────────────────────────────────────────────────── */}
                <div className="mb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            Reports & Analytics
                        </h1>
                        <p className="text-gray-500 text-sm mt-0.5">
                            Payment activity overview
                        </p>
                    </div>

                    <div className="no-print flex flex-wrap items-center gap-2">
                        {/* Period toggle */}
                        <div className="flex items-center bg-white border border-gray-200 rounded-lg p-1 gap-0.5">
                            {(['weekly', 'monthly', 'yearly'] as Period[]).map(
                                (p) => (
                                    <button
                                        key={p}
                                        onClick={() => setPeriod(p)}
                                        className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-all ${
                                            period === p
                                                ? 'bg-blue-600 text-white shadow-sm'
                                                : 'text-gray-500 hover:text-gray-800'
                                        }`}
                                    >
                                        {p}
                                    </button>
                                ),
                            )}
                        </div>

                        <button
                            onClick={handleExportCSV}
                            className="flex items-center gap-1.5 px-3 py-2 bg-white border border-gray-200 text-gray-600 text-xs font-medium rounded-lg hover:border-blue-300 hover:text-blue-600 transition-all"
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

                    {/* ── KPI Cards ─────────────────────────────────────────── */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
                        <KpiCard
                            icon={DollarSign}
                            label="Total Revenue"
                            value={formatPHP(totalRevenue)}
                            color="blue"
                        />
                        <KpiCard
                            icon={CheckCircle}
                            label="Completed"
                            value={String(totalCompleted)}
                            color="emerald"
                        />
                        <KpiCard
                            icon={Clock}
                            label="Pending"
                            value={String(totalPending)}
                            color="amber"
                        />
                        <KpiCard
                            icon={Building}
                            label="Occupancy Rate"
                            value="75%"
                            color="violet"
                        />
                    </div>

                    {/* ── Charts ────────────────────────────────────────────── */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
                        {/* Revenue */}
                        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
                            <p className="text-sm font-semibold text-gray-800 mb-3">
                                Revenue Trend
                            </p>
                            <ResponsiveContainer width="100%" height={190}>
                                <AreaChart
                                    data={data}
                                    margin={{
                                        top: 4,
                                        right: 6,
                                        left: 0,
                                        bottom: 0,
                                    }}
                                >
                                    <defs>
                                        <linearGradient
                                            id="revGrad"
                                            x1="0"
                                            y1="0"
                                            x2="0"
                                            y2="1"
                                        >
                                            <stop
                                                offset="5%"
                                                stopColor="#2563eb"
                                                stopOpacity={0.12}
                                            />
                                            <stop
                                                offset="95%"
                                                stopColor="#2563eb"
                                                stopOpacity={0}
                                            />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        stroke="#f3f4f6"
                                    />
                                    <XAxis
                                        dataKey="label"
                                        stroke="#9ca3af"
                                        fontSize={11}
                                        tickLine={false}
                                        axisLine={false}
                                    />
                                    <YAxis
                                        stroke="#9ca3af"
                                        fontSize={11}
                                        tickLine={false}
                                        axisLine={false}
                                        tickFormatter={(v) =>
                                            `₱${(v / 1000).toFixed(0)}k`
                                        }
                                    />
                                    <Tooltip
                                        formatter={(v: number | undefined) => [
                                            formatPHP(v || 0),
                                            'Revenue',
                                        ]}
                                        contentStyle={{
                                            background: '#fff',
                                            border: '1px solid #e5e7eb',
                                            borderRadius: 8,
                                            fontSize: 12,
                                        }}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="revenue"
                                        stroke="#2563eb"
                                        strokeWidth={2}
                                        fill="url(#revGrad)"
                                        dot={false}
                                        activeDot={{ r: 4, fill: '#2563eb' }}
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>

                        {/* Completed vs Pending */}
                        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
                            <p className="text-sm font-semibold text-gray-800 mb-3">
                                Completed vs Pending
                            </p>
                            <ResponsiveContainer width="100%" height={190}>
                                <BarChart
                                    data={data}
                                    margin={{
                                        top: 4,
                                        right: 6,
                                        left: 0,
                                        bottom: 0,
                                    }}
                                    barGap={2}
                                >
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        stroke="#f3f4f6"
                                    />
                                    <XAxis
                                        dataKey="label"
                                        stroke="#9ca3af"
                                        fontSize={11}
                                        tickLine={false}
                                        axisLine={false}
                                    />
                                    <YAxis
                                        stroke="#9ca3af"
                                        fontSize={11}
                                        tickLine={false}
                                        axisLine={false}
                                    />
                                    <Tooltip
                                        contentStyle={{
                                            background: '#fff',
                                            border: '1px solid #e5e7eb',
                                            borderRadius: 8,
                                            fontSize: 12,
                                        }}
                                    />
                                    <Bar
                                        dataKey="completed"
                                        name="Completed"
                                        fill="#10b981"
                                        radius={[4, 4, 0, 0]}
                                        maxBarSize={18}
                                    />
                                    <Bar
                                        dataKey="pending"
                                        name="Pending"
                                        fill="#f59e0b"
                                        radius={[4, 4, 0, 0]}
                                        maxBarSize={18}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* ── Payment History Table ──────────────────────────────── */}
                    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                        <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-2">
                            <FileText className="w-4 h-4 text-gray-400" />
                            <p className="text-sm font-semibold text-gray-800">
                                Payment History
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
                                            'Reference',
                                            'Vendor',
                                            'Amount',
                                            'Type',
                                            'Status',
                                            'Date',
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
                                    {samplePaymentHistory.map((p, i) => (
                                        <tr
                                            key={i}
                                            className="hover:bg-gray-50/60 transition-colors"
                                        >
                                            {/* Reference */}
                                            <td className="px-4 py-2.5">
                                                <span className="font-mono bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded text-[11px]">
                                                    {p.ref}
                                                </span>
                                            </td>

                                            {/* Vendor */}
                                            <td className="px-4 py-2.5 font-medium text-gray-800 whitespace-nowrap">
                                                {p.vendor}
                                            </td>

                                            {/* Amount */}
                                            <td className="px-4 py-2.5">
                                                <span className="flex items-center gap-1 font-semibold text-gray-900">
                                                    <PhilippinePeso className="w-3 h-3 text-gray-400" />
                                                    {p.amount.toLocaleString(
                                                        'en-PH',
                                                    )}
                                                    .00
                                                </span>
                                            </td>

                                            {/* Type */}
                                            <td className="px-4 py-2.5">
                                                <span
                                                    className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
                                                        p.type === 'Rental'
                                                            ? 'bg-blue-50 text-blue-700'
                                                            : 'bg-violet-50 text-violet-700'
                                                    }`}
                                                >
                                                    {p.type}
                                                </span>
                                            </td>

                                            {/* Status */}
                                            <td className="px-4 py-2.5">
                                                <span className="flex items-center gap-1">
                                                    {p.status ===
                                                        'Completed' && (
                                                        <CheckCircle className="w-3 h-3 text-emerald-500" />
                                                    )}
                                                    {p.status === 'Pending' && (
                                                        <Clock className="w-3 h-3 text-amber-500" />
                                                    )}
                                                    {p.status === 'Overdue' && (
                                                        <AlertTriangle className="w-3 h-3 text-red-500" />
                                                    )}
                                                    <span
                                                        className={`text-[11px] font-medium ${
                                                            p.status ===
                                                            'Completed'
                                                                ? 'text-emerald-600'
                                                                : p.status ===
                                                                    'Pending'
                                                                  ? 'text-amber-600'
                                                                  : 'text-red-600'
                                                        }`}
                                                    >
                                                        {p.status}
                                                    </span>
                                                </span>
                                            </td>

                                            {/* Date */}
                                            <td className="px-4 py-2.5 text-gray-500 whitespace-nowrap">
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
        </AppSidebarLayout>
    );
}

// ─── KPI Card ─────────────────────────────────────────────────────────────────
function KpiCard({
    icon: Icon,
    label,
    value,
    color,
}: {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    value: string;
    color: 'blue' | 'emerald' | 'amber' | 'violet';
}) {
    const palette: Record<string, string> = {
        blue: 'bg-blue-50 text-blue-600',
        emerald: 'bg-emerald-50 text-emerald-600',
        amber: 'bg-amber-50 text-amber-600',
        violet: 'bg-violet-50 text-violet-600',
    };

    return (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex items-center gap-3">
            <div className={`p-2.5 rounded-xl shrink-0 ${palette[color]}`}>
                <Icon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
                <p className="text-lg font-bold text-gray-900 leading-tight truncate">
                    {value}
                </p>
                <p className="text-[11px] text-gray-500 mt-0.5">{label}</p>
            </div>
        </div>
    );
}
