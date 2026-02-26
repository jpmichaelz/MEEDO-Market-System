import { Head } from '@inertiajs/react';
import {
    AlertCircle,
    DollarSign,
    Store,
    TrendingDown,
    TrendingUp,
    Users,
} from 'lucide-react';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/head/dashboard',
    },
];

export default function HeadDashboard() {
    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Head Dashboard" />
            <div className="space-y-6">
                {/* Summary Cards */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-xl bg-white p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-500">
                                    Total Vendors
                                </p>
                                <p className="mt-2 text-2xl font-bold text-gray-900">
                                    383
                                </p>
                                <div className="mt-2 flex items-center text-sm">
                                    <TrendingUp className="mr-1 h-4 w-4 text-green-500" />
                                    <span className="text-green-500">
                                        +2.5%
                                    </span>
                                    <span className="text-gray-500 ml-1">
                                        from last month
                                    </span>
                                </div>
                            </div>
                            <div className="rounded-full bg-blue-100 p-3">
                                <Users className="h-6 w-6 text-blue-600" />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-xl bg-white p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-500">
                                    Vacant Stalls
                                </p>
                                <p className="mt-2 text-2xl font-bold text-gray-900">
                                    234
                                </p>
                                <div className="mt-2 flex items-center text-sm">
                                    <TrendingDown className="mr-1 h-4 w-4 text-red-500" />
                                    <span className="text-red-500">-1.3%</span>
                                    <span className="text-gray-500 ml-1">
                                        from last month
                                    </span>
                                </div>
                            </div>
                            <div className="rounded-full bg-orange-100 p-3">
                                <Store className="h-6 w-6 text-orange-600" />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-xl bg-white p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-500">
                                    Occupied Stalls
                                </p>
                                <p className="mt-2 text-2xl font-bold text-gray-900">
                                    136
                                </p>
                                <div className="mt-2 flex items-center text-sm">
                                    <TrendingUp className="mr-1 h-4 w-4 text-green-500" />
                                    <span className="text-green-500">
                                        +5.7%
                                    </span>
                                    <span className="text-gray-500 ml-1">
                                        from last month
                                    </span>
                                </div>
                            </div>
                            <div className="rounded-full bg-green-100 p-3">
                                <Store className="h-6 w-6 text-green-600" />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-xl bg-white p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-500">
                                    Monthly Revenue
                                </p>
                                <p className="mt-2 text-2xl font-bold text-gray-900">
                                    ₱234K
                                </p>
                                <div className="mt-2 flex items-center text-sm">
                                    <TrendingUp className="mr-1 h-4 w-4 text-green-500" />
                                    <span className="text-green-500">
                                        +12.3%
                                    </span>
                                    <span className="text-gray-500 ml-1">
                                        from last month
                                    </span>
                                </div>
                            </div>
                            <div className="rounded-full bg-purple-100 p-3">
                                <DollarSign className="h-6 w-6 text-purple-600" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Charts Row */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    {/* Vendor Risk Distribution */}
                    <div className="rounded-xl bg-white p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                        <h2 className="mb-4 text-lg font-semibold text-gray-900">
                            Vendor Risk Distribution
                        </h2>
                        <div className="flex items-center justify-center">
                            <div className="relative">
                                <div className="h-48 w-48 rounded-full border-8 border-red-500 border-r-orange-500 border-b-yellow-500"></div>
                                <div className="absolute inset-4 flex items-center justify-center">
                                    <div className="text-center">
                                        <p className="text-2xl font-bold text-gray-900">
                                            383
                                        </p>
                                        <p className="text-sm text-gray-500">
                                            Total Vendors
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="mt-6 flex justify-center space-x-6">
                            <div className="flex items-center">
                                <div className="h-3 w-3 rounded-full bg-red-500 mr-2"></div>
                                <span className="text-sm text-gray-600">
                                    High Risk
                                </span>
                            </div>
                            <div className="flex items-center">
                                <div className="h-3 w-3 rounded-full bg-orange-500 mr-2"></div>
                                <span className="text-sm text-gray-600">
                                    Medium Risk
                                </span>
                            </div>
                            <div className="flex items-center">
                                <div className="h-3 w-3 rounded-full bg-yellow-500 mr-2"></div>
                                <span className="text-sm text-gray-600">
                                    Low Risk
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Recent Activities */}
                    <div className="rounded-xl bg-white p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                        <h2 className="mb-4 text-lg font-semibold text-gray-900">
                            Recent Activities
                        </h2>
                        <div className="space-y-4">
                            <div className="flex items-start space-x-3">
                                <div className="flex-shrink-0">
                                    <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                                        <Users className="h-4 w-4 text-blue-600" />
                                    </div>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-gray-900">
                                        New vendor registration
                                    </p>
                                    <p className="text-sm text-gray-500">
                                        John Smith registered for stall B-15
                                    </p>
                                    <p className="text-xs text-gray-400 mt-1">
                                        2 minutes ago
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start space-x-3">
                                <div className="flex-shrink-0">
                                    <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center">
                                        <DollarSign className="h-4 w-4 text-green-600" />
                                    </div>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-gray-900">
                                        Payment received
                                    </p>
                                    <p className="text-sm text-gray-500">
                                        Monthly payment from Vendor #V023
                                    </p>
                                    <p className="text-xs text-gray-400 mt-1">
                                        15 minutes ago
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start space-x-3">
                                <div className="flex-shrink-0">
                                    <div className="h-8 w-8 rounded-full bg-yellow-100 flex items-center justify-center">
                                        <AlertCircle className="h-4 w-4 text-yellow-600" />
                                    </div>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-gray-900">
                                        Compliance check required
                                    </p>
                                    <p className="text-sm text-gray-500">
                                        Vendor #V045 needs document renewal
                                    </p>
                                    <p className="text-xs text-gray-400 mt-1">
                                        1 hour ago
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start space-x-3">
                                <div className="flex-shrink-0">
                                    <div className="h-8 w-8 rounded-full bg-red-100 flex items-center justify-center">
                                        <Store className="h-4 w-4 text-red-600" />
                                    </div>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-gray-900">
                                        Stall maintenance
                                    </p>
                                    <p className="text-sm text-gray-500">
                                        Stall A-08 under maintenance
                                    </p>
                                    <p className="text-xs text-gray-400 mt-1">
                                        3 hours ago
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start space-x-3">
                                <div className="flex-shrink-0">
                                    <div className="h-8 w-8 rounded-full bg-purple-100 flex items-center justify-center">
                                        <TrendingUp className="h-4 w-4 text-purple-600" />
                                    </div>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-gray-900">
                                        Revenue milestone
                                    </p>
                                    <p className="text-sm text-gray-500">
                                        Monthly target achieved
                                    </p>
                                    <p className="text-xs text-gray-400 mt-1">
                                        5 hours ago
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
