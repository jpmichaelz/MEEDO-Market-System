import { Head, Link } from '@inertiajs/react';
import {
    AlertCircle,
    Building,
    Calendar,
    DollarSign,
    FileText,
    MapPin,
    Plus,
    Receipt,
    RefreshCw,
    SquareArrowOutUpRight,
    Store,
    Upload,
    User,
} from 'lucide-react';

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem, PageProps } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/vendor/dashboard' },
];

interface VendorDashboardProps extends PageProps {
    auth: {
        user: {
            user_id: number;
            username: string;
            role: string;
            email: string;
            vendor?: {
                vendor_id: number;
                first_name: string;
                last_name: string;
                email: string;
                contact_number: string;
                account_status: string;
                approval_status: string;
                active_rental?: {
                    rental_id: number;
                    stall_number: string;
                    rental_status: string;
                    monthly_rent: number;
                    payment_status: string;
                    end_date: string;
                };
            };
        };
    };
}

const recentActivities = [
    {
        id: 1,
        type: 'Payment',
        title: 'Payment received',
        description: 'Monthly rental payment',
        time: '2 hours ago',
        icon: DollarSign,
        color: 'text-emerald-600',
    },
    {
        id: 2,
        type: 'Document',
        title: 'Document uploaded',
        description: 'Business permit renewed',
        time: '3 hours ago',
        icon: FileText,
        color: 'text-blue-600',
    },
    {
        id: 3,
        type: 'Stall',
        title: 'Stall inspection completed',
        description: 'Routine inspection passed',
        time: '5 hours ago',
        icon: Building,
        color: 'text-purple-600',
    },
    {
        id: 4,
        type: 'Account',
        title: 'Profile updated',
        description: 'Contact information updated',
        time: '6 hours ago',
        icon: User,
        color: 'text-blue-600',
    },
    {
        id: 5,
        type: 'Payment',
        title: 'Payment due soon',
        description: 'Next rental payment in 3 days',
        time: '1 day ago',
        icon: AlertCircle,
        color: 'text-amber-600',
    },
];

