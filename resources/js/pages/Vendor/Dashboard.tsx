import { Head } from '@inertiajs/react';
import { Plus } from 'lucide-react';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/head/dashboard',
    },
];

export default function VendorDashboard() {
    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Head Dashboard" />
            {/* Main content */}
            <main className="flex-1 p-6 overflow-y-auto">
                {/* Header */}
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-semibold text-gray-800">
                        Vendor Dashboard
                    </h1>
                    <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors">
                        <Plus size={16} /> Add Product
                    </button>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                    <div className="bg-white p-4 rounded shadow flex flex-col">
                        <span className="text-sm text-gray-500">
                            Total Orders
                        </span>
                        <span className="text-xl font-bold text-gray-800">
                            120
                        </span>
                    </div>
                    <div className="bg-white p-4 rounded shadow flex flex-col">
                        <span className="text-sm text-gray-500">
                            Pending Orders
                        </span>
                        <span className="text-xl font-bold text-yellow-500">
                            15
                        </span>
                    </div>
                    <div className="bg-white p-4 rounded shadow flex flex-col">
                        <span className="text-sm text-gray-500">Revenue</span>
                        <span className="text-xl font-bold text-green-600">
                            $3,200
                        </span>
                    </div>
                    <div className="bg-white p-4 rounded shadow flex flex-col">
                        <span className="text-sm text-gray-500">
                            Products in Stock
                        </span>
                        <span className="text-xl font-bold text-gray-800">
                            45
                        </span>
                    </div>
                </div>

                {/* Recent Orders Table */}
                <div className="bg-white rounded shadow overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-100">
                            <tr>
                                <th className="px-4 py-2">Order ID</th>
                                <th className="px-4 py-2">Customer</th>
                                <th className="px-4 py-2">Status</th>
                                <th className="px-4 py-2">Total</th>
                                <th className="px-4 py-2">Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr className="border-b hover:bg-gray-50">
                                <td className="px-4 py-2">#1023</td>
                                <td className="px-4 py-2">Juan Dela Cruz</td>
                                <td className="px-4 py-2 text-yellow-500">
                                    Pending
                                </td>
                                <td className="px-4 py-2">$120</td>
                                <td className="px-4 py-2">Feb 21, 2026</td>
                            </tr>
                            <tr className="border-b hover:bg-gray-50">
                                <td className="px-4 py-2">#1022</td>
                                <td className="px-4 py-2">Maria Santos</td>
                                <td className="px-4 py-2 text-green-600">
                                    Completed
                                </td>
                                <td className="px-4 py-2">$250</td>
                                <td className="px-4 py-2">Feb 20, 2026</td>
                            </tr>
                            <tr className="border-b hover:bg-gray-50">
                                <td className="px-4 py-2">#1021</td>
                                <td className="px-4 py-2">Pedro Reyes</td>
                                <td className="px-4 py-2 text-yellow-500">
                                    Pending
                                </td>
                                <td className="px-4 py-2">$180</td>
                                <td className="px-4 py-2">Feb 19, 2026</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </main>
        </AppSidebarLayout>
    );
}
