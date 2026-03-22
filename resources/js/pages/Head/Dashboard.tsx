import { Head } from '@inertiajs/react';
import {
    Activity,
    AlertCircle,
    BarChart3,
    Clock,
    DollarSign,
    Store,
    TrendingDown,
    TrendingUp,
    Users,
} from 'lucide-react';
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

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/head/dashboard',
    },
];

// Analytics data from Market Supervisor Dashboard
const complianceData = [
    { month: 'Jan', compliant: 42, nonCompliant: 3 },
    { month: 'Feb', compliant: 45, nonCompliant: 3 },
    { month: 'Mar', compliant: 49, nonCompliant: 3 },
    { month: 'Apr', compliant: 52, nonCompliant: 3 },
    { month: 'May', compliant: 54, nonCompliant: 3 },
    { month: 'Jun', compliant: 55, nonCompliant: 3 },
];

const revenueTrendData = [
    { month: 'Jan', revenue: 45000, vendors: 42 },
    { month: 'Feb', revenue: 52000, vendors: 45 },
    { month: 'Mar', revenue: 58000, vendors: 49 },
    { month: 'Apr', revenue: 61000, vendors: 52 },
    { month: 'May', revenue: 65000, vendors: 54 },
    { month: 'Jun', revenue: 68000, vendors: 55 },
];

interface DashboardStats {
    vendors: number;
    occupied: number;
    available: number;
    revenue: number;
}

interface HeadDashboardProps {
    stats: DashboardStats;
}