export default function VendorDashboard({ auth }: VendorDashboardProps) {
    const vendor = auth.user.vendor;
    const activeRental = vendor?.active_rental;
    const isApproved = vendor?.approval_status === 'approved';
    const isActive = vendor?.account_status === 'active';

    // Update stall utilization data for vendor's stall
    const stallStatusData = activeRental
        ? [
              { name: 'Occupied', value: 1 },
              { name: 'Vacant', value: 0 },
          ]
        : [
              { name: 'Occupied', value: 0 },
              { name: 'Vacant', value: 1 },
          ];

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />

            <div className="p-4 md:p-6 bg-slate-100 dark:bg-gray-900 space-y-6 transition-colors duration-300">
                {/* Status Alert */}
                {!isApproved && (
                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                        <div className="flex items-center gap-3">
                            <AlertCircle className="h-5 w-5 text-orange-600" />
                            <div>
                                <h3 className="font-medium text-orange-800">
                                    Account Pending Approval
                                </h3>
                                <p className="text-sm text-orange-700 mt-1">
                                    Your account is currently{' '}
                                    {vendor?.approval_status || 'pending'}.
                                    Please submit your Letter of Intent to
                                    proceed.
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {isApproved && !activeRental && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <div className="flex items-center gap-3">
                            <Store className="h-5 w-5 text-blue-600" />
                            <div>
                                <h3 className="font-medium text-blue-800">
                                    Ready to Apply for Stall
                                </h3>
                                <p className="text-sm text-blue-700 mt-1">
                                    Your account is approved! Apply for a stall
                                    rental to start your business.
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* METRICS - 4 COLUMNS */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {/* Card 1: Vendor Info */}
                    <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-all duration-200 hover:border-blue-300 hover:from-blue-100 hover:to-blue-200">
                        <div className="flex items-start space-x-3">
                            <div className="p-2 bg-blue-500 rounded-lg shadow-sm">
                                <User className="w-4 h-4 text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-xs font-medium text-blue-700 uppercase tracking-wide">
                                    Vendor Name
                                </p>
                                <p className="text-xl font-bold text-blue-900 mt-0.5">
                                    {vendor?.first_name} {vendor?.last_name}
                                </p>
                                <p className="text-xs text-blue-600 mt-0.5">
                                    {vendor?.account_status || 'Active'}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Card 2: Stall Status */}
                    <div className="bg-gradient-to-br from-sky-50 to-sky-100 border border-sky-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-all duration-200 hover:border-sky-300 hover:from-sky-100 hover:to-sky-200">
                        {activeRental && (
                            <Link
                                href="/vendor/stall-details"
                                className="float-right p-1.5 rounded-md bg-white/80 text-sky-600 hover:bg-white transition-colors backdrop-blur-sm"
                            >
                                <SquareArrowOutUpRight className="w-3.5 h-3.5" />
                            </Link>
                        )}
                        <div className="flex items-start space-x-3">
                            <div className="p-2 bg-sky-500 rounded-lg shadow-sm">
                                <Store className="w-4 h-4 text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-xs font-medium text-sky-700 uppercase tracking-wide">
                                    Stall Number
                                </p>
                                <p className="text-xl font-bold text-sky-900 mt-0.5">
                                    {activeRental?.stall_number || 'None'}
                                </p>
                                <p className="text-xs text-sky-600 mt-0.5">
                                    {activeRental ? 'Active' : 'No Stall'}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Card 3: Monthly Rent */}
                    <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 border border-indigo-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-all duration-200 hover:border-indigo-300 hover:from-indigo-100 hover:to-indigo-200">
                        {activeRental && (
                            <Link
                                href="/vendor/payment-history"
                                className="float-right p-1.5 rounded-md bg-white/80 text-indigo-600 hover:bg-white transition-colors backdrop-blur-sm"
                            >
                                <SquareArrowOutUpRight className="w-3.5 h-3.5" />
                            </Link>
                        )}
                        <div className="flex items-start space-x-3">
                            <div className="p-2 bg-indigo-500 rounded-lg shadow-sm">
                                <DollarSign className="w-4 h-4 text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-xs font-medium text-indigo-700 uppercase tracking-wide">
                                    Monthly Rent
                                </p>
                                <p className="text-xl font-bold text-indigo-900 mt-0.5">
                                    ₱{activeRental?.monthly_rent || '0'}
                                </p>
                                <p className="text-xs text-indigo-600 mt-0.5">
                                    Rental Rate
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Card 4: Rental Status */}
                    <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 border border-emerald-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-all duration-200 hover:border-emerald-300 hover:from-emerald-100 hover:to-emerald-200">
                        {activeRental && (
                            <Link
                                href="/vendor/stall-details"
                                className="float-right p-1.5 rounded-md bg-white/80 text-emerald-600 hover:bg-white transition-colors backdrop-blur-sm"
                            >
                                <SquareArrowOutUpRight className="w-3.5 h-3.5" />
                            </Link>
                        )}
                        <div className="flex items-start space-x-3">
                            <div className="p-2 bg-emerald-500 rounded-lg shadow-sm">
                                <Calendar className="w-4 h-4 text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-xs font-medium text-emerald-700 uppercase tracking-wide">
                                    Rental Status
                                </p>
                                <p className="text-xl font-bold text-emerald-900 mt-0.5">
                                    {activeRental
                                        ? new Date(
                                              activeRental.end_date,
                                          ).toLocaleDateString('en-US', {
                                              month: 'short',
                                              day: 'numeric',
                                          })
                                        : 'N/A'}
                                </p>
                                <p className="text-xs text-emerald-600 mt-0.5">
                                    {activeRental
                                        ? 'End Date'
                                        : 'No Active Rental'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* CONTENT ROWS */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    {/* Quick Actions - WIDER */}
                    <div className="lg:col-span-2 bg-slate-50/80 dark:bg-gray-800/80 p-4 rounded-lg shadow-sm border border-slate-200/50 dark:border-gray-700/50 backdrop-blur-sm transition-colors duration-300">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="font-semibold text-gray-900">
                                Quick Actions
                            </h2>
                            <div className="flex gap-2">
                                {!isApproved && (
                                    <Link
                                        href="/vendor/LetterOfIntent/letter-of-intent"
                                        className="px-3 py-1.5 bg-orange-600 text-white text-sm rounded-lg hover:bg-orange-700 transition-colors"
                                    >
                                        <FileText className="w-4 h-4 inline mr-1" />
                                        Submit LOI
                                    </Link>
                                )}
                                {isApproved && !activeRental && (
                                    <Link
                                        href="/vendor/rental-application"
                                        className="px-3 py-1.5 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors"
                                    >
                                        <Plus className="w-4 h-4 inline mr-1" />
                                        Apply for Stall
                                    </Link>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {!isApproved && (
                                <div className="flex items-center gap-3 p-3 bg-orange-50/80 dark:bg-orange-900/20 rounded-lg border border-orange-200/50 dark:border-orange-800/50 backdrop-blur-sm transition-colors duration-300">
                                    <div className="p-2 bg-orange-100/80 dark:bg-orange-900/40 rounded-lg border border-orange-200/30 dark:border-orange-800/30 transition-colors duration-300">
                                        <Upload className="h-5 w-5 text-orange-600" />
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-900 text-sm">
                                            Submit Letter of Intent
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            Complete your application
                                        </p>
                                    </div>
                                </div>
                            )}

                            {isApproved && !activeRental && (
                                <div className="flex items-center gap-3 p-3 bg-indigo-50/80 dark:bg-indigo-900/20 rounded-lg border border-indigo-200/50 dark:border-indigo-800/50 backdrop-blur-sm transition-colors duration-300">
                                    <div className="p-2 bg-indigo-100/80 dark:bg-indigo-900/40 rounded-lg border border-indigo-200/30 dark:border-indigo-800/30 transition-colors duration-300">
                                        <Store className="h-5 w-5 text-indigo-600" />
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-900 text-sm">
                                            Apply for Stall
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            Request a stall rental
                                        </p>
                                    </div>
                                </div>
                            )}

                            {activeRental && (
                                <>
                                    <Link
                                        href="/vendor/stall-details"
                                        className="flex items-center gap-3 p-3 bg-blue-50/80 dark:bg-blue-900/20 rounded-lg border border-blue-200/50 dark:border-blue-800/50 hover:bg-blue-100/50 dark:hover:bg-blue-900/30 transition-colors duration-200 backdrop-blur-sm"
                                    >
                                        <div className="p-2 bg-blue-100/80 dark:bg-blue-900/40 rounded-lg border border-blue-200/30 dark:border-blue-800/30 transition-colors duration-300">
                                            <MapPin className="h-5 w-5 text-blue-600" />
                                        </div>
                                        <div>
                                            <p className="font-medium text-gray-900 text-sm">
                                                View Stall Details
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                Stall{' '}
                                                {activeRental.stall_number}
                                            </p>
                                        </div>
                                    </Link>

                                    <Link
                                        href="/vendor/payment-history"
                                        className="flex items-center gap-3 p-3 bg-green-50/80 dark:bg-green-900/20 rounded-lg border border-green-200/50 dark:border-green-800/50 hover:bg-green-100/50 dark:hover:bg-green-900/30 transition-colors duration-200 backdrop-blur-sm"
                                    >
                                        <div className="p-2 bg-green-100/80 dark:bg-green-900/40 rounded-lg border border-green-200/30 dark:border-green-800/30 transition-colors duration-300">
                                            <Receipt className="h-5 w-5 text-green-600" />
                                        </div>
                                        <div>
                                            <p className="font-medium text-gray-900 text-sm">
                                                Payment History
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                View rental payments
                                            </p>
                                        </div>
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Account Status */}
                    <div className="bg-slate-50/80 dark:bg-gray-800/80 p-4 rounded-lg shadow-sm border border-slate-200/50 dark:border-gray-700/50 backdrop-blur-sm transition-colors duration-300">
                        <h2 className="font-semibold mb-3 text-gray-900">
                            Account Status
                        </h2>

                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600">
                                    Account Status
                                </span>
                                <span
                                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                                        isActive
                                            ? 'bg-green-100 text-green-800'
                                            : 'bg-gray-100 text-gray-800'
                                    }`}
                                >
                                    {vendor?.account_status || 'Active'}
                                </span>
                            </div>

                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600">
                                    Approval Status
                                </span>
                                <span
                                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                                        isApproved
                                            ? 'bg-green-100 text-green-800'
                                            : vendor?.approval_status ===
                                                'rejected'
                                              ? 'bg-red-100 text-red-800'
                                              : 'bg-orange-100 text-orange-800'
                                    }`}
                                >
                                    {vendor?.approval_status || 'Pending'}
                                </span>
                            </div>

                            <div className="pt-3 border-t border-gray-100">
                                <div className="text-sm">
                                    <p className="text-gray-600">Contact</p>
                                    <p className="font-medium text-gray-900">
                                        {vendor?.contact_number ||
                                            'Not provided'}
                                    </p>
                                </div>
                                <div className="text-sm mt-2">
                                    <p className="text-gray-600">Email</p>
                                    <p className="font-medium text-gray-900 text-xs truncate">
                                        {vendor?.email || auth.user.email}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* RENTAL DETAILS - FULL WIDTH */}
                {activeRental && (
                    <div className="bg-slate-50/80 dark:bg-gray-800/80 p-4 rounded-lg shadow-sm border border-slate-200/50 dark:border-gray-700/50 backdrop-blur-sm transition-colors duration-300">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="font-semibold text-gray-900">
                                Rental Details
                            </h2>
                            <div className="flex gap-2">
                                <Link
                                    href="/vendor/stall-details"
                                    className="px-3 py-1.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
                                >
                                    View Details
                                </Link>
                                <Link
                                    href="/vendor/payment-history"
                                    className="px-3 py-1.5 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors"
                                >
                                    Payment History
                                </Link>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div className="text-center p-3 bg-gray-50 rounded-lg">
                                <Store className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                                <p className="text-sm font-medium text-gray-900">
                                    {activeRental.stall_number}
                                </p>
                                <p className="text-xs text-gray-500">
                                    Stall Number
                                </p>
                            </div>

                            <div className="text-center p-3 bg-gray-50 rounded-lg">
                                <DollarSign className="h-8 w-8 text-green-600 mx-auto mb-2" />
                                <p className="text-sm font-medium text-gray-900">
                                    ₱{activeRental.monthly_rent}
                                </p>
                                <p className="text-xs text-gray-500">
                                    Monthly Rent
                                </p>
                            </div>

                            <div className="text-center p-3 bg-gray-50 rounded-lg">
                                <Calendar className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                                <p className="text-sm font-medium text-gray-900">
                                    {new Date(
                                        activeRental.end_date,
                                    ).toLocaleDateString()}
                                </p>
                                <p className="text-xs text-gray-500">
                                    End Date
                                </p>
                            </div>

                            <div className="text-center p-3 bg-gray-50 rounded-lg">
                                <Receipt className="h-8 w-8 text-amber-600 mx-auto mb-2" />
                                <span
                                    className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                        activeRental.payment_status === 'paid'
                                            ? 'bg-green-100 text-green-800'
                                            : activeRental.payment_status ===
                                                'partial'
                                              ? 'bg-orange-100 text-orange-800'
                                              : 'bg-red-100 text-red-800'
                                    }`}
                                >
                                    {activeRental.payment_status || 'Unpaid'}
                                </span>
                                <p className="text-xs text-gray-500 mt-1">
                                    Payment Status
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* STALL STATUS CHART - FULL WIDTH */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* Stall Status Chart */}
                    <div className="bg-slate-50/80 dark:bg-gray-800/80 p-4 rounded-lg shadow-sm border border-slate-200/50 dark:border-gray-700/50 backdrop-blur-sm transition-colors duration-300">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="font-semibold text-gray-900">
                                Stall Status
                            </h2>
                            <button
                                onClick={() => window.location.reload()}
                                className="p-1.5 rounded-md bg-white/80 text-gray-600 hover:bg-white hover:text-gray-900 transition-colors backdrop-blur-sm"
                                title="Refresh data"
                            >
                                <RefreshCw className="w-3.5 h-3.5" />
                            </button>
                        </div>
                        <ResponsiveContainer width="100%" height={200}>
                            <PieChart>
                                <Pie
                                    data={stallStatusData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {stallStatusData.map((entry, index) => (
                                        <Cell
                                            key={`cell-${index}`}
                                            fill={
                                                entry.name === 'Occupied'
                                                    ? '#3b82f6'
                                                    : '#e5e7eb'
                                            }
                                        />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="flex justify-center gap-6 mt-4">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 bg-blue-500 rounded"></div>
                                <span className="text-sm text-gray-700">
                                    Occupied
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 bg-gray-200 rounded"></div>
                                <span className="text-sm text-gray-700">
                                    Vacant
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Recent Activity */}
                    <div className="bg-slate-50/80 dark:bg-gray-800/80 p-4 rounded-lg shadow-sm border border-slate-200/50 dark:border-gray-700/50 backdrop-blur-sm transition-colors duration-300">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="font-semibold text-gray-900">
                                Recent Activity
                            </h2>
                            <button
                                onClick={() => window.location.reload()}
                                className="p-1.5 rounded-md bg-white/80 text-gray-600 hover:bg-white hover:text-gray-900 transition-colors backdrop-blur-sm"
                                title="Refresh data"
                            >
                                <RefreshCw className="w-3.5 h-3.5" />
                            </button>
                        </div>
                        <div className="space-y-3">
                            {recentActivities.map((activity) => (
                                <div
                                    key={activity.id}
                                    className="flex items-start gap-3 p-3 bg-white/50 dark:bg-gray-900/50 rounded-lg border border-gray-100 dark:border-gray-700/50 transition-colors duration-200"
                                >
                                    <div
                                        className={`p-2 rounded-lg border border-gray-200/30 dark:border-gray-700/30 transition-colors duration-300 ${activity.color}`}
                                    >
                                        <activity.icon className="h-4 w-4" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-medium text-gray-900 text-sm">
                                            {activity.title}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            {activity.description}
                                        </p>
                                        <p className="text-xs text-gray-400 mt-1">
                                            {activity.time}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
