import { Head, Link } from '@inertiajs/react';
import {
    Activity,
    AlertCircle,
    BarChart3,
    Calendar,
    Clock,
    CreditCard,
    DollarSign,
    Receipt,
    TrendingDown,
    TrendingUp,
    Users,
} from 'lucide-react';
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
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/rcc/dashboard',
    },
];

// Payment analytics data
const paymentTrendData = [
    { month: 'Jan', payments: 124, revenue: 285000 },
    { month: 'Feb', payments: 145, revenue: 312000 },
    { month: 'Mar', payments: 168, revenue: 345000 },
    { month: 'Apr', payments: 192, revenue: 378000 },
    { month: 'May', payments: 201, revenue: 395000 },
    { month: 'Jun', payments: 218, revenue: 428000 },
];

const paymentMethodData = [
    { name: 'Cash', value: 45, color: '#2563eb' },
    { name: 'Digital', value: 38, color: '#3b82f6' },
    { name: 'Check', value: 17, color: '#93c5fd' },
];

const recentTransactions = [
    {
        id: 1,
        type: 'payment',
        title: 'Payment Processed',
        description: 'Vendor #V023 - Monthly rental',
        amount: '₱5,000',
        time: '5 minutes ago',
        icon: CreditCard,
        color: 'text-blue-600',
    },
    {
        id: 2,
        type: 'receipt',
        title: 'Receipt Generated',
        description: 'Vendor #V045 - Stall B-12',
        amount: '₱3,500',
        time: '15 minutes ago',
        icon: Receipt,
        color: 'text-green-600',
    },
    {
        id: 3,
        type: 'payment',
        title: 'Overdue Payment',
        description: 'Vendor #V067 - Stall A-08',
        amount: '₱2,800',
        time: '1 hour ago',
        icon: AlertCircle,
        color: 'text-red-600',
    },
    {
        id: 4,
        type: 'receipt',
        title: 'Daily Collection Report',
        description: '42 payments processed',
        amount: '₱125,600',
        time: '2 hours ago',
        icon: BarChart3,
        color: 'text-purple-600',
    },
    {
        id: 5,
        type: 'payment',
        title: 'Payment Received',
        description: 'Vendor #V089 - Monthly advance',
        amount: '₱7,500',
        time: '3 hours ago',
        icon: DollarSign,
        color: 'text-emerald-600',
    },
];