export default function HeadDashboard({ stats }: HeadDashboardProps) {
    // Update stall utilization data with dynamic stats
    const stallUtilizationData = [
        { name: 'Occupied', value: stats.occupied, color: '#2563eb' },
        { name: 'Vacant', value: stats.available, color: '#93c5fd' },
    ];
    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Head Dashboard" />
            <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4">
                {/* Page Header */}
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-blue-900">
                        Dashboard Overview
                    </h1>
                    <p className="text-blue-600 text-sm mt-1">
                        Market Management System
                    </p>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 mb-6">
                    <div className="bg-white rounded-xl shadow-lg border border-blue-100 p-4 hover:shadow-xl transition-all duration-300 hover:scale-105">
                        <div className="flex items-center justify-between">
                            <div className="flex-1">
                                <p className="text-xs font-medium text-blue-600 uppercase tracking-wider">
                                    Total Vendors
                                </p>
                                <p className="mt-1 text-xl font-bold text-blue-900">
                                    {stats.vendors}
                                </p>
                                <div className="mt-2 flex items-center text-xs">
                                    <TrendingUp className="mr-1 h-3 w-3 text-emerald-500" />
                                    <span className="text-emerald-600 font-semibold">
                                        +2.5%
                                    </span>
                                    <span className="text-gray-500 ml-1">
                                        vs last month
                                    </span>
                                </div>
                            </div>
                            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-3 shadow-lg">
                                <Users className="h-5 w-5 text-white" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-lg border border-blue-100 p-4 hover:shadow-xl transition-all duration-300 hover:scale-105">
                        <div className="flex items-center justify-between">
                            <div className="flex-1">
                                <p className="text-xs font-medium text-blue-600 uppercase tracking-wider">
                                    Vacant Stalls
                                </p>
                                <p className="mt-1 text-xl font-bold text-blue-900">
                                    {stats.available}
                                </p>
                                <div className="mt-2 flex items-center text-xs">
                                    <TrendingDown className="mr-1 h-3 w-3 text-red-500" />
                                    <span className="text-red-600 font-semibold">
                                        -1.3%
                                    </span>
                                    <span className="text-gray-500 ml-1">
                                        vs last month
                                    </span>
                                </div>
                            </div>
                            <div className="bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl p-3 shadow-lg">
                                <Store className="h-5 w-5 text-white" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-lg border border-blue-100 p-4 hover:shadow-xl transition-all duration-300 hover:scale-105">
                        <div className="flex items-center justify-between">
                            <div className="flex-1">
                                <p className="text-xs font-medium text-blue-600 uppercase tracking-wider">
                                    Occupied Stalls
                                </p>
                                <p className="mt-1 text-xl font-bold text-blue-900">
                                    {stats.occupied}
                                </p>
                                <div className="mt-2 flex items-center text-xs">
                                    <TrendingUp className="mr-1 h-3 w-3 text-emerald-500" />
                                    <span className="text-emerald-600 font-semibold">
                                        +5.7%
                                    </span>
                                    <span className="text-gray-500 ml-1">
                                        vs last month
                                    </span>
                                </div>
                            </div>
                            <div className="bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl p-3 shadow-lg">
                                <Store className="h-5 w-5 text-white" />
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
                                    ₱{(stats.revenue / 1000).toFixed(0)}K
                                </p>
                                <div className="mt-2 flex items-center text-xs">
                                    <TrendingUp className="mr-1 h-3 w-3 text-emerald-500" />
                                    <span className="text-emerald-600 font-semibold">
                                        +12.3%
                                    </span>
                                    <span className="text-gray-500 ml-1">
                                        vs last month
                                    </span>
                                </div>
                            </div>
                            <div className="bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl p-3 shadow-lg">
                                <DollarSign className="h-5 w-5 text-white" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Charts Section */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
                    {/* Vendor Compliance Chart */}
                    <div className="lg:col-span-2 bg-white rounded-xl shadow-lg border border-blue-100 p-5">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold text-blue-900">
                                Vendor Compliance
                            </h2>
                            <BarChart3 className="h-5 w-5 text-blue-500" />
                        </div>
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={complianceData}>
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
                                    <Legend />
                                    <Bar
                                        dataKey="compliant"
                                        fill="#2563eb"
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

                    {/* Recent Activities */}
                    <div className="bg-white rounded-xl shadow-lg border border-blue-100 p-5">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold text-blue-900">
                                Recent Activities
                            </h2>
                            <Activity className="h-5 w-5 text-blue-500" />
                        </div>
                        <div className="space-y-3 max-h-64 overflow-y-auto">
                            <div className="flex items-start space-x-3 p-2 rounded-lg hover:bg-blue-50 transition-colors">
                                <div className="flex-shrink-0">
                                    <div className="h-7 w-7 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-md">
                                        <Users className="h-3 w-3 text-white" />
                                    </div>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold text-blue-900">
                                        New vendor registration
                                    </p>
                                    <p className="text-xs text-gray-600">
                                        John Smith registered for stall B-15
                                    </p>
                                    <div className="flex items-center mt-1">
                                        <Clock className="h-3 w-3 text-gray-400 mr-1" />
                                        <p className="text-xs text-gray-400">
                                            2 minutes ago
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-start space-x-3 p-2 rounded-lg hover:bg-blue-50 transition-colors">
                                <div className="flex-shrink-0">
                                    <div className="h-7 w-7 rounded-full bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center shadow-md">
                                        <DollarSign className="h-3 w-3 text-white" />
                                    </div>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold text-blue-900">
                                        Payment received
                                    </p>
                                    <p className="text-xs text-gray-600">
                                        Monthly payment from Vendor #V023
                                    </p>
                                    <div className="flex items-center mt-1">
                                        <Clock className="h-3 w-3 text-gray-400 mr-1" />
                                        <p className="text-xs text-gray-400">
                                            15 minutes ago
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-start space-x-3 p-2 rounded-lg hover:bg-blue-50 transition-colors">
                                <div className="flex-shrink-0">
                                    <div className="h-7 w-7 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-md">
                                        <AlertCircle className="h-3 w-3 text-white" />
                                    </div>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold text-blue-900">
                                        Compliance check required
                                    </p>
                                    <p className="text-xs text-gray-600">
                                        Vendor #V045 needs document renewal
                                    </p>
                                    <div className="flex items-center mt-1">
                                        <Clock className="h-3 w-3 text-gray-400 mr-1" />
                                        <p className="text-xs text-gray-400">
                                            1 hour ago
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-start space-x-3 p-2 rounded-lg hover:bg-blue-50 transition-colors">
                                <div className="flex-shrink-0">
                                    <div className="h-7 w-7 rounded-full bg-gradient-to-br from-red-500 to-pink-600 flex items-center justify-center shadow-md">
                                        <Store className="h-3 w-3 text-white" />
                                    </div>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold text-blue-900">
                                        Stall maintenance
                                    </p>
                                    <p className="text-xs text-gray-600">
                                        Stall A-08 under maintenance
                                    </p>
                                    <div className="flex items-center mt-1">
                                        <Clock className="h-3 w-3 text-gray-400 mr-1" />
                                        <p className="text-xs text-gray-400">
                                            3 hours ago
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-start space-x-3 p-2 rounded-lg hover:bg-blue-50 transition-colors">
                                <div className="flex-shrink-0">
                                    <div className="h-7 w-7 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-md">
                                        <TrendingUp className="h-3 w-3 text-white" />
                                    </div>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold text-blue-900">
                                        Revenue milestone
                                    </p>
                                    <p className="text-xs text-gray-600">
                                        Monthly target achieved
                                    </p>
                                    <div className="flex items-center mt-1">
                                        <Clock className="h-3 w-3 text-gray-400 mr-1" />
                                        <p className="text-xs text-gray-400">
                                            5 hours ago
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bottom Section - Stall Utilization and Revenue Trend */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    {/* Stall Utilization Chart */}
                    <div className="bg-white rounded-xl shadow-lg border border-blue-100 p-5">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold text-blue-900">
                                Stall Utilization
                            </h2>
                            <Store className="h-5 w-5 text-blue-500" />
                        </div>
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={stallUtilizationData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {stallUtilizationData.map(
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
                                {stallUtilizationData.map((item) => (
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
                                            {item.name}: {item.value}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Revenue Trend */}
                    <div className="lg:col-span-2 bg-white rounded-xl shadow-lg border border-blue-100 p-5">
                        <div className="flex items-center gap-2 mb-4">
                            <TrendingUp className="w-5 h-5 text-blue-600" />
                            <h2 className="text-lg font-bold text-blue-900">
                                Revenue Trend
                            </h2>
                        </div>

                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={revenueTrendData}>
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
                                    <Tooltip />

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
                </div>
            </div>
        </AppSidebarLayout>
    );
}
