import { Head, Link } from '@inertiajs/react';
import {
    AlertTriangle,
    CheckCircle,
    Clock,
    DollarSign,
    Download,
    FileText,
    SquareArrowOutUpRight,
} from 'lucide-react';
import { useState } from 'react';

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

import { route } from 'ziggy-js';
import CompactRecentActivities from '@/components/CompactRecentActivities';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/rcc/dashboard' },
];

interface DashboardStats {
    totalRevenue: number;
    paidPayments: number;
    partialPayments: number;
    overduePayments: number;
}

interface RecentTransaction {
    id: number;
    reference: string;
    vendor_name: string;
    amount: number;
    status: 'paid' | 'partial' | 'overdue';
    date: string;
    payment_type: string;
}

interface RevenueDashboardProps {
    stats: DashboardStats;
    recentTransactions: RecentTransaction[];
}

const formatPHP = (v: number) =>
    new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
        maximumFractionDigits: 0,
    }).format(v);

export default function RevenueDashboard({
    stats,
    recentTransactions,
}: RevenueDashboardProps) {
    const [filter, setFilter] = useState<
        'all' | 'paid' | 'partial' | 'overdue'
    >('all');

    // Update payment distribution data with dynamic stats
    const paymentDistributionData = [
        { name: 'Paid', value: stats.paidPayments },
        { name: 'Partial', value: stats.partialPayments },
        { name: 'Overdue', value: stats.overduePayments },
    ];

    // Filter transactions based on selected filter
    const filteredTransactions = recentTransactions.filter((transaction) => {
        if (filter === 'all') return true;
        return transaction.status === filter;
    });

    const handleExportCSV = () => {
        const headers = ['Reference', 'Vendor', 'Amount', 'Status', 'Date'];
        const rows = recentTransactions.map((t) =>
            [
                t.reference,
                `"${t.vendor_name}"`,
                t.amount,
                t.status,
                t.date,
            ].join(','),
        );
        const csv = [headers.join(','), ...rows].join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `revenue-report-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />

            {/* Print Styles */}
            <style>{`
                @media print {
                    body * { visibility: hidden !important; }
                    #print-area, #print-area * { visibility: visible !important; }
                    #print-area { position: absolute; inset: 0; padding: 28px; font-family: sans-serif; }
                    .no-print { display: none !important; }
                }
            `}</style>

            <div className="p-4 md:p-6">
                <div
                    id="dashboard-container"
                    className="p-4 md:p-6 bg-gray-50 dark:bg-gray-900 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 transition-colors duration-300"
                >
                    <div className="space-y-6">
                        {/* Header */}
                        <div className="flex items-center gap-3 border-b border-gray-200 dark:border-gray-700 pb-4">
                            <div className="p-2 rounded-lg">
                                <DollarSign className="w-6 h-6 text-emerald-600 dark:text-blue-400" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                                    Dashboard
                                </h1>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                    Revenue clerk collector overview
                                </p>
                            </div>
                        </div>
                        {/* METRICS - 4 COLUMNS */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                            {/* Card 1: Total Revenue */}
                            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 shadow-lg hover:shadow-xl hover:scale-105 hover:-translate-y-1 transition-all duration-300 ease-out hover:from-blue-100 hover:to-blue-200 cursor-pointer">
                                <button
                                    onClick={handleExportCSV}
                                    className="float-right p-1.5 rounded-md bg-gray-100/80 text-blue-600 hover:bg-gray-200 transition-colors backdrop-blur-sm"
                                >
                                    <Download className="w-3.5 h-3.5" />
                                </button>
                                <div className="flex items-start space-x-3">
                                    <div className="p-2 bg-blue-500 rounded-lg shadow-sm">
                                        <DollarSign className="w-4 h-4 text-white" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs font-medium text-blue-700 uppercase tracking-wide">
                                            Total Revenue
                                        </p>
                                        <p className="text-xl font-bold text-blue-900 mt-0.5">
                                            {formatPHP(stats.totalRevenue)}
                                        </p>
                                        <p className="text-xs text-blue-600 mt-0.5">
                                            This period
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Card 2: Paid Payments */}
                            <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-lg p-4 shadow-lg hover:shadow-xl hover:scale-105 hover:-translate-y-1 transition-all duration-300 ease-out hover:from-amber-100 hover:to-amber-200 cursor-pointer">
                                <Link
                                    href={route(
                                        'rcc.payment-transaction.index',
                                    )}
                                    className="float-right p-1.5 rounded-md bg-gray-100/80 text-amber-600 hover:bg-gray-200 transition-colors backdrop-blur-sm"
                                >
                                    <SquareArrowOutUpRight className="w-3.5 h-3.5" />
                                </Link>
                                <div className="flex items-start space-x-3">
                                    <div className="p-2 bg-amber-500 rounded-lg shadow-sm">
                                        <CheckCircle className="w-4 h-4 text-white" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs font-medium text-amber-700 uppercase tracking-wide">
                                            Paid
                                        </p>
                                        <p className="text-xl font-bold text-amber-900 mt-0.5">
                                            {stats.paidPayments}
                                        </p>
                                        <p className="text-xs text-amber-600 mt-0.5">
                                            Payments
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Card 3: Partial Payments */}
                            <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-lg p-4 shadow-lg hover:shadow-xl hover:scale-105 hover:-translate-y-1 transition-all duration-300 ease-out hover:from-amber-100 hover:to-amber-200 cursor-pointer">
                                <Link
                                    href={route('rcc.payments-history.index')}
                                    className="float-right p-1.5 rounded-md bg-gray-100/80 text-amber-600 hover:bg-gray-200 transition-colors backdrop-blur-sm"
                                >
                                    <SquareArrowOutUpRight className="w-3.5 h-3.5" />
                                </Link>
                                <div className="flex items-start space-x-3">
                                    <div className="p-2 bg-amber-500 rounded-lg shadow-sm">
                                        <Clock className="w-4 h-4 text-white" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs font-medium text-amber-700 uppercase tracking-wide">
                                            Partial
                                        </p>
                                        <p className="text-xl font-bold text-amber-900 mt-0.5">
                                            {stats.partialPayments}
                                        </p>
                                        <p className="text-xs text-amber-600 mt-0.5">
                                            Pending
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Card 4: Overdue */}
                            <div className="bg-gradient-to-br from-red-100 to-red-200 rounded-lg p-4 shadow-lg hover:shadow-xl hover:scale-105 hover:-translate-y-1 transition-all duration-300 ease-out hover:from-red-200 hover:to-red-300 cursor-pointer">
                                <Link
                                    href={route('rcc.payments-history.index', {
                                        status: 'overdue',
                                    })}
                                    className="float-right p-1.5 rounded-md bg-gray-100/80 text-red-700 hover:bg-gray-200 transition-colors backdrop-blur-sm"
                                >
                                    <SquareArrowOutUpRight className="w-3.5 h-3.5" />
                                </Link>
                                <div className="flex items-start space-x-3">
                                    <div className="p-2 bg-red-600 rounded-lg shadow-sm">
                                        <AlertTriangle className="w-4 h-4 text-white" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs font-medium text-red-800 uppercase tracking-wide">
                                            Overdue
                                        </p>
                                        <p className="text-xl font-bold text-red-900 mt-0.5">
                                            {stats.overduePayments}
                                        </p>
                                        <p className="text-xs text-red-700 mt-0.5">
                                            Need attention
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* CHARTS ROW */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                            {/* Recent Transactions - WIDER */}
                            <div className="lg:col-span-2 bg-slate-50/60 dark:bg-gray-800/60 p-4 sm:p-5 rounded-lg shadow-lg border border-slate-100/30 dark:border-gray-700/30 backdrop-blur-sm transition-colors duration-300">
                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
                                    <h2 className="font-semibold text-gray-900 dark:text-white">
                                        Recent Transactions
                                    </h2>
                                    <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 w-full sm:w-auto">
                                        {/* Filter Buttons */}
                                        <div className="flex bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-1 overflow-x-auto max-w-[calc(100vw-120px)] sm:max-w-none scrollbar-none">
                                            <button
                                                onClick={() => setFilter('all')}
                                                className={`px-2.5 py-1 sm:px-3 sm:py-1.5 text-xs font-medium rounded-md transition-colors ${filter === 'all'
                                                    ? 'bg-blue-500 text-white'
                                                    : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white'
                                                    }`}
                                            >
                                                All
                                            </button>
                                            <button
                                                onClick={() =>
                                                    setFilter('paid')
                                                }
                                                className={`px-2.5 py-1 sm:px-3 sm:py-1.5 text-xs font-medium rounded-md transition-colors ${filter === 'paid'
                                                    ? 'bg-blue-500 text-white'
                                                    : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white'
                                                    }`}
                                            >
                                                Paid
                                            </button>
                                            <button
                                                onClick={() =>
                                                    setFilter('partial')
                                                }
                                                className={`px-2.5 py-1 sm:px-3 sm:py-1.5 text-xs font-medium rounded-md transition-colors ${filter === 'partial'
                                                    ? 'bg-blue-500 text-white'
                                                    : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white'
                                                    }`}
                                            >
                                                Partial
                                            </button>
                                            <button
                                                onClick={() =>
                                                    setFilter('overdue')
                                                }
                                                className={`px-2.5 py-1 sm:px-3 sm:py-1.5 text-xs font-medium rounded-md transition-colors ${filter === 'overdue'
                                                    ? 'bg-blue-500 text-white'
                                                    : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white'
                                                    }`}
                                            >
                                                Overdue
                                            </button>
                                        </div>
                                        <Link
                                            href={route(
                                                'rcc.payment-transaction.index',
                                            )}
                                            className="text-xs text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 transition-colors whitespace-nowrap shrink-0"
                                        >
                                            View all →
                                        </Link>
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    {filteredTransactions.length > 0 ? (
                                        filteredTransactions.map(
                                            (transaction) => (
                                                <div
                                                    key={transaction.id}
                                                    className="bg-white dark:bg-gray-800 rounded-lg p-2.5 sm:p-3 hover:shadow-lg hover:scale-[1.01] hover:-translate-y-0.5 transition-all duration-300 ease-out cursor-pointer"
                                                >
                                                    <div className="flex items-center justify-between gap-3">
                                                        <div className="flex-1 min-w-0">
                                                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                                                <div className="flex items-center gap-1.5 min-w-0">
                                                                    <div
                                                                        className={`w-2 h-2 rounded-full ${transaction.status ===
                                                                            'paid'
                                                                            ? 'bg-emerald-500'
                                                                            : transaction.status ===
                                                                                'partial'
                                                                                ? 'bg-amber-500'
                                                                                : 'bg-red-500'
                                                                            } animate-pulse shrink-0`}
                                                                    ></div>
                                                                    <span className="font-semibold text-sm text-gray-900 dark:text-white truncate">
                                                                        {
                                                                            transaction.vendor_name
                                                                        }
                                                                    </span>
                                                                </div>
                                                                <span className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">
                                                                    Ref:{' '}
                                                                    {
                                                                        transaction.reference
                                                                    }
                                                                </span>
                                                                <span className="text-xs text-gray-400 dark:text-gray-500 hidden sm:inline">
                                                                    •{' '}
                                                                    {
                                                                        transaction.payment_type
                                                                    }
                                                                </span>
                                                            </div>
                                                            <div className="flex flex-wrap items-center gap-1.5 mt-1">
                                                                <span
                                                                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium ${transaction.status ===
                                                                        'paid'
                                                                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400'
                                                                        : transaction.status ===
                                                                            'partial'
                                                                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400'
                                                                            : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                                                                        }`}
                                                                >
                                                                    {transaction.status ===
                                                                        'paid'
                                                                        ? 'Paid'
                                                                        : transaction.status ===
                                                                            'partial'
                                                                            ? 'Partial'
                                                                            : 'Overdue'}
                                                                </span>
                                                                <span className="text-xs text-gray-400 dark:text-gray-500 sm:hidden">
                                                                    •{' '}
                                                                    {
                                                                        transaction.payment_type
                                                                    }
                                                                </span>
                                                                <span className="text-xs text-gray-400 dark:text-gray-500">
                                                                    •{' '}
                                                                    {
                                                                        transaction.date
                                                                    }
                                                                </span>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-2 shrink-0">
                                                            <span className="text-sm font-semibold text-gray-900 dark:text-white">
                                                                {formatPHP(
                                                                    transaction.amount,
                                                                )}
                                                            </span>
                                                            <button className="p-1.5 rounded-md bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400 dark:hover:bg-blue-800/50 transition-colors">
                                                                <SquareArrowOutUpRight className="w-3.5 h-3.5" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            ),
                                        )
                                    ) : (
                                        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                                            <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                                                <FileText className="w-6 h-6 text-gray-400" />
                                            </div>
                                            <p className="text-sm font-medium">
                                                No transactions found
                                            </p>
                                            <p className="text-xs mt-1">
                                                No transactions match the
                                                selected filter
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Payment Distribution */}
                            <div className="bg-slate-50/60 dark:bg-gray-800/60 p-4 rounded-xl shadow-lg backdrop-blur-sm transition-colors duration-300">
                                <h2 className="font-semibold mb-3 text-gray-900 dark:text-white">
                                    Payment Distribution
                                </h2>

                                <div className="relative h-72">
                                    <ResponsiveContainer
                                        width="100%"
                                        height="100%"
                                    >
                                        <PieChart>
                                            <defs>
                                                <linearGradient
                                                    id="paidBlue"
                                                    x1="0"
                                                    y1="0"
                                                    x2="0"
                                                    y2="1"
                                                >
                                                    <stop
                                                        offset="0%"
                                                        stopColor="#10b981"
                                                    />
                                                    <stop
                                                        offset="100%"
                                                        stopColor="#059669"
                                                    />
                                                </linearGradient>

                                                <linearGradient
                                                    id="partialAmber"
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

                                                <linearGradient
                                                    id="overdueRed"
                                                    x1="0"
                                                    y1="0"
                                                    x2="0"
                                                    y2="1"
                                                >
                                                    <stop
                                                        offset="0%"
                                                        stopColor="#f87171"
                                                    />
                                                    <stop
                                                        offset="100%"
                                                        stopColor="#ef4444"
                                                    />
                                                </linearGradient>
                                            </defs>

                                            <Pie
                                                data={paymentDistributionData}
                                                dataKey="value"
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={65}
                                                outerRadius={90}
                                                paddingAngle={3}
                                                stroke="none"
                                            >
                                                {paymentDistributionData.map(
                                                    (entry, index) => (
                                                        <Cell
                                                            key={index}
                                                            fill={
                                                                index === 0
                                                                    ? 'url(#paidBlue)'
                                                                    : index ===
                                                                        1
                                                                        ? 'url(#partialAmber)'
                                                                        : 'url(#overdueRed)'
                                                            }
                                                            className="hover:opacity-80 transition"
                                                        />
                                                    ),
                                                )}
                                            </Pie>

                                            <Tooltip
                                                contentStyle={{
                                                    borderRadius: '10px',
                                                    border: 'none',
                                                    boxShadow:
                                                        '0 8px 20px rgba(0,0,0,0.08)',
                                                }}
                                            />
                                        </PieChart>
                                    </ResponsiveContainer>

                                    {/* CENTER LABEL */}
                                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                        <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                            {Math.round(
                                                (paymentDistributionData[0]
                                                    .value /
                                                    paymentDistributionData.reduce(
                                                        (sum, item) =>
                                                            sum + item.value,
                                                        0,
                                                    )) *
                                                100,
                                            )}
                                            %
                                        </p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">
                                            Paid Rate
                                        </p>
                                    </div>
                                </div>

                                {/* ENHANCED LEGEND */}
                                <div className="flex flex-wrap justify-center gap-4 mt-6">
                                    {paymentDistributionData.map(
                                        (item, index) => (
                                            <div
                                                key={item.name}
                                                className="flex items-center gap-2"
                                            >
                                                <div
                                                    className="w-3 h-3 rounded-full shadow-sm"
                                                    style={{
                                                        background:
                                                            index === 0
                                                                ? 'linear-gradient(135deg,#3b82f6,#2563eb)'
                                                                : index === 1
                                                                    ? 'linear-gradient(135deg,#f59e0b,#d97706)'
                                                                    : 'linear-gradient(135deg,#f87171,#ef4444)',
                                                    }}
                                                />
                                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                                    {item.name}
                                                </span>
                                                <span className="text-sm font-bold text-gray-900 dark:text-white">
                                                    ({item.value})
                                                </span>
                                            </div>
                                        ),
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* COMPACT RECENT ACTIVITIES */}
                <CompactRecentActivities limit={4} className="mb-6" />
            </div>
        </AppSidebarLayout>
    );
}
