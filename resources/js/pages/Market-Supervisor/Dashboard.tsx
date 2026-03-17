import { Head } from '@inertiajs/react';
import {
    AlertCircle,
    Building,
    CheckCircle,
    DollarSign,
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
    { title: 'Dashboard', href: '/market-supervisor/dashboard' },
];

// Mock data matching the image design
const complianceData = [
    { month: 'Jan', compliant: 42, nonCompliant: 3 },
    { month: 'Feb', compliant: 45, nonCompliant: 3 },
    { month: 'Mar', compliant: 49, nonCompliant: 3 },
    { month: 'Apr', compliant: 52, nonCompliant: 3 },
    { month: 'May', compliant: 54, nonCompliant: 3 },
    { month: 'Jun', compliant: 55, nonCompliant: 3 },
];

const stallUtilizationData = [
    { name: 'Occupied', value: 45, color: '#2563eb' },
    { name: 'Vacant', value: 15, color: '#93c5fd' },
];

const recentActivities = [
    {
        id: 1,
        type: 'vendor',
        title: 'New vendor registered',
        description: 'John Doe - Stall A12',
        time: '2 hours ago',
        icon: Users,
        color: 'text-blue-600',
    },
    {
        id: 2,
        type: 'payment',
        title: 'Payment received',
        description: 'P5,000 from Jane Smith',
        time: '3 hours ago',
        icon: DollarSign,
        color: 'text-green-600',
    },
    {
        id: 3,
        type: 'stall',
        title: 'Stall assignment updated',
        description: 'Stall B05 now occupied',
        time: '5 hours ago',
        icon: Building,
        color: 'text-purple-600',
    },
    {
        id: 4,
        type: 'vendor',
        title: 'Vendor profile updated',
        description: 'Mike Johnson - Stall C08',
        time: '6 hours ago',
        icon: Users,
        color: 'text-blue-600',
    },
    {
        id: 5,
        type: 'payment',
        title: 'Payment overdue',
        description: 'P3,200 from Tom Wilson',
        time: '1 day ago',
        icon: AlertCircle,
        color: 'text-red-600',
    },
];

// New analytics data for modern charts
const revenueTrendData = [
    { month: 'Jan', revenue: 45000, vendors: 42 },
    { month: 'Feb', revenue: 52000, vendors: 45 },
    { month: 'Mar', revenue: 58000, vendors: 49 },
    { month: 'Apr', revenue: 61000, vendors: 52 },
    { month: 'May', revenue: 65000, vendors: 54 },
    { month: 'Jun', revenue: 68000, vendors: 55 },
];

