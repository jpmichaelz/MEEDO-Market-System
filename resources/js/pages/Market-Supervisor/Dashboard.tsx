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
            <div className="min-h-screen p-4 md:p-6 bg-gray-50">
                {/* Top Metrics Cards - matching the image exactly */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <div className="bg-white rounded-xl shadow-sm p-5 flex items-center justify-between">
                        <div>
                            <p className="text-sm text-slate-500">
                                Total Vendors
                            </p>
                            <p className="text-2xl font-bold text-slate-900 mt-1">
                                58
                            </p>
                            <p className="text-xs text-emerald-600 mt-1">
                                +5 this month
                            </p>
                        </div>
                        <div className="p-3 rounded-full bg-blue-50 text-blue-600">
                            <Users className="w-6 h-6" />
                        </div>
                    </div>
                    <div className="bg-white rounded-xl shadow-sm p-5 flex items-center justify-between">
                        <div>
                            <p className="text-sm text-slate-500">
                                Total Stalls
                            </p>
                            <p className="text-2xl font-bold text-slate-900 mt-1">
                                60
                            </p>
                            <p className="text-xs text-slate-500 mt-1">
                                No change
                            </p>
                        </div>
                        <div className="p-3 rounded-full bg-blue-50 text-blue-600">
                            <Building className="w-6 h-6" />
                        </div>
                    </div>
                    <div className="bg-white rounded-xl shadow-sm p-5 flex items-center justify-between">
                        <div>
                            <p className="text-sm text-slate-500">
                                Occupied Stalls
                            </p>
                            <p className="text-2xl font-bold text-slate-900 mt-1">
                                45
                            </p>
                            <p className="text-xs text-emerald-600 mt-1">
                                75% occupancy
                            </p>
                        </div>
                        <div className="p-3 rounded-full bg-blue-50 text-blue-600">
                            <CheckCircle className="w-6 h-6" />
                        </div>
                    </div>
                    <div className="bg-white rounded-xl shadow-sm p-5 flex items-center justify-between">
                        <div>
                            <p className="text-sm text-slate-500">
                                Vacant Stalls
                            </p>
                            <p className="text-2xl font-bold text-slate-900 mt-1">
                                15
                            </p>
                            <p className="text-xs text-amber-600 mt-1">
                                25% vacancy
                            </p>
                        </div>
                        <div className="p-3 rounded-full bg-blue-50 text-blue-600">
                            <AlertCircle className="w-6 h-6" />
                        </div>
                    </div>
                </div>

                {/* Charts Section - matching the image layout */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                    {/* Vendor Compliance Chart */}
                    <div className="lg:col-span-2 bg-white rounded-xl shadow-sm p-6">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">
                            Vendor Compliance
                        </h2>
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
                    <div className="bg-white rounded-xl shadow-sm p-4 lg:p-6">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">
                            Recent Activities
                        </h2>
                        <div className="space-y-3 max-h-80 lg:max-h-64 overflow-y-auto">
                            {recentActivities.map((activity) => {
                                const Icon = activity.icon;
                                return (
                                    <div
                                        key={activity.id}
                                        className="flex items-start gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors"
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
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Stall Utilization Chart */}
                    <div className="bg-white rounded-xl shadow-sm p-4 lg:p-6">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">
                            Stall Utilization
                        </h2>
                        <div className="h-48 lg:h-64">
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
                                        <span className="text-sm text-slate-600">
                                            {item.name}: {item.value}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Revenue Trend */}
                    <div className="lg:col-span-2 bg-white rounded-xl shadow-sm p-4 lg:p-6">
                        <div className="flex items-center gap-2 mb-4">
                            <TrendingUp className="w-5 h-5 text-blue-600" />
                            <h2 className="text-lg font-semibold text-gray-900">
                                Revenue Trend
                            </h2>
                        </div>

                        <div className="h-48 lg:h-64">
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
