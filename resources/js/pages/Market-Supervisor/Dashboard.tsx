import { Head } from '@inertiajs/react';
import {
    AlertCircle,
    Building,
    CheckCircle,
    DollarSign,
    Users,
} from 'lucide-react';

import {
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

const complianceData = [
    { month: 'Jan', compliant: 42, nonCompliant: 3 },
    { month: 'Feb', compliant: 45, nonCompliant: 3 },
    { month: 'Mar', compliant: 49, nonCompliant: 3 },
    { month: 'Apr', compliant: 52, nonCompliant: 3 },
    { month: 'May', compliant: 54, nonCompliant: 3 },
    { month: 'Jun', compliant: 55, nonCompliant: 3 },
];

interface DashboardStats {
    vendors: number;
    occupied: number;
    available: number;
    revenue: number;
}

interface SupervisorDashboardProps {
    stats: DashboardStats;
}

const recentActivities = [
    {
        id: 1,
        type: 'Vendor',
        title: 'New vendor registered',
        description: 'John Doe - Stall A12',
        time: '2 hours ago',
        icon: Users,
        color: 'text-blue-600',
    },
    {
        id: 2,
        type: 'Payment',
        title: 'Payment received',
        description: 'P5,000 from Jane Smith',
        time: '3 hours ago',
        icon: DollarSign,
        color: 'text-emerald-600',
    },
    {
        id: 3,
        type: 'Stall',
        title: 'Stall assignment updated',
        description: 'Stall B05 now occupied',
        time: '5 hours ago',
        icon: Building,
        color: 'text-purple-600',
    },
    {
        id: 4,
        type: 'Vendor',
        title: 'Vendor profile updated',
        description: 'Mike Johnson - Stall C08',
        time: '6 hours ago',
        icon: Users,
        color: 'text-blue-600',
    },
    {
        id: 5,
        type: 'Payment',
        title: 'Payment overdue',
        description: 'P3,200 from Tom Wilson',
        time: '1 day ago',
        icon: AlertCircle,
        color: 'text-amber-600',
    },
];

export default function SupervisorDashboard({
    stats,
}: SupervisorDashboardProps) {
    // Update stall utilization data with dynamic stats
    const stallUtilizationData = [
        { name: 'Occupied', value: stats.occupied },
        { name: 'Vacant', value: stats.available },
    ];
    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />

            <div className="p-4 md:p-6 bg-gray-50 space-y-6">
                {/* METRICS - 4 COLUMNS */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Card 1 */}
                    <div className="bg-gradient-to-br from-blue-400 to-blue-500 p-4 rounded-lg text-white flex justify-between">
                        <div>
                            <p className="text-xs">Total Vendors</p>
                            <p className="text-xl font-bold">{stats.vendors}</p>
                            <p className="text-xs">Active vendors</p>
                        </div>
                        <Users />
                    </div>

                    {/* Card 2 */}
                    <div className="bg-gradient-to-br from-emerald-400 to-emerald-500 p-4 rounded-lg text-white flex justify-between">
                        <div>
                            <p className="text-xs">Total Stalls</p>
                            <p className="text-xl font-bold">
                                {stats.occupied + stats.available}
                            </p>
                        </div>
                        <Building />
                    </div>

                    {/* Card 3 */}
                    <div className="bg-gradient-to-br from-purple-400 to-purple-500 p-4 rounded-lg text-white flex justify-between">
                        <div>
                            <p className="text-xs">Occupied</p>
                            <p className="text-xl font-bold">
                                {stats.occupied}
                            </p>
                        </div>
                        <CheckCircle />
                    </div>

                    {/* Card 4 */}
                    <div className="bg-gradient-to-br from-amber-400 to-amber-500 p-4 rounded-lg text-white flex justify-between">
                        <div>
                            <p className="text-xs">Vacant</p>
                            <p className="text-xl font-bold">
                                {stats.available}
                            </p>
                        </div>
                        <AlertCircle />
                    </div>
                </div>

                {/* CHARTS ROW */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    {/* Vendor Compliance - WIDER */}
                    <div className="lg:col-span-2 bg-white p-4 rounded-lg shadow-sm">
                        <h2 className="font-semibold mb-3">
                            Vendor Compliance
                        </h2>

                        <div className="h-72">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={complianceData}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="month" />
                                    <YAxis />
                                    <Tooltip />
                                    <Legend />

                                    <Bar dataKey="compliant" fill="#3b82f6" />
                                    <Bar
                                        dataKey="nonCompliant"
                                        fill="#93c5fd"
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Stall Utilization */}
                    <div className="bg-white p-4 rounded-xl shadow-sm">
                        <h2 className="font-semibold mb-3 text-gray-900">
                            Stall Utilization
                        </h2>

                        <div className="relative h-72">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <defs>
                                        {/* Blue Gradients */}
                                        <linearGradient
                                            id="occupiedBlue"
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
                                            id="vacantBlue"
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
                                    </defs>

                                    <Pie
                                        data={stallUtilizationData}
                                        dataKey="value"
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={65} // makes it donut (modern)
                                        outerRadius={90}
                                        paddingAngle={3}
                                        stroke="none"
                                    >
                                        {stallUtilizationData.map(
                                            (entry, index) => (
                                                <Cell
                                                    key={index}
                                                    fill={
                                                        index === 0
                                                            ? 'url(#occupiedBlue)'
                                                            : 'url(#vacantBlue)'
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
                                <p className="text-2xl font-bold text-gray-900">
                                    {Math.round(
                                        (stallUtilizationData[0].value /
                                            stallUtilizationData.reduce(
                                                (sum, item) => sum + item.value,
                                                0,
                                            )) *
                                            100,
                                    )}
                                    %
                                </p>
                                <p className="text-xs text-gray-500">
                                    Occupied
                                </p>
                            </div>
                        </div>

                        {/* SIMPLE LEGEND */}
                        <div className="flex justify-center gap-6 mt-4">
                            {stallUtilizationData.map((item, index) => (
                                <div
                                    key={item.name}
                                    className="flex items-center gap-2"
                                >
                                    <div
                                        className="w-3 h-3 rounded-full"
                                        style={{
                                            background:
                                                index === 0
                                                    ? 'linear-gradient(135deg,#3b82f6,#1d4ed8)'
                                                    : 'linear-gradient(135deg,#93c5fd,#60a5fa)',
                                        }}
                                    />
                                    <span className="text-sm text-gray-700">
                                        {item.name} ({item.value})
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* FULL WIDTH RECENT ACTIVITIES */}
                <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-100">
                        <h2 className="font-semibold text-gray-900">
                            Recent Activities
                        </h2>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b border-gray-100">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Type
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Activity
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Description
                                    </th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Time
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {recentActivities.map((activity, index) => {
                                    const Icon = activity.icon;
                                    return (
                                        <tr
                                            key={activity.id}
                                            className={`hover:bg-gray-50 transition-colors ${index === 0 ? '' : ''}`}
                                        >
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                                    {activity.type}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-3">
                                                    <div
                                                        className={`p-2 rounded-lg bg-opacity-10 ${activity.color} bg-opacity-10`}
                                                    >
                                                        <Icon
                                                            className={`w-4 h-4 ${activity.color}`}
                                                        />
                                                    </div>
                                                    <span className="text-sm font-medium text-gray-900">
                                                        {activity.title}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-sm text-gray-600">
                                                    {activity.description}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right">
                                                <span className="text-xs text-gray-400">
                                                    {activity.time}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
