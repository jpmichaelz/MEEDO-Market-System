import { Head } from '@inertiajs/react';
import {
    Activity,
    BarChart3,
    Calendar,
    DollarSign,
    Download,
    FileText,
    Filter,
    TrendingUp,
    Users,
} from 'lucide-react';
import { useState } from 'react';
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
        title: 'Reports',
        href: '/head/reports',
    },
];

// Mock data for comprehensive analytics
const monthlyRevenueData = [
    { month: 'Jan', revenue: 45000, vendors: 42, stalls: 60 },
    { month: 'Feb', revenue: 52000, vendors: 45, stalls: 60 },
    { month: 'Mar', revenue: 58000, vendors: 49, stalls: 60 },
    { month: 'Apr', revenue: 61000, vendors: 52, stalls: 60 },
    { month: 'May', revenue: 65000, vendors: 54, stalls: 60 },
    { month: 'Jun', revenue: 68000, vendors: 55, stalls: 60 },
    { month: 'Jul', revenue: 72000, vendors: 58, stalls: 60 },
    { month: 'Aug', revenue: 75000, vendors: 61, stalls: 60 },
    { month: 'Sep', revenue: 78000, vendors: 63, stalls: 60 },
    { month: 'Oct', revenue: 82000, vendors: 67, stalls: 60 },
    { month: 'Nov', revenue: 85000, vendors: 70, stalls: 60 },
    { month: 'Dec', revenue: 88000, vendors: 73, stalls: 60 },
];

