import { Head, Link } from '@inertiajs/react';
import {
    AlertCircle,
    Calendar,
    DollarSign,
    FileText,
    MapPin,
    Plus,
    Receipt,
    Store,
    Upload,
    User,
} from 'lucide-react';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem, PageProps } from '@/types';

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

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/vendor/dashboard',
    },
];

export default function VendorDashboard({ auth }: VendorDashboardProps) {
    const vendor = auth.user.vendor;
    const activeRental = vendor?.active_rental;
    const isApproved = vendor?.approval_status === 'approved';
    const isActive = vendor?.account_status === 'active';

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Vendor Dashboard" />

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
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Card 1 - Vendor Info */}
                    <div className="bg-gradient-to-br from-blue-400 to-blue-500 p-4 rounded-lg text-white flex justify-between">
                        <div>
                            <p className="text-xs">Vendor Name</p>
                            <p className="text-lg font-bold">
                                {vendor?.first_name} {vendor?.last_name}
                            </p>
                            <p className="text-xs">
                                {vendor?.account_status || 'Unknown'}
                            </p>
                        </div>
                        <User className="w-8 h-8" />
                    </div>

                    {/* Card 2 - Stall Status */}
                    <div className="bg-gradient-to-br from-emerald-400 to-emerald-500 p-4 rounded-lg text-white flex justify-between">
                        <div>
                            <p className="text-xs">Stall Number</p>
                            <p className="text-xl font-bold">
                                {activeRental?.stall_number || 'None'}
                            </p>
                            <p className="text-xs">
                                {activeRental ? 'Active' : 'No Stall'}
                            </p>
                        </div>
                        <Store className="w-8 h-8" />
                    </div>

                    {/* Card 3 - Monthly Rent */}
                    <div className="bg-gradient-to-br from-purple-400 to-purple-500 p-4 rounded-lg text-white flex justify-between">
                        <div>
                            <p className="text-xs">Monthly Rent</p>
                            <p className="text-xl font-bold">
                                ₱{activeRental?.monthly_rent || '0'}
                            </p>
                            <p className="text-xs">Rental Rate</p>
                        </div>
                        <DollarSign className="w-8 h-8" />
                    </div>

                    {/* Card 4 - Rental Status */}
                    <div className="bg-gradient-to-br from-amber-400 to-amber-500 p-4 rounded-lg text-white flex justify-between">
                        <div>
                            <p className="text-xs">Rental Status</p>
                            <p className="text-lg font-bold">
                                {activeRental
                                    ? new Date(
                                          activeRental.end_date,
                                      ).toLocaleDateString('en-US', {
                                          month: 'short',
                                          day: 'numeric',
                                      })
                                    : 'N/A'}
                            </p>
                            <p className="text-xs">
                                {activeRental ? 'End Date' : 'No Active Rental'}
                            </p>
                        </div>
                        <Calendar className="w-8 h-8" />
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
                                    {vendor?.account_status || 'Unknown'}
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

                {/* NO RENTAL STATE */}
                {!activeRental && isApproved && (
                    <div className="bg-white p-8 rounded-lg shadow-sm text-center">
                        <Store className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                            No Active Stall Rental
                        </h3>
                        <p className="text-gray-500 mb-6">
                            Apply for a stall rental to start your business
                        </p>
                        <Link
                            href="/vendor/rental-application"
                            className="inline-flex items-center px-6 py-3 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors"
                        >
                            <Plus className="w-5 h-5 mr-2" />
                            Apply for Stall
                        </Link>
                    </div>
                )}
            </div>
        </AppSidebarLayout>
    );
}
