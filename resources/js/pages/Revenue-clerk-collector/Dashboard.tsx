import { Head } from '@inertiajs/react';
import {
    ArrowDown,
    ArrowUp,
    DollarSign,
    Repeat,
    ShoppingCart,
    TrendingUp,
    UserCheck,
    Users,
} from 'lucide-react';
import {
    Area,
    AreaChart,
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

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/rcc/dashboard',
    },
];

// Revenue analytics data
const revenueData = [
    { month: 'Jan', revenue: 285000, target: 300000 },
    { month: 'Feb', revenue: 312000, target: 320000 },
    { month: 'Mar', revenue: 345000, target: 350000 },
    { month: 'Apr', revenue: 378000, target: 380000 },
    { month: 'May', revenue: 395000, target: 400000 },
    { month: 'Jun', revenue: 428000, target: 420000 },
];

const categoryData = [
    { name: 'Electronics', value: 35, color: '#3b82f6' },
    { name: 'Clothing', value: 25, color: '#60a5fa' },
    { name: 'Food', value: 20, color: '#93c5fd' },
    { name: 'Others', value: 20, color: '#dbeafe' },
];

const channelData = [
    { name: 'Online', value: 45, color: '#2563eb' },
    { name: 'Offline', value: 35, color: '#3b82f6' },
    { name: 'Mobile', value: 20, color: '#60a5fa' },
];

