import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/ui/data-table';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { Head, usePage } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import {
    AlertTriangle,
    Building,
    CheckCircle,
    Clock,
    Download,
    FileText,
    PhilippinePeso,
    Printer,
} from 'lucide-react';
import { useState } from 'react';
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

// Chart Data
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

type Period = 'weekly' | 'monthly' | 'yearly';

const PERIOD_DATA: Record<Period, typeof weeklyData> = {
    weekly: weeklyData,
    monthly: monthlyData,
    yearly: yearlyData,
};

interface PaymentHistoryItem {
    type: 'payment' | 'bill';
    id: number;
    ref: string;
    vendor: string;
    amount: number;
    status: string;
    date: string;
}

interface PageProps {
    paymentHistory: PaymentHistoryItem[];
    [key: string]: unknown;
}

const breadcrumbs = [
    {
        title: 'Reports & Analytics',
        href: '/market-supervisor/payment-reports',
    },
];

const formatPHP = (v: number) =>
    new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
        maximumFractionDigits: 0,
    }).format(v);

const getStatusBadge = (status: string) => {
    switch (status) {
        case 'Paid':
            return (
                <Badge className="bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-300 flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" />
                    Paid
                </Badge>
            );
        case 'Partial Pay':
            return (
                <Badge className="bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-300 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Partial Pay
                </Badge>
            );
        case 'Overdue':
            return (
                <Badge className="bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-300 flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    Overdue
                </Badge>
            );
        default:
            return <Badge variant="secondary">{status}</Badge>;
    }
};

export default function PaymentReports() {
    const [period, setPeriod] = useState<Period>('monthly');
    const { paymentHistory } = usePage<PageProps>().props;

    const data = PERIOD_DATA[period];
    const totalRevenue = data.reduce((s, d) => s + d.revenue, 0);
    const totalCompleted = data.reduce((s, d) => s + d.completed, 0);
    const totalPending = data.reduce((s, d) => s + d.pending, 0);

    const handleExportCSV = () => {
        const headers = ['Reference', 'Vendor', 'Amount', 'Status', 'Date'];
        const rows = paymentHistory.map((p) =>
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

    const columns: ColumnDef<PaymentHistoryItem>[] = [
        {
            accessorKey: 'ref',
            header: 'Reference',
            cell: ({ row }) => (
                <span className="font-mono bg-blue-100/50 text-blue-700 dark:text-blue-300 px-1.5 py-0.5 rounded text-[11px]">
                    {row.original.ref}
                </span>
            ),
        },
        {
            accessorKey: 'vendor',
            header: 'Vendor',
            cell: ({ row }) => (
                <span className="font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    {row.original.vendor}
                </span>
            ),
        },
        {
            accessorKey: 'amount',
            header: 'Amount',
            cell: ({ row }) => (
                <span className="flex items-center gap-1 font-semibold text-slate-900 dark:text-slate-100">
                    <PhilippinePeso className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                    {row.original.amount.toLocaleString('en-PH')}.00
                </span>
            ),
        },
        {
            accessorKey: 'status',
            header: 'Status',
            cell: ({ row }) => getStatusBadge(row.original.status),
        },
        {
            accessorKey: 'date',
            header: 'Date',
            cell: ({ row }) => (
                <span className="text-slate-600/70 dark:text-slate-400/70 whitespace-nowrap">
                    {row.original.date}
                </span>
            ),
        },
    ];

    const BulkActions = ({
        selectedRows,
        onClearSelection,
    }: {
        selectedRows: PaymentHistoryItem[];
        onClearSelection: () => void;
    }) => {
        return (
            <div className="flex items-center gap-3">
                <button
                    onClick={() => {
                        const headers = [
                            'Reference',
                            'Vendor',
                            'Amount',
                            'Status',
                            'Date',
                        ];
                        const rows = selectedRows.map((p) =>
                            [
                                p.ref,
                                `"${p.vendor}"`,
                                p.amount,
                                p.status,
                                p.date,
                            ].join(','),
                        );
                        const csv = [headers.join(','), ...rows].join('\n');
                        const blob = new Blob([csv], { type: 'text/csv' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `payment-report-selected-${period}-${new Date().toISOString().slice(0, 10)}.csv`;
                        a.click();
                        URL.revokeObjectURL(url);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-500 text-white text-xs font-medium rounded-lg hover:bg-blue-600 transition-all"
                >
                    <Download className="w-3.5 h-3.5" />
                    Export Selected
                </button>
                <button
                    onClick={onClearSelection}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-200 text-slate-700 text-xs font-medium rounded-lg hover:bg-slate-300 transition-all dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600"
                >
                    Clear Selection
                </button>
            </div>
        );
    };

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Reports & Analytics" />

            <div className="min-h-screen p-2 md:p-3 bg-slate-100 dark:bg-gray-900 transition-colors duration-300">
                <div className="max-w-7xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-slate-200/50 dark:border-gray-700/50 p-4">
                    {/* Header */}
                    <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                        <div>
                            <h1 className="text-xl font-bold text-blue-900 dark:text-blue-100">
                                Reports & Analytics
                            </h1>
                            <p className="text-blue-700/80 dark:text-blue-300/80 text-sm mt-0.5">
                                Payment activity overview
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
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
                                onClick={() => window.print()}
                                className="flex items-center gap-1.5 px-3 py-2 bg-blue-600 text-white text-xs font-medium rounded-lg hover:bg-blue-700 transition-all"
                            >
                                <Printer className="w-3.5 h-3.5" />
                                Print
                            </button>
                        </div>
                    </div>

                    {/* METRICS - 4 COLUMNS */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 mb-4">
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
                            <PhilippinePeso className="w-5 h-5" />
                        </div>

                        {/* Card 2 - Paid */}
                        <div className="bg-blue-400 p-3 rounded-lg text-white flex justify-between shadow-sm hover:shadow-md transition-all duration-200">
                            <div>
                                <p className="text-xs font-medium">Paid</p>
                                <p className="text-lg font-bold">
                                    {totalCompleted}
                                </p>
                                <p className="text-xs font-medium">Payments</p>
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
                                <p className="text-xs font-medium">Payments</p>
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
                                <p className="text-xs font-medium">Current</p>
                            </div>
                            <Building className="w-5 h-5" />
                        </div>
                    </div>

                    {/* CHARTS ROW */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 mb-4">
                        {/* Revenue Trend - WIDER */}
                        <div className="lg:col-span-2 bg-slate-50/80 dark:bg-gray-800/80 p-3 rounded-lg shadow-sm border border-slate-200/50 dark:border-gray-700/50 backdrop-blur-sm transition-colors duration-300">
                            <h2 className="font-semibold mb-3 text-gray-900 dark:text-white">
                                Revenue Trend
                            </h2>

                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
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
                                <ResponsiveContainer width="100%" height="100%">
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
                                                typeof v === 'number' ? v : 0,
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

                    {/* Payment History Table with DataTable */}
                    <div className="bg-slate-50/80 dark:bg-gray-800/80 rounded-xl border border-slate-200/50 dark:border-gray-700/50 shadow-sm overflow-hidden backdrop-blur-sm transition-colors duration-300">
                        <div className="px-4 py-3 border-b border-blue-200/50 dark:border-blue-500/20 flex items-center gap-2 transition-colors duration-300">
                            <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                            <p className="text-sm font-semibold text-blue-900 dark:text-blue-100">
                                Payment History
                            </p>
                        </div>

                        <DataTable
                            columns={columns}
                            data={paymentHistory}
                            enableRowSelection={true}
                            bulkActions={BulkActions}
                            emptyMessage="No payment history found"
                        />
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
