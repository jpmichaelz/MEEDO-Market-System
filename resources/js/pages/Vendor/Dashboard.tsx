import { Head } from '@inertiajs/react';
import {
    AlertCircle,
    Calendar,
    DollarSign,
    Package,
    Plus,
    ShoppingCart,
    Store,
    TrendingUp,
    Users,
} from 'lucide-react';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/vendor/dashboard',
    },
];

export default function VendorDashboard() {
    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Vendor Dashboard" />

            <div className="min-h-screen bg-gray-50">
                {/* Header */}
                <div className="bg-white shadow-sm border-b border-gray-200">
                    <div className="px-6 py-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">
                                    Vendor Dashboard
                                </h1>
                                <p className="text-sm text-gray-500 mt-1">
                                    Manage your stall and business operations
                                </p>
                            </div>
                            <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm">
                                <Plus size={16} /> New Product
                            </button>
                        </div>
                    </div>
                </div>

                <div className="p-6">
                    {/* Stats Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                            <div className="flex items-center justify-between mb-4">
                                <div className="p-2 bg-blue-50 rounded-lg">
                                    <Package className="h-6 w-6 text-blue-600" />
                                </div>
                                <span className="text-xs text-green-600 font-medium bg-green-50 px-2 py-1 rounded-full">
                                    +12%
                                </span>
                            </div>
                            <h3 className="text-2xl font-bold text-gray-900">
                                48
                            </h3>
                            <p className="text-sm text-gray-500 mt-1">
                                Total Products
                            </p>
                        </div>

                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                            <div className="flex items-center justify-between mb-4">
                                <div className="p-2 bg-green-50 rounded-lg">
                                    <ShoppingCart className="h-6 w-6 text-green-600" />
                                </div>
                                <span className="text-xs text-green-600 font-medium bg-green-50 px-2 py-1 rounded-full">
                                    +8%
                                </span>
                            </div>
                            <h3 className="text-2xl font-bold text-gray-900">
                                156
                            </h3>
                            <p className="text-sm text-gray-500 mt-1">
                                Orders Today
                            </p>
                        </div>

                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                            <div className="flex items-center justify-between mb-4">
                                <div className="p-2 bg-purple-50 rounded-lg">
                                    <DollarSign className="h-6 w-6 text-purple-600" />
                                </div>
                                <span className="text-xs text-green-600 font-medium bg-green-50 px-2 py-1 rounded-full">
                                    +23%
                                </span>
                            </div>
                            <h3 className="text-2xl font-bold text-gray-900">
                                ₱12,450
                            </h3>
                            <p className="text-sm text-gray-500 mt-1">
                                Today's Revenue
                            </p>
                        </div>

                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                            <div className="flex items-center justify-between mb-4">
                                <div className="p-2 bg-orange-50 rounded-lg">
                                    <Store className="h-6 w-6 text-orange-600" />
                                </div>
                                <span className="text-xs text-gray-600 font-medium bg-gray-50 px-2 py-1 rounded-full">
                                    Active
                                </span>
                            </div>
                            <h3 className="text-2xl font-bold text-gray-900">
                                Stall A-12
                            </h3>
                            <p className="text-sm text-gray-500 mt-1">
                                Your Stall
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Recent Orders */}
                        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200">
                            <div className="p-6 border-b border-gray-200">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-lg font-semibold text-gray-900">
                                        Recent Orders
                                    </h2>
                                    <button className="text-sm text-indigo-600 hover:text-indigo-700 font-medium">
                                        View All
                                    </button>
                                </div>
                            </div>
                            <div className="p-6">
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                        <div className="flex items-center gap-4">
                                            <div className="p-2 bg-green-100 rounded-lg">
                                                <ShoppingCart className="h-5 w-5 text-green-600" />
                                            </div>
                                            <div>
                                                <p className="font-medium text-gray-900">
                                                    Order #1024
                                                </p>
                                                <p className="text-sm text-gray-500">
                                                    Juan Dela Cruz
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-semibold text-gray-900">
                                                ₱320
                                            </p>
                                            <p className="text-xs text-green-600 font-medium">
                                                Completed
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                        <div className="flex items-center gap-4">
                                            <div className="p-2 bg-yellow-100 rounded-lg">
                                                <ShoppingCart className="h-5 w-5 text-yellow-600" />
                                            </div>
                                            <div>
                                                <p className="font-medium text-gray-900">
                                                    Order #1023
                                                </p>
                                                <p className="text-sm text-gray-500">
                                                    Maria Santos
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-semibold text-gray-900">
                                                ₱180
                                            </p>
                                            <p className="text-xs text-yellow-600 font-medium">
                                                Preparing
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                        <div className="flex items-center gap-4">
                                            <div className="p-2 bg-blue-100 rounded-lg">
                                                <ShoppingCart className="h-5 w-5 text-blue-600" />
                                            </div>
                                            <div>
                                                <p className="font-medium text-gray-900">
                                                    Order #1022
                                                </p>
                                                <p className="text-sm text-gray-500">
                                                    Pedro Reyes
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-semibold text-gray-900">
                                                ₱450
                                            </p>
                                            <p className="text-xs text-blue-600 font-medium">
                                                Pending
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Quick Actions & Notifications */}
                        <div className="space-y-6">
                            {/* Quick Actions */}
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                                    Quick Actions
                                </h2>
                                <div className="space-y-3">
                                    <button className="w-full flex items-center gap-3 p-3 text-left hover:bg-gray-50 rounded-lg transition-colors">
                                        <div className="p-2 bg-indigo-50 rounded-lg">
                                            <Plus className="h-5 w-5 text-indigo-600" />
                                        </div>
                                        <div>
                                            <p className="font-medium text-gray-900">
                                                Add Product
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                List new items
                                            </p>
                                        </div>
                                    </button>

                                    <button className="w-full flex items-center gap-3 p-3 text-left hover:bg-gray-50 rounded-lg transition-colors">
                                        <div className="p-2 bg-green-50 rounded-lg">
                                            <TrendingUp className="h-5 w-5 text-green-600" />
                                        </div>
                                        <div>
                                            <p className="font-medium text-gray-900">
                                                View Analytics
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                Sales insights
                                            </p>
                                        </div>
                                    </button>

                                    <button className="w-full flex items-center gap-3 p-3 text-left hover:bg-gray-50 rounded-lg transition-colors">
                                        <div className="p-2 bg-purple-50 rounded-lg">
                                            <Calendar className="h-5 w-5 text-purple-600" />
                                        </div>
                                        <div>
                                            <p className="font-medium text-gray-900">
                                                Schedule
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                Manage stall hours
                                            </p>
                                        </div>
                                    </button>
                                </div>
                            </div>

                            {/* Notifications */}
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                                    Notifications
                                </h2>
                                <div className="space-y-3">
                                    <div className="flex items-start gap-3">
                                        <div className="p-1 bg-yellow-100 rounded-full mt-0.5">
                                            <AlertCircle className="h-4 w-4 text-yellow-600" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-gray-900">
                                                Stall rental due
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                Payment due in 3 days
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-3">
                                        <div className="p-1 bg-green-100 rounded-full mt-0.5">
                                            <Users className="h-4 w-4 text-green-600" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-gray-900">
                                                New customer review
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                5 stars on recent order
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