export default function RccDashboard() {
    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Revenue Analytics" />
            <div className="min-h-screen bg-gray-50 p-4">
                {/* Page Header */}
                <div className="flex justify-between items-center mb-4">
                    <div>
                        <h1 className="text-xl font-bold text-gray-900">
                            Revenue Analytics
                        </h1>
                        <p className="text-xs text-gray-500 mt-1">
                            Last updated: 2 mins ago
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <button className="px-3 py-1 bg-white border border-gray-300 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-50">
                            Export
                        </button>
                        <button className="px-3 py-1 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700">
                            Add Revenue
                        </button>
                    </div>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
                    <div className="bg-white rounded-lg p-4 shadow-sm">
                        <div className="flex items-center justify-between mb-3">
                            <div className="p-1 bg-blue-100 rounded-lg">
                                <DollarSign className="h-4 w-4 text-blue-600" />
                            </div>
                            <div className="flex items-center text-green-600 text-xs">
                                <ArrowUp className="h-3 w-3 mr-1" />
                                32.40%
                            </div>
                        </div>
                        <h3 className="text-lg font-bold text-gray-900">
                            ₱2,456
                        </h3>
                        <p className="text-xs text-gray-500 mt-1">
                            Total Revenue
                        </p>
                    </div>

                    <div className="bg-white rounded-lg p-4 shadow-sm">
                        <div className="flex items-center justify-between mb-3">
                            <div className="p-1 bg-green-100 rounded-lg">
                                <TrendingUp className="h-4 w-4 text-green-600" />
                            </div>
                            <div className="flex items-center text-green-600 text-xs">
                                <ArrowUp className="h-3 w-3 mr-1" />
                                12.50%
                            </div>
                        </div>
                        <h3 className="text-lg font-bold text-gray-900">
                            +12.5%
                        </h3>
                        <p className="text-xs text-gray-500 mt-1">
                            Monthly Growth Rate
                        </p>
                    </div>

                    <div className="bg-white rounded-lg p-4 shadow-sm">
                        <div className="flex items-center justify-between mb-3">
                            <div className="p-1 bg-purple-100 rounded-lg">
                                <ShoppingCart className="h-4 w-4 text-purple-600" />
                            </div>
                            <div className="flex items-center text-red-600 text-xs">
                                <ArrowDown className="h-3 w-3 mr-1" />
                                2.10%
                            </div>
                        </div>
                        <h3 className="text-lg font-bold text-gray-900">
                            1,234
                        </h3>
                        <p className="text-xs text-gray-500 mt-1">
                            Total Sales Orders
                        </p>
                    </div>

                    <div className="bg-white rounded-lg p-4 shadow-sm">
                        <div className="flex items-center justify-between mb-3">
                            <div className="p-1 bg-orange-100 rounded-lg">
                                <Users className="h-4 w-4 text-orange-600" />
                            </div>
                            <div className="flex items-center text-green-600 text-xs">
                                <ArrowUp className="h-3 w-3 mr-1" />
                                18.20%
                            </div>
                        </div>
                        <h3 className="text-lg font-bold text-gray-900">
                            8,549
                        </h3>
                        <p className="text-xs text-gray-500 mt-1">
                            Active Customers
                        </p>
                    </div>
                </div>

                {/* Additional Metrics */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-4">
                    <div className="bg-white rounded-lg p-4 shadow-sm">
                        <div className="flex items-center justify-between mb-3">
                            <div className="p-1 bg-teal-100 rounded-lg">
                                <UserCheck className="h-4 w-4 text-teal-600" />
                            </div>
                            <div className="flex items-center text-green-600 text-xs">
                                <ArrowUp className="h-3 w-3 mr-1" />
                                9.15%
                            </div>
                        </div>
                        <h3 className="text-lg font-bold text-gray-900">
                            89.24%
                        </h3>
                        <p className="text-xs text-gray-500 mt-1">
                            Repeat Purchase Rate
                        </p>
                    </div>

                    <div className="bg-white rounded-lg p-4 shadow-sm">
                        <div className="flex items-center justify-between mb-3">
                            <div className="p-1 bg-indigo-100 rounded-lg">
                                <Repeat className="h-4 w-4 text-indigo-600" />
                            </div>
                            <div className="flex items-center text-green-600 text-xs">
                                <ArrowUp className="h-3 w-3 mr-1" />
                                4.35%
                            </div>
                        </div>
                        <h3 className="text-lg font-bold text-gray-900">
                            2,456
                        </h3>
                        <p className="text-xs text-gray-500 mt-1">
                            Repeat Customers
                        </p>
                    </div>
                </div>

                {/* Charts Row 1 */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-4">
                    {/* Cashflow Chart */}
                    <div className="bg-white rounded-lg p-4 shadow-sm">
                        <h2 className="text-base font-semibold text-gray-900 mb-3">
                            Cashflow
                        </h2>
                        <div className="h-48">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={revenueData}>
                                    <defs>
                                        <linearGradient
                                            id="revenueGradient"
                                            x1="0"
                                            y1="0"
                                            x2="0"
                                            y2="1"
                                        >
                                            <stop
                                                offset="5%"
                                                stopColor="#3b82f6"
                                                stopOpacity={0.8}
                                            />
                                            <stop
                                                offset="95%"
                                                stopColor="#3b82f6"
                                                stopOpacity={0.1}
                                            />
                                        </linearGradient>
                                        <linearGradient
                                            id="targetGradient"
                                            x1="0"
                                            y1="0"
                                            x2="0"
                                            y2="1"
                                        >
                                            <stop
                                                offset="5%"
                                                stopColor="#93c5fd"
                                                stopOpacity={0.8}
                                            />
                                            <stop
                                                offset="95%"
                                                stopColor="#93c5fd"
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
                                        fontSize={11}
                                    />
                                    <YAxis stroke="#6b7280" fontSize={11} />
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
                                        stroke="#3b82f6"
                                        strokeWidth={2}
                                        fill="url(#revenueGradient)"
                                        name="Revenue"
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="target"
                                        stroke="#93c5fd"
                                        strokeWidth={2}
                                        fill="url(#targetGradient)"
                                        name="Target"
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Revenue by Product Category */}
                    <div className="bg-white rounded-lg p-4 shadow-sm">
                        <h2 className="text-base font-semibold text-gray-900 mb-3">
                            Revenue by Product Category
                        </h2>
                        <div className="space-y-2">
                            {categoryData.map((category, index) => (
                                <div
                                    key={category.name}
                                    className="flex items-center justify-between"
                                >
                                    <div className="flex items-center">
                                        <div
                                            className="w-2 h-2 rounded-full mr-2"
                                            style={{
                                                backgroundColor: category.color,
                                            }}
                                        />
                                        <span className="text-xs text-gray-700">
                                            {category.name}
                                        </span>
                                    </div>
                                    <div className="flex items-center">
                                        <span className="text-xs font-medium text-gray-900 mr-2">
                                            {category.value}%
                                        </span>
                                        {index === 0 && (
                                            <ArrowUp className="h-3 w-3 text-green-600" />
                                        )}
                                        {index === 1 && (
                                            <ArrowDown className="h-3 w-3 text-red-600" />
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Charts Row 2 */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                    {/* Revenue By Sales Channel - Pie Chart */}
                    <div className="bg-white rounded-lg p-4 shadow-sm">
                        <h2 className="text-base font-semibold text-gray-900 mb-3">
                            Revenue By Sales Channel
                        </h2>
                        <div className="h-40">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={channelData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={30}
                                        outerRadius={60}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {channelData.map((entry, index) => (
                                            <Cell
                                                key={`cell-${index}`}
                                                fill={entry.color}
                                            />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="flex justify-center gap-3 mt-3">
                            {channelData.map((item) => (
                                <div
                                    key={item.name}
                                    className="flex items-center gap-1"
                                >
                                    <div
                                        className="w-2 h-2 rounded-full"
                                        style={{ backgroundColor: item.color }}
                                    />
                                    <span className="text-xs text-gray-600">
                                        {item.name}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Revenue By Sales Channel - Bar Chart */}
                    <div className="bg-white rounded-lg p-4 shadow-sm">
                        <h2 className="text-base font-semibold text-gray-900 mb-3">
                            Revenue By Sales Channel
                        </h2>
                        <div className="h-40">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={channelData}>
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        stroke="#f0f0f0"
                                    />
                                    <XAxis
                                        dataKey="name"
                                        stroke="#6b7280"
                                        fontSize={11}
                                    />
                                    <YAxis stroke="#6b7280" fontSize={11} />
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: '#ffffff',
                                            border: '1px solid #e5e7eb',
                                            borderRadius: '8px',
                                        }}
                                    />
                                    <Bar
                                        dataKey="value"
                                        fill="#3b82f6"
                                        radius={[6, 6, 0, 0]}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
