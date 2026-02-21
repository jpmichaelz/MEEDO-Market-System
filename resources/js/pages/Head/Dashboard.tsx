import { Head } from '@inertiajs/react';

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
            <div className="flex h-full flex-1 flex-col gap-6 overflow-x-auto rounded-xl p-6">
                <div className="mx-auto max-w-7xl w-full">
                    <h1 className="mb-8 text-xl font-bold text-gray-900">
                        HEAD DASHBOARD
                    </h1>

                    {/* Stats Cards */}
                    <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-3">
                        <div className="rounded-lg bg-white p-6 shadow">
                            <h3 className="text-sm font-medium text-gray-500">
                                Total Stalls
                            </h3>
                            <p className="mt-2 text-2xl font-bold text-gray-900">
                                0
                            </p>
                        </div>
                        <div className="rounded-lg bg-white p-6 shadow">
                            <h3 className="text-sm font-medium text-gray-500">
                                Total Vendors
                            </h3>
                            <p className="mt-2 text-2xl font-bold text-gray-900">
                                0
                            </p>
                        </div>
                        <div className="rounded-lg bg-white p-6 shadow">
                            <h3 className="text-sm font-medium text-gray-500">
                                Total Revenue
                            </h3>
                            <p className="mt-2 text-2xl font-bold text-gray-900">
                                0
                            </p>
                        </div>
                    </div>

                    {/* Revenue Overview Chart */}
                    <div className="mb-8 rounded-lg bg-white p-6 shadow">
                        <div className="mb-4 flex justify-between items-center">
                            <h2 className="text-xl font-semibold text-gray-900">
                                Revenue Overview
                            </h2>
                            <select className="px-3 py-1 border border-gray-300 rounded text-sm">
                                <option>Last 7 days</option>
                            </select>
                        </div>
                        <div className="h-64 flex items-end justify-between gap-2">
                            {[
                                'Mon',
                                'Tue',
                                'Wed',
                                'Thu',
                                'Fri',
                                'Sat',
                                'Sun',
                            ].map((day) => (
                                <div
                                    key={day}
                                    className="flex-1 flex flex-col items-center"
                                >
                                    <div
                                        className="w-full bg-blue-500 rounded-t"
                                        style={{
                                            height: `${(day.charCodeAt(0) % 40) + 30}%`,
                                        }}
                                    ></div>
                                    <span className="text-xs text-gray-600 mt-2">
                                        {day}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Second Revenue Overview */}
                    <div className="mb-8 rounded-lg bg-white p-6 shadow">
                        <h2 className="mb-4 text-xl font-semibold text-gray-900">
                            Revenue Overview
                        </h2>
                        <div className="h-64 flex items-end justify-between gap-2">
                            {[
                                'Mon',
                                'Tue',
                                'Wed',
                                'Thu',
                                'Fri',
                                'Sat',
                                'Sun',
                            ].map((day) => (
                                <div
                                    key={day}
                                    className="flex-1 flex flex-col items-center"
                                >
                                    <div
                                        className="w-full bg-green-500 rounded-t"
                                        style={{
                                            height: `${(day.charCodeAt(0) % 40) + 30}%`,
                                        }}
                                    ></div>
                                    <span className="text-xs text-gray-600 mt-2">
                                        {day}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Applications Overview */}
                    <div className="rounded-lg bg-white p-6 shadow">
                        <h2 className="mb-4 text-xl font-semibold text-gray-900">
                            Applications Overview
                        </h2>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                            <div className="text-center p-4 bg-yellow-50 rounded-lg">
                                <p className="text-2xl font-bold text-yellow-600">
                                    0
                                </p>
                                <p className="text-sm text-gray-600">Pending</p>
                            </div>
                            <div className="text-center p-4 bg-green-50 rounded-lg">
                                <p className="text-2xl font-bold text-green-600">
                                    0
                                </p>
                                <p className="text-sm text-gray-600">
                                    Approved
                                </p>
                            </div>
                            <div className="text-center p-4 bg-red-50 rounded-lg">
                                <p className="text-2xl font-bold text-red-600">
                                    0
                                </p>
                                <p className="text-sm text-gray-600">
                                    Rejected
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