export default function RccDashboard() {
    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Revenue Clerk Collector Dashboard" />
            <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4">
                {/* Page Header */}
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-blue-900">
                        Revenue Dashboard
                    </h1>
                    <p className="text-blue-600 text-sm mt-1">
                        Payment Collection & Management System
                    </p>
                </div>

                {/* Quick Actions */}
                <div className="flex flex-wrap gap-3 mb-6">
                    <Link
                        href="/rcc/payment-transaction"
                        className="inline-flex items-center justify-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors shadow-lg hover:shadow-xl"
                    >
                        <CreditCard className="w-4 h-4 mr-2" />
                        Manage Payments
                    </Link>
                    <Link
                        href="/rcc/payment-transaction/create"
                        className="inline-flex items-center justify-center px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium transition-colors shadow-lg hover:shadow-xl"
                    >
                        <DollarSign className="w-4 h-4 mr-2" />
                        Process Payment
                    </Link>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 mb-6">
                    <div className="bg-white rounded-xl shadow-lg border border-blue-100 p-4 hover:shadow-xl transition-all duration-300 hover:scale-105">
                        <div className="flex items-center justify-between">
                            <div className="flex-1">
                                <p className="text-xs font-medium text-blue-600 uppercase tracking-wider">
                                    Today's Collections
                                </p>
                                <p className="mt-1 text-xl font-bold text-blue-900">
                                    ₱28.5K
                                </p>
                                <div className="mt-2 flex items-center text-xs">
                                    <TrendingUp className="mr-1 h-3 w-3 text-emerald-500" />
                                    <span className="text-emerald-600 font-semibold">
                                        +8.2%
                                    </span>
                                    <span className="text-gray-500 ml-1">
                                        vs yesterday
                                    </span>
                                </div>
                            </div>
                            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-3 shadow-lg">
                                <DollarSign className="h-5 w-5 text-white" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-lg border border-blue-100 p-4 hover:shadow-xl transition-all duration-300 hover:scale-105">
                        <div className="flex items-center justify-between">
                            <div className="flex-1">
                                <p className="text-xs font-medium text-blue-600 uppercase tracking-wider">
                                    Transactions Today
                                </p>
                                <p className="mt-1 text-xl font-bold text-blue-900">
                                    42
                                </p>
                                <div className="mt-2 flex items-center text-xs">
                                    <TrendingUp className="mr-1 h-3 w-3 text-emerald-500" />
                                    <span className="text-emerald-600 font-semibold">
                                        +12.5%
                                    </span>
                                    <span className="text-gray-500 ml-1">
                                        vs yesterday
                                    </span>
                                </div>
                            </div>
                            <div className="bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl p-3 shadow-lg">
                                <CreditCard className="h-5 w-5 text-white" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-lg border border-blue-100 p-4 hover:shadow-xl transition-all duration-300 hover:scale-105">
                        <div className="flex items-center justify-between">
                            <div className="flex-1">
                                <p className="text-xs font-medium text-blue-600 uppercase tracking-wider">
                                    Pending Payments
                                </p>
                                <p className="mt-1 text-xl font-bold text-blue-900">
                                    18
                                </p>
                                <div className="mt-2 flex items-center text-xs">
                                    <TrendingDown className="mr-1 h-3 w-3 text-red-500" />
                                    <span className="text-red-600 font-semibold">
                                        -15.2%
                                    </span>
                                    <span className="text-gray-500 ml-1">
                                        vs last week
                                    </span>
                                </div>
                            </div>
                            <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl p-3 shadow-lg">
                                <Clock className="h-5 w-5 text-white" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-lg border border-blue-100 p-4 hover:shadow-xl transition-all duration-300 hover:scale-105">
                        <div className="flex items-center justify-between">
                            <div className="flex-1">
                                <p className="text-xs font-medium text-blue-600 uppercase tracking-wider">
                                    Monthly Revenue
                                </p>
                                <p className="mt-1 text-xl font-bold text-blue-900">
                                    ₱428K
                                </p>
                                <div className="mt-2 flex items-center text-xs">
                                    <TrendingUp className="mr-1 h-3 w-3 text-emerald-500" />
                                    <span className="text-emerald-600 font-semibold">
                                        +18.7%
                                    </span>
                                    <span className="text-gray-500 ml-1">
                                        vs last month
                                    </span>
                                </div>
                            </div>
                            <div className="bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl p-3 shadow-lg">
                                <BarChart3 className="h-5 w-5 text-white" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Charts Section */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
                    {/* Payment Trend Chart */}
                    <div className="lg:col-span-2 bg-white rounded-xl shadow-lg border border-blue-100 p-5">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold text-blue-900">
                                Payment Trends
                            </h2>
                            <BarChart3 className="h-5 w-5 text-blue-500" />
                        </div>
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={paymentTrendData}>
                                    <defs>
                                        <linearGradient
                                            id="colorRevenue"
                                            x1="0"
                                            y1="0"
                                            x2="0"
                                            y2="1"
                                        >
                                            <stop
                                                offset="5%"
                                                stopColor="#2563eb"
                                                stopOpacity={0.8}
                                            />
                                            <stop
                                                offset="95%"
                                                stopColor="#2563eb"
                                                stopOpacity={0.1}
                                            />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        stroke="#f0f0f0"
                                    />
                                    <XAxis
                                        dataKey="month"
                                        stroke="#6b7280"
                                        fontSize={12}
                                    />
                                    <YAxis stroke="#6b7280" fontSize={12} />
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: '#ffffff',
                                            border: '1px solid #e5e7eb',
                                            borderRadius: '8px',
                                        }}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="revenue"
                                        stroke="#2563eb"
                                        fillOpacity={1}
                                        fill="url(#colorRevenue)"
                                        strokeWidth={2}
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Recent Transactions */}
                    <div className="bg-white rounded-xl shadow-lg border border-blue-100 p-5">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold text-blue-900">
                                Recent Transactions
                            </h2>
                            <Activity className="h-5 w-5 text-blue-500" />
                        </div>
                        <div className="space-y-3 max-h-64 overflow-y-auto">
                            {recentTransactions.map((transaction) => {
                                const Icon = transaction.icon;
                                return (
                                    <div
                                        key={transaction.id}
                                        className="flex items-start space-x-3 p-2 rounded-lg hover:bg-blue-50 transition-colors"
                                    >
                                        <div className="flex-shrink-0">
                                            <div
                                                className={`h-7 w-7 rounded-full bg-gradient-to-br ${transaction.color.replace('text-', 'from-')} to-${transaction.color.replace('text-', '').replace('-600', '-700')} flex items-center justify-center shadow-md`}
                                            >
                                                <Icon className="h-3 w-3 text-white" />
                                            </div>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-semibold text-blue-900">
                                                {transaction.title}
                                            </p>
                                            <p className="text-xs text-gray-600">
                                                {transaction.description}
                                            </p>
                                            <div className="flex items-center justify-between mt-1">
                                                <span className="text-xs font-bold text-blue-700">
                                                    {transaction.amount}
                                                </span>
                                                <div className="flex items-center">
                                                    <Clock className="h-3 w-3 text-gray-400 mr-1" />
                                                    <p className="text-xs text-gray-400">
                                                        {transaction.time}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Bottom Section - Payment Methods and Monthly Stats */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    {/* Payment Methods Chart */}
                    <div className="bg-white rounded-xl shadow-lg border border-blue-100 p-5">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold text-blue-900">
                                Payment Methods
                            </h2>
                            <CreditCard className="h-5 w-5 text-blue-500" />
                        </div>
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={paymentMethodData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {paymentMethodData.map(
                                            (entry, index) => (
                                                <Cell
                                                    key={`cell-${index}`}
                                                    fill={entry.color}
                                                />
                                            ),
                                        )}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>

                            <div className="flex justify-center gap-4 mt-4">
                                {paymentMethodData.map((item) => (
                                    <div
                                        key={item.name}
                                        className="flex items-center gap-2"
                                    >
                                        <div
                                            className="w-3 h-3 rounded-full"
                                            style={{
                                                backgroundColor: item.color,
                                            }}
                                        />
                                        <span className="text-xs text-gray-600">
                                            {item.name}: {item.value}%
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Monthly Statistics */}
                    <div className="lg:col-span-2 bg-white rounded-xl shadow-lg border border-blue-100 p-5">
                        <div className="flex items-center gap-2 mb-4">
                            <Calendar className="w-5 h-5 text-blue-600" />
                            <h2 className="text-lg font-bold text-blue-900">
                                Monthly Statistics
                            </h2>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="bg-blue-50 rounded-lg p-4 text-center">
                                <p className="text-2xl font-bold text-blue-900">
                                    218
                                </p>
                                <p className="text-xs text-blue-600 mt-1">
                                    Total Payments
                                </p>
                            </div>
                            <div className="bg-emerald-50 rounded-lg p-4 text-center">
                                <p className="text-2xl font-bold text-emerald-900">
                                    ₱428K
                                </p>
                                <p className="text-xs text-emerald-600 mt-1">
                                    Total Revenue
                                </p>
                            </div>
                            <div className="bg-amber-50 rounded-lg p-4 text-center">
                                <p className="text-2xl font-bold text-amber-900">
                                    ₱1,964
                                </p>
                                <p className="text-xs text-amber-600 mt-1">
                                    Avg. Payment
                                </p>
                            </div>
                            <div className="bg-purple-50 rounded-lg p-4 text-center">
                                <p className="text-2xl font-bold text-purple-900">
                                    95.2%
                                </p>
                                <p className="text-xs text-purple-600 mt-1">
                                    Collection Rate
                                </p>
                            </div>
                        </div>

                        <div className="mt-6 space-y-3">
                            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                <div className="flex items-center gap-3">
                                    <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                                        <Users className="h-4 w-4 text-blue-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-900">
                                            Active Vendors
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            Paid this month
                                        </p>
                                    </div>
                                </div>
                                <span className="text-lg font-bold text-blue-900">
                                    186
                                </span>
                            </div>

                            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                <div className="flex items-center gap-3">
                                    <div className="h-8 w-8 rounded-full bg-amber-100 flex items-center justify-center">
                                        <AlertCircle className="h-4 w-4 text-amber-600" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-900">
                                            Overdue Payments
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            Require follow-up
                                        </p>
                                    </div>
                                </div>
                                <span className="text-lg font-bold text-amber-900">
                                    12
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