export default function SupervisorDashboard() {
    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="p-4 md:p-6 bg-gray-50">
                {/* Metrics Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
                    <div className="bg-gradient-to-br from-blue-400 to-blue-500 rounded-lg shadow-lg p-4 flex items-center justify-between text-white">
                        <div>
                            <p className="text-xs text-blue-100">
                                Total Vendors
                            </p>
                            <p className="text-xl font-bold text-white">58</p>
                            <p className="text-xs text-blue-100">
                                +5 this month
                            </p>
                        </div>
                        <div className="p-2 rounded-full bg-white/20 text-white">
                            <Users className="w-5 h-5" />
                        </div>
                    </div>
                    <div className="bg-gradient-to-br from-emerald-400 to-emerald-500 rounded-lg shadow-lg p-4 flex items-center justify-between text-white">
                        <div>
                            <p className="text-xs text-emerald-100">
                                Total Stalls
                            </p>
                            <p className="text-xl font-bold text-white">60</p>
                            <p className="text-xs text-emerald-100">
                                No change
                            </p>
                        </div>
                        <div className="p-2 rounded-full bg-white/20 text-white">
                            <Building className="w-5 h-5" />
                        </div>
                    </div>
                    <div className="bg-gradient-to-br from-purple-400 to-purple-500 rounded-lg shadow-lg p-4 flex items-center justify-between text-white">
                        <div>
                            <p className="text-xs text-purple-100">
                                Occupied Stalls
                            </p>
                            <p className="text-xl font-bold text-white">45</p>
                            <p className="text-xs text-purple-100">
                                75% occupancy
                            </p>
                        </div>
                        <div className="p-2 rounded-full bg-white/20 text-white">
                            <CheckCircle className="w-5 h-5" />
                        </div>
                    </div>
                    <div className="bg-gradient-to-br from-amber-400 to-amber-500 rounded-lg shadow-lg p-4 flex items-center justify-between text-white">
                        <div>
                            <p className="text-xs text-amber-100">
                                Vacant Stalls
                            </p>
                            <p className="text-xl font-bold text-white">15</p>
                            <p className="text-xs text-amber-100">
                                25% vacancy
                            </p>
                        </div>
                        <div className="p-2 rounded-full bg-white/20 text-white">
                            <AlertCircle className="w-5 h-5" />
                        </div>
                    </div>
                </div>

                {/* Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
                    <div className="lg:col-span-2 bg-white rounded-lg shadow-sm p-4">
                        <h2 className="text-base font-semibold text-gray-900 mb-3">
                            Vendor Compliance
                        </h2>
                        <div className="h-80">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    data={complianceData}
                                    margin={{
                                        top: 30,
                                        right: 40,
                                        left: 30,
                                        bottom: 10,
                                    }}
                                >
                                    <defs>
                                        <linearGradient
                                            id="compliantGradient"
                                            x1="0"
                                            y1="0"
                                            x2="0"
                                            y2="1"
                                        >
                                            <stop
                                                offset="5%"
                                                stopColor="#60a5fa"
                                                stopOpacity={0.9}
                                            />
                                            <stop
                                                offset="95%"
                                                stopColor="#3b82f6"
                                                stopOpacity={0.7}
                                            />
                                        </linearGradient>
                                        <linearGradient
                                            id="nonCompliantGradient"
                                            x1="0"
                                            y1="0"
                                            x2="0"
                                            y2="1"
                                        >
                                            <stop
                                                offset="5%"
                                                stopColor="#a5f3fc"
                                                stopOpacity={0.9}
                                            />
                                            <stop
                                                offset="95%"
                                                stopColor="#67e8f9"
                                                stopOpacity={0.7}
                                            />
                                        </linearGradient>
                                        <filter
                                            id="shadow"
                                            x="-50%"
                                            y="-50%"
                                            width="200%"
                                            height="200%"
                                        >
                                            <feDropShadow
                                                dx="0"
                                                dy="2"
                                                stdDeviation="3"
                                                floodOpacity={0.15}
                                            />
                                        </filter>
                                    </defs>
                                    <CartesianGrid
                                        strokeDasharray="2 2"
                                        stroke="#f3f4f6"
                                    />
                                    <XAxis
                                        dataKey="month"
                                        stroke="#9ca3af"
                                        fontSize={13}
                                        tick={{ fill: '#6b7280' }}
                                        axisLine={{ stroke: '#e5e7eb' }}
                                    />
                                    <YAxis
                                        stroke="#9ca3af"
                                        fontSize={13}
                                        tick={{ fill: '#6b7280' }}
                                        axisLine={{ stroke: '#e5e7eb' }}
                                    />
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: '#ffffff',
                                            border: 'none',
                                            borderRadius: '8px',
                                            boxShadow:
                                                '0 10px 25px rgba(0, 0, 0, 0.1)',
                                            padding: '14px 18px',
                                        }}
                                        labelStyle={{
                                            color: '#111827',
                                            fontWeight: 700,
                                            marginBottom: '6px',
                                            fontSize: 14,
                                        }}
                                        itemStyle={{
                                            padding: '3px 0',
                                            fontSize: 13,
                                        }}
                                    />
                                    <Legend
                                        wrapperStyle={{ paddingTop: '20px' }}
                                        iconType="rect"
                                        iconSize={16}
                                        fontSize={13}
                                    />
                                    <Bar
                                        dataKey="compliant"
                                        fill="url(#compliantGradient)"
                                        name="Compliant"
                                        radius={[6, 6, 0, 0]}
                                        maxBarSize={50}
                                        filter="url(#shadow)"
                                    />
                                    <Bar
                                        dataKey="nonCompliant"
                                        fill="url(#nonCompliantGradient)"
                                        name="Non-Compliant"
                                        radius={[6, 6, 0, 0]}
                                        maxBarSize={50}
                                        filter="url(#shadow)"
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Recent Activities */}
                    <div className="bg-white rounded-lg shadow-sm p-3">
                        <h2 className="text-sm font-semibold text-gray-900 mb-2">
                            Recent Activity
                        </h2>
                        <div className="space-y-2 max-h-64 overflow-y-auto">
                            {recentActivities.map((activity) => {
                                const Icon = activity.icon;
                                return (
                                    <div
                                        key={activity.id}
                                        className="flex items-start gap-2 p-2 rounded-lg hover:bg-slate-50 transition-colors"
                                    >
                                        <div
                                            className={`p-2 rounded-lg ${activity.color} bg-opacity-10`}
                                        >
                                            <Icon
                                                className={`w-4 h-4 ${activity.color}`}
                                            />
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-sm font-medium text-slate-900">
                                                {activity.title}
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                {activity.description}
                                            </p>
                                            <p className="text-xs text-slate-400 mt-1">
                                                {activity.time}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Bottom Section - Stall Utilization and Modern Analytics */}
                {/* Bottom Section - Stall Utilization and Revenue Trend */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <div className="bg-white rounded-lg shadow-sm p-4">
                        <h2 className="text-base font-semibold text-gray-900 mb-3">
                            Stall Utilization
                        </h2>
                        <div className="h-56 lg:h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <defs>
                                        <linearGradient
                                            id="occupiedGradient"
                                            x1="0"
                                            y1="0"
                                            x2="0"
                                            y2="1"
                                        >
                                            <stop
                                                offset="0%"
                                                stopColor="#3b82f6"
                                                stopOpacity={1}
                                            />
                                            <stop
                                                offset="100%"
                                                stopColor="#1d4ed8"
                                                stopOpacity={0.8}
                                            />
                                        </linearGradient>
                                        <linearGradient
                                            id="vacantGradient"
                                            x1="0"
                                            y1="0"
                                            x2="0"
                                            y2="1"
                                        >
                                            <stop
                                                offset="0%"
                                                stopColor="#a5f3fc"
                                                stopOpacity={1}
                                            />
                                            <stop
                                                offset="100%"
                                                stopColor="#67e8f9"
                                                stopOpacity={0.8}
                                            />
                                        </linearGradient>
                                        <filter
                                            id="pieShadow"
                                            x="-50%"
                                            y="-50%"
                                            width="200%"
                                            height="200%"
                                        >
                                            <feDropShadow
                                                dx="0"
                                                dy="2"
                                                stdDeviation="3"
                                                floodOpacity={0.15}
                                            />
                                        </filter>
                                    </defs>
                                    <Pie
                                        data={stallUtilizationData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={50}
                                        outerRadius={85}
                                        paddingAngle={3}
                                        dataKey="value"
                                        startAngle={90}
                                        endAngle={-270}
                                        filter="url(#pieShadow)"
                                    >
                                        {stallUtilizationData.map(
                                            (entry, index) => (
                                                <Cell
                                                    key={`cell-${index}`}
                                                    fill={
                                                        index === 0
                                                            ? 'url(#occupiedGradient)'
                                                            : 'url(#vacantGradient)'
                                                    }
                                                    stroke="#ffffff"
                                                    strokeWidth={2}
                                                />
                                            ),
                                        )}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: '#ffffff',
                                            border: 'none',
                                            borderRadius: '12px',
                                            boxShadow:
                                                '0 10px 25px rgba(0, 0, 0, 0.1)',
                                            padding: '12px 16px',
                                        }}
                                        labelStyle={{
                                            color: '#374151',
                                            fontWeight: 600,
                                            fontSize: 13,
                                        }}
                                        itemStyle={{ fontSize: 12 }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>

                            <div className="flex justify-center gap-6 mt-6">
                                {stallUtilizationData.map((item, index) => (
                                    <div
                                        key={item.name}
                                        className="flex items-center gap-3 bg-gray-50 px-4 py-2 rounded-lg"
                                    >
                                        <div
                                            className="w-4 h-4 rounded-full shadow-sm"
                                            style={{
                                                background:
                                                    index === 0
                                                        ? 'linear-gradient(135deg, #3b82f6, #1d4ed8)'
                                                        : 'linear-gradient(135deg, #a5f3fc, #67e8f9)',
                                            }}
                                        />
                                        <div className="text-left">
                                            <p className="text-sm font-medium text-gray-900">
                                                {item.name}
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                {item.value}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Revenue Trend */}
                    <div className="lg:col-span-2 bg-white rounded-lg shadow-sm p-4">
                        <div className="flex items-center gap-2 mb-4">
                            <TrendingUp className="w-5 h-5 text-blue-600" />
                            <h2 className="text-base font-semibold text-gray-900">
                                Revenue Trend
                            </h2>
                        </div>

                        <div className="h-48">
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