const yearlyRevenueData = [
    { year: '2019', revenue: 450000, vendors: 35, stalls: 50 },
    { year: '2020', revenue: 520000, vendors: 42, stalls: 55 },
    { year: '2021', revenue: 680000, vendors: 48, stalls: 58 },
    { year: '2022', revenue: 750000, vendors: 55, stalls: 60 },
    { year: '2023', revenue: 820000, vendors: 65, stalls: 60 },
    { year: '2024', revenue: 880000, vendors: 73, stalls: 60 },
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

const complianceTrendData = [
    { month: 'Jan', compliant: 38, nonCompliant: 4 },
    { month: 'Feb', compliant: 40, nonCompliant: 5 },
    { month: 'Mar', compliant: 44, nonCompliant: 5 },
    { month: 'Apr', compliant: 47, nonCompliant: 5 },
    { month: 'May', compliant: 51, nonCompliant: 4 },
    { month: 'Jun', compliant: 55, nonCompliant: 5 },
    { month: 'Jul', compliant: 58, nonCompliant: 4 },
    { month: 'Aug', compliant: 60, nonCompliant: 3 },
    { month: 'Sep', compliant: 63, nonCompliant: 3 },
    { month: 'Oct', compliant: 65, nonCompliant: 2 },
    { month: 'Nov', compliant: 68, nonCompliant: 2 },
    { month: 'Dec', compliant: 70, nonCompliant: 3 },
];

export default function HeadReports() {
    const [selectedPeriod, setSelectedPeriod] = useState('monthly');
    const [selectedYear, setSelectedYear] = useState('2024');

    const currentYearData = yearlyRevenueData.find(
        (d) => d.year === selectedYear,
    );
    const totalRevenue = monthlyRevenueData.reduce(
        (sum, item) => sum + item.revenue,
        0,
    );
    const avgMonthlyRevenue = totalRevenue / monthlyRevenueData.length;
    const totalVendors =
        monthlyRevenueData[monthlyRevenueData.length - 1]?.vendors || 0;
    const totalStalls =
        monthlyRevenueData[monthlyRevenueData.length - 1]?.stalls || 0;

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Reports" />
            <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-3 overflow-y-auto">
                {/* Page Header */}
                <div className="mb-4">
                    <h1 className="text-xl font-bold text-blue-900 flex items-center gap-2">
                        <FileText className="w-5 h-5 text-blue-600" />
                        Analytics & Reports
                    </h1>
                    <p className="text-blue-600 text-xs mt-1">
                        Comprehensive Market Management Analytics
                    </p>
                </div>

                {/* Period Selector */}
                <div className="bg-white rounded-xl shadow-lg border border-blue-100 p-4 mb-6">
                    <div className="flex flex-col sm:flex-row gap-4 items-center">
                        <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-blue-500" />
                            <label className="text-sm font-medium text-blue-900">
                                Period:
                            </label>
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setSelectedPeriod('monthly')}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                                    selectedPeriod === 'monthly'
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                                }`}
                            >
                                Monthly
                            </button>
                            <button
                                onClick={() => setSelectedPeriod('yearly')}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                                    selectedPeriod === 'yearly'
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                                }`}
                            >
                                Yearly
                            </button>
                        </div>
                        {selectedPeriod === 'yearly' && (
                            <div className="flex items-center gap-2">
                                <Filter className="w-4 h-4 text-blue-500" />
                                <select
                                    value={selectedYear}
                                    onChange={(e) =>
                                        setSelectedYear(e.target.value)
                                    }
                                    className="px-3 py-2 border border-blue-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                >
                                    {yearlyRevenueData.map((item) => (
                                        <option
                                            key={item.year}
                                            value={item.year}
                                        >
                                            {item.year}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}
                    </div>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
                    <div className="bg-white rounded-xl shadow-lg border border-blue-100 p-4 hover:shadow-xl transition-all duration-300">
                        <div className="flex items-center justify-between">
                            <div className="flex-1">
                                <p className="text-xs font-medium text-blue-600 uppercase tracking-wider">
                                    Total Revenue
                                </p>
                                <p className="mt-1 text-xl font-bold text-blue-900">
                                    ₱
                                    {selectedPeriod === 'monthly'
                                        ? avgMonthlyRevenue.toLocaleString()
                                        : currentYearData?.revenue.toLocaleString()}
                                </p>
                                <div className="mt-2 flex items-center text-xs">
                                    <TrendingUp className="mr-1 h-3 w-3 text-emerald-500" />
                                    <span className="text-emerald-600 font-semibold">
                                        +
                                        {selectedPeriod === 'monthly'
                                            ? '12.3%'
                                            : '7.3%'}
                                    </span>
                                    <span className="text-gray-500 ml-1">
                                        vs last period
                                    </span>
                                </div>
                            </div>
                            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-3 shadow-lg">
                                <DollarSign className="h-5 w-5 text-white" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-lg border border-blue-100 p-4 hover:shadow-xl transition-all duration-300">
                        <div className="flex items-center justify-between">
                            <div className="flex-1">
                                <p className="text-xs font-medium text-blue-600 uppercase tracking-wider">
                                    Total Vendors
                                </p>
                                <p className="mt-1 text-xl font-bold text-blue-900">
                                    {selectedPeriod === 'monthly'
                                        ? totalVendors
                                        : currentYearData?.vendors}
                                </p>
                                <div className="mt-2 flex items-center text-xs">
                                    <Users className="mr-1 h-3 w-3 text-blue-500" />
                                    <span className="text-blue-600 font-semibold">
                                        {selectedPeriod === 'monthly'
                                            ? '+8 this month'
                                            : '+12.2% YoY'}
                                    </span>
                                </div>
                            </div>
                            <div className="bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl p-3 shadow-lg">
                                <Users className="h-5 w-5 text-white" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-lg border border-blue-100 p-4 hover:shadow-xl transition-all duration-300">
                        <div className="flex items-center justify-between">
                            <div className="flex-1">
                                <p className="text-xs font-medium text-blue-600 uppercase tracking-wider">
                                    Total Stalls
                                </p>
                                <p className="mt-1 text-xl font-bold text-blue-900">
                                    {selectedPeriod === 'monthly'
                                        ? totalStalls
                                        : currentYearData?.stalls}
                                </p>
                                <div className="mt-2 flex items-center text-xs">
                                    <Activity className="mr-1 h-3 w-3 text-blue-500" />
                                    <span className="text-blue-600 font-semibold">
                                        No change
                                    </span>
                                </div>
                            </div>
                            <div className="bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl p-3 shadow-lg">
                                <Activity className="h-5 w-5 text-white" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-lg border border-blue-100 p-4 hover:shadow-xl transition-all duration-300">
                        <div className="flex items-center justify-between">
                            <div className="flex-1">
                                <p className="text-xs font-medium text-blue-600 uppercase tracking-wider">
                                    Compliance Rate
                                </p>
                                <p className="mt-1 text-xl font-bold text-blue-900">
                                    94.2%
                                </p>
                                <div className="mt-2 flex items-center text-xs">
                                    <TrendingUp className="mr-1 h-3 w-3 text-emerald-500" />
                                    <span className="text-emerald-600 font-semibold">
                                        +2.1%
                                    </span>
                                    <span className="text-gray-500 ml-1">
                                        improvement
                                    </span>
                                </div>
                            </div>
                            <div className="bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl p-3 shadow-lg">
                                <BarChart3 className="h-5 w-5 text-white" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Charts Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
                    {/* Revenue Trend Chart */}
                    <div className="lg:col-span-2 bg-white rounded-xl shadow-lg border border-blue-100 p-5">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold text-blue-900">
                                {selectedPeriod === 'monthly'
                                    ? 'Monthly Revenue Trend'
                                    : 'Yearly Revenue Trend'}
                            </h2>
                            <div className="flex items-center gap-2">
                                <TrendingUp className="w-5 h-5 text-blue-600" />
                                <button className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-xs hover:bg-blue-200 transition-colors flex items-center gap-1">
                                    <Download className="w-3 h-3" />
                                    Export
                                </button>
                            </div>
                        </div>
                        <div className="h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart
                                    data={
                                        selectedPeriod === 'monthly'
                                            ? monthlyRevenueData
                                            : yearlyRevenueData
                                    }
                                >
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
                                        dataKey={
                                            selectedPeriod === 'monthly'
                                                ? 'month'
                                                : 'year'
                                        }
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

                    {/* Vendor Status Distribution */}
                    <div className="bg-white rounded-xl shadow-lg border border-blue-100 p-5">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold text-blue-900">
                                Vendor Status
                            </h2>
                            <Users className="w-5 h-5 text-blue-500" />
                        </div>
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={vendorStatusData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {vendorStatusData.map(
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
                        </div>
                        <div className="flex justify-center gap-4 mt-4">
                            {vendorStatusData.map((item) => (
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

                {/* Additional Analytics */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
                    {/* Stall Occupancy */}
                    <div className="bg-white rounded-xl shadow-lg border border-blue-100 p-5">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold text-blue-900">
                                Stall Occupancy
                            </h2>
                            <Activity className="w-5 h-5 text-blue-500" />
                        </div>
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={stallOccupancyData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                    >
                                        {stallOccupancyData.map(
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
                        </div>
                        <div className="flex justify-center gap-4 mt-4">
                            {stallOccupancyData.map((item) => (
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

                    {/* Compliance Trend */}
                    <div className="bg-white rounded-xl shadow-lg border border-blue-100 p-5">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold text-blue-900">
                                Compliance Trend
                            </h2>
                            <BarChart3 className="w-5 h-5 text-blue-500" />
                        </div>
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    data={
                                        selectedPeriod === 'monthly'
                                            ? complianceTrendData.slice(0, 6)
                                            : complianceTrendData.filter(
                                                  (_, i) => i % 2 === 0,
                                              )
                                    }
                                >
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        stroke="#f0f0f0"
                                    />
                                    <XAxis
                                        dataKey={
                                            selectedPeriod === 'monthly'
                                                ? 'month'
                                                : 'month'
                                        }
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
                </div>

                {/* Export Options */}
                <div className="bg-white rounded-xl shadow-lg border border-blue-100 p-5">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-bold text-blue-900">
                            Export Reports
                        </h2>
                        <Download className="w-5 h-5 text-blue-500" />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        <button className="flex items-center justify-center gap-2 px-4 py-3 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors">
                            <FileText className="w-4 h-4" />
                            <span className="text-sm font-medium">
                                PDF Report
                            </span>
                        </button>
                        <button className="flex items-center justify-center gap-2 px-4 py-3 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors">
                            <Download className="w-4 h-4" />
                            <span className="text-sm font-medium">
                                Excel Data
                            </span>
                        </button>
                        <button className="flex items-center justify-center gap-2 px-4 py-3 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors">
                            <FileText className="w-4 h-4" />
                            <span className="text-sm font-medium">
                                CSV Export
                            </span>
                        </button>
                        <button className="flex items-center justify-center gap-2 px-4 py-3 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors">
                            <Calendar className="w-4 h-4" />
                            <span className="text-sm font-medium">
                                Schedule Report
                            </span>
                        </button>
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
