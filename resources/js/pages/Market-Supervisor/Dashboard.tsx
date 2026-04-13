import { Head, Link } from '@inertiajs/react';
import {
    Building,
    DollarSign,
    SquareArrowOutUpRight,
    Users,
} from 'lucide-react';
import { useState } from 'react';

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

import { route } from 'ziggy-js';

import CompactRecentActivities from '@/components/CompactRecentActivities';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/market-supervisor/dashboard' },
];

interface DashboardStats {
    vendors: number;
    occupied: number;
    available: number;
    revenue: number;
}

interface PendingApplication {
    application_id: number;
    application_type: 'rental' | 'loi';
    application_status: string;
    submitted_at: string;
    vendor_name: string;
    stall_number: string;
    stall_establishment: string;
}

interface SupervisorDashboardProps {
    stats: DashboardStats;
    pendingApplications: PendingApplication[];
}

export default function SupervisorDashboard({
    stats,
    pendingApplications,
}: SupervisorDashboardProps) {
    const [filter, setFilter] = useState<'all' | 'loi' | 'rental'>('all');
    const [selectedEstablishment, setSelectedEstablishment] =
        useState<string>('all');

    // Update stall utilization data with dynamic stats
    const stallUtilizationData = [
        { name: 'Occupied', value: stats.occupied },
        { name: 'Vacant', value: stats.available },
    ];

    // Filter applications based on selected filter
    const filteredApplications = pendingApplications.filter((app) => {
        if (filter === 'all') return true;
        // Use the application_type field to distinguish between LOI and Rental
        return app.application_type === filter;
    });
    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />

            <div className="p-2 py-4 md:p-3 bg-slate-100 dark:bg-gray-900 transition-colors duration-300">
                <div className="mx-auto max-w-7xl">
                    <div className="rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-lg dark:shadow-2xl overflow-hidden transition-colors duration-300">
                        <div className="p-6 space-y-6">
                            {/* METRICS - 4 COLUMNS */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                                {/* Card 1: Total Vendors */}
                                <div className="relative bg-blue-100 border border-blue-300/50 rounded-lg p-3 shadow-sm hover:shadow-xl hover:scale-102 transition-all duration-300 ease-out hover:border-blue-400/60 hover:bg-blue-200 overflow-hidden group">
                                    {/* Accent Bar */}
                                    <div className="absolute top-0 left-0 w-full h-1 bg-blue-600"></div>

                                    {/* Background Icon */}
                                    <Users className="absolute top-6 -right-2 w-20 h-20 text-blue-500 opacity-10 transition-all duration-300 group-hover:scale-110 group-hover:opacity-20" />

                                    <Link
                                        href={route(
                                            'market-supervisor.manage-vendors.index',
                                        )}
                                        className="relative z-10 float-right p-1 rounded-sm bg-white/80 text-blue-700 hover:bg-white hover:scale-110 transition-all duration-300 backdrop-blur-sm group-hover:shadow-md"
                                    >
                                        <SquareArrowOutUpRight className="w-4 h-4" />
                                    </Link>

                                    <div className="relative z-10 flex items-start space-x-2 mt-1">
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs font-medium text-blue-800 uppercase tracking-wide">
                                                Total Vendors
                                            </p>
                                            <p className="text-lg font-bold text-blue-900 mt-0.5">
                                                {stats.vendors}
                                            </p>
                                            <p className="text-xs text-blue-700 mt-0.5">
                                                Active vendors
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Card 2: Total Stalls */}
                                <div className="relative bg-amber-100/70 border border-amber-300/50 rounded-lg p-3 shadow-sm hover:shadow-xl hover:scale-102 transition-all duration-300 ease-out hover:border-amber-400/60 hover:bg-amber-200/80 overflow-hidden group">
                                    {/* Accent Bar */}
                                    <div className="absolute top-0 left-0 w-full h-1 bg-amber-600"></div>

                                    {/* Background Icon */}
                                    <Building className="absolute top-6 -right-2 w-20 h-20 text-amber-500 opacity-10 transition-all duration-300 group-hover:scale-110 group-hover:opacity-20" />

                                    <Link
                                        href={route(
                                            'market-supervisor.stall-mapping',
                                        )}
                                        className="relative z-10 float-right p-1 rounded-sm bg-white/80 text-amber-700 hover:bg-white hover:scale-110 transition-all duration-300 backdrop-blur-sm group-hover:shadow-md"
                                    >
                                        <SquareArrowOutUpRight className="w-4 h-4" />
                                    </Link>

                                    <div className="relative z-10 flex items-start space-x-2 mt-1">
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs font-medium text-amber-800 uppercase tracking-wide">
                                                Total Stalls
                                            </p>
                                            <p className="text-lg font-bold text-amber-900 mt-0.5">
                                                {stats.occupied +
                                                    stats.available}
                                            </p>
                                            <p className="text-xs text-amber-700 mt-0.5">
                                                Total capacity
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Card 3: Revenue */}
                                <div className="relative bg-green-100/60 border border-green-300/50 rounded-lg p-3 shadow-sm hover:shadow-xl hover:scale-102 transition-all duration-300 ease-out hover:border-green-400/60 hover:bg-green-200/70 overflow-hidden group">
                                    {/* Accent Bar */}
                                    <div className="absolute top-0 left-0 w-full h-1 bg-green-600"></div>

                                    {/* Background Icon */}
                                    <DollarSign className="absolute top-6 -right-2 w-20 h-20 text-green-500 opacity-10 transition-all duration-300 group-hover:scale-110 group-hover:opacity-20" />

                                    <Link
                                        href={route(
                                            'market-supervisor.payment-reports.index',
                                        )}
                                        className="relative z-10 float-right p-1 rounded-sm bg-white/80 text-green-700 hover:bg-white hover:scale-110 transition-all duration-300 backdrop-blur-sm group-hover:shadow-md"
                                    >
                                        <SquareArrowOutUpRight className="w-4 h-4" />
                                    </Link>

                                    <div className="relative z-10 flex items-start space-x-2 mt-1">
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs font-medium text-green-800 uppercase tracking-wide">
                                                Revenue
                                            </p>
                                            <p className="text-lg font-bold text-green-900 mt-0.5">
                                                $
                                                {stats.revenue.toLocaleString()}
                                            </p>

                                            <div className="mt-2">
                                                <select
                                                    value={
                                                        selectedEstablishment
                                                    }
                                                    onChange={(e) =>
                                                        setSelectedEstablishment(
                                                            e.target.value,
                                                        )
                                                    }
                                                    className="w-full text-xs px-2 py-1 rounded border border-green-300/50 bg-white/80 text-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                                >
                                                    <option value="all">
                                                        All Establishments
                                                    </option>
                                                    <option value="building-a">
                                                        Building A
                                                    </option>
                                                    <option value="building-b">
                                                        Building B
                                                    </option>
                                                    <option value="building-c">
                                                        Building C
                                                    </option>
                                                    <option value="food-court">
                                                        Food Court
                                                    </option>
                                                </select>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* CHARTS ROW */}
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                                {/* Pending Applications - WIDER */}
                                <div className="lg:col-span-2 bg-slate-50/80 dark:bg-gray-800/80 p-3 rounded-lg shadow-sm border border-slate-200/50 dark:border-gray-700/50 backdrop-blur-sm transition-colors duration-300">
                                    <div className="flex justify-between items-center mb-3">
                                        <h2 className="font-semibold text-blue-900 dark:text-blue-100">
                                            Pending Applications
                                        </h2>
                                        <div className="flex items-center gap-2">
                                            {/* Filter Buttons */}
                                            <div className="flex bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-1">
                                                <button
                                                    onClick={() =>
                                                        setFilter('all')
                                                    }
                                                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                                                        filter === 'all'
                                                            ? 'bg-blue-600 text-white'
                                                            : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white'
                                                    }`}
                                                >
                                                    All
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        setFilter('loi')
                                                    }
                                                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                                                        filter === 'loi'
                                                            ? 'bg-blue-600 text-white'
                                                            : 'text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200'
                                                    }`}
                                                >
                                                    LOI
                                                </button>
                                                <button
                                                    onClick={() =>
                                                        setFilter('rental')
                                                    }
                                                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                                                        filter === 'rental'
                                                            ? 'bg-blue-600 text-white'
                                                            : 'text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200'
                                                    }`}
                                                >
                                                    Rental
                                                </button>
                                            </div>
                                            <Link
                                                href={route(
                                                    'market-supervisor.rental-applications.index',
                                                )}
                                                className="text-xs text-blue-600 hover:text-blue-800 transition-colors"
                                            >
                                                View all →
                                            </Link>
                                        </div>
                                    </div>

                                    <div className="space-y-1">
                                        {filteredApplications.length > 0 ? (
                                            filteredApplications.map(
                                                (application) => (
                                                    <div
                                                        key={
                                                            application.application_id
                                                        }
                                                        className="bg-white dark:bg-gray-800 rounded-lg p-2 border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all duration-200"
                                                    >
                                                        <div className="flex items-center justify-between">
                                                            <div className="flex-1">
                                                                <div className="flex items-center gap-3">
                                                                    <div className="flex items-center gap-2">
                                                                        <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></div>
                                                                        <span className="font-medium text-gray-900 dark:text-white">
                                                                            {
                                                                                application.vendor_name
                                                                            }
                                                                        </span>
                                                                    </div>
                                                                    <span className="text-xs text-gray-500">
                                                                        • Stall{' '}
                                                                        {
                                                                            application.stall_number
                                                                        }
                                                                    </span>
                                                                    <span className="text-xs text-blue-500/60">
                                                                        •{' '}
                                                                        {
                                                                            application.stall_establishment
                                                                        }
                                                                    </span>
                                                                </div>
                                                                <div className="flex items-center gap-1.5 mt-0.5">
                                                                    <span
                                                                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                                                                            application.application_status ===
                                                                            'pending'
                                                                                ? 'bg-amber-100/80 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200'
                                                                                : application.application_status ===
                                                                                    'under_review'
                                                                                  ? 'bg-blue-100/80 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200'
                                                                                  : 'bg-gray-100/80 text-gray-800 dark:bg-gray-700/50 dark:text-gray-300'
                                                                        }`}
                                                                    >
                                                                        {application.application_status ===
                                                                        'pending'
                                                                            ? 'Pending'
                                                                            : application.application_status ===
                                                                                'under_review'
                                                                              ? 'Under Review'
                                                                              : 'Submitted'}
                                                                    </span>
                                                                    <span className="text-xs text-gray-400">
                                                                        {
                                                                            application.submitted_at
                                                                        }
                                                                    </span>
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                <button className="p-1 rounded-md bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-900 dark:text-blue-300 dark:hover:bg-blue-800 transition-colors">
                                                                    <SquareArrowOutUpRight className="w-3 h-3" />
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ),
                                            )
                                        ) : (
                                            <div className="text-center py-6 text-gray-500 dark:text-gray-400">
                                                <div className="w-10 h-10 mx-auto mb-2 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                                                    <Users className="w-5 h-5 text-gray-400" />
                                                </div>
                                                <p className="text-sm font-medium text-gray-900 dark:text-white">
                                                    No pending applications
                                                </p>
                                                <p className="text-xs mt-1 text-gray-500 dark:text-gray-400">
                                                    All rental applications have
                                                    been reviewed
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Stall Utilization */}
                                <div className="bg-slate-50/80 dark:bg-gray-800/80 p-3 rounded-lg shadow-sm border border-slate-200/50 dark:border-gray-700/50 backdrop-blur-sm transition-colors duration-300">
                                    <h2 className="font-semibold mb-3 text-gray-900 dark:text-white">
                                        Stall Utilization
                                    </h2>

                                    <div className="relative h-64">
                                        <ResponsiveContainer
                                            width="100%"
                                            height="100%"
                                        >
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
                                                    (stallUtilizationData[0]
                                                        .value /
                                                        stallUtilizationData.reduce(
                                                            (sum, item) =>
                                                                sum +
                                                                item.value,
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
                                        {stallUtilizationData.map(
                                            (item, index) => (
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
                                                        {item.name} (
                                                        {item.value})
                                                    </span>
                                                </div>
                                            ),
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* COMPACT RECENT ACTIVITIES */}
                            <CompactRecentActivities limit={3} />
                        </div>
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
