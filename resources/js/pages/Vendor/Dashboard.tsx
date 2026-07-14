import { Head, Link } from '@inertiajs/react';
import {
    AlertCircle,
    AlertTriangle,
    Calendar,
    DollarSign,
    FileText,
    Plus,
    Receipt,
    SquareArrowOutUpRight,
    Store,
    Upload,
} from 'lucide-react';

import { route } from 'ziggy-js';

import CompactRecentActivities from '@/components/CompactRecentActivities';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/vendor/dashboard' },
];

interface VendorDashboardProps {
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
                letter_of_intent: string | null;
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
    billing_summary: {
        current_balance: number;
        overdue_bills_count: number;
        total_paid: number;
    };
}

export default function VendorDashboard({
    auth,
    billing_summary,
}: VendorDashboardProps) {
    const vendor = auth.user.vendor;
    const first_name = vendor?.first_name || 'there';
    const activeRental = vendor?.active_rental;
    const isApproved = vendor?.approval_status === 'approved';
    const hasLetterOfIntent = vendor?.letter_of_intent !== null;

    // Calculate metrics
    const pendingApplications = isApproved && !activeRental ? 1 : 0; // Rental application pending
    const rentalApplications = pendingApplications; // Will be dynamic when we have the relationship
    const activeStalls = activeRental ? 1 : 0;

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />

            <div className="p-3 sm:p-4 md:p-6 bg-slate-100 dark:bg-gray-900 transition-colors duration-300">
                <div className="max-w-7xl mx-auto">
                    {/* SINGLE CONTAINER - All Dashboard Content */}
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-slate-200/50 dark:border-gray-700/50 p-4 sm:p-6 space-y-4 sm:space-y-6 transition-colors duration-300">
                        {/* Status Alert */}
                        {!isApproved && (
                            <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 sm:p-4">
                                <div className="flex items-start sm:items-center gap-3">
                                    <AlertCircle className="h-5 w-5 text-orange-600 shrink-0 mt-0.5 sm:mt-0" />
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-medium text-orange-800 text-sm sm:text-base">
                                            Account Pending Approval
                                        </h3>
                                        <p className="text-xs sm:text-sm text-orange-700 mt-1">
                                            Your account is currently{' '}
                                            {vendor?.approval_status ||
                                                'pending'}
                                            . Please submit your Letter of
                                            Intent to proceed.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {isApproved && !activeRental && (
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 sm:p-4">
                                <div className="flex items-start sm:items-center gap-3">
                                    <Store className="h-5 w-5 text-blue-600 shrink-0 mt-0.5 sm:mt-0" />
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-medium text-blue-800 text-sm sm:text-base">
                                            Ready to Apply for Stall
                                        </h3>
                                        <p className="text-xs sm:text-sm text-blue-700 mt-1">
                                            Your account is approved! Apply for
                                            a stall rental to start your
                                            business.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div>
                            <div className="flex items-center gap-3">
                                <h1 className="text-3xl md:text-3xl font-bold text-slate-900 dark:text-white [word-spacing:4px]">
                                    Hi {first_name}!
                                </h1>
                                <img
                                    src="/Images/waving-hand.svg"
                                    className="w-10 h-10 md:w-12 md:h-12"
                                />
                            </div>
                            <p className="text-sm text-slate-600 dark:text-gray-400">
                                Here's an overview of your market operations
                                today and what you need to attend to.
                            </p>
                        </div>

                        {/* METRICS - 4 COLUMNS */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                            {/* Card 1: Rental Applications */}
                            <div className="relative bg-blue-100 border border-blue-300/50 rounded-lg p-3 shadow-sm hover:shadow-xl hover:scale-102 transition-all duration-300 ease-out hover:border-blue-400/60 hover:bg-blue-200 overflow-hidden group">
                                {/* Accent Bar */}
                                <div className="absolute top-0 left-0 w-full h-1 bg-blue-600"></div>

                                {/* Background Icon */}
                                <FileText className="absolute top-6 -right-2 w-20 h-20 text-blue-500 opacity-10 transition-all duration-300 group-hover:scale-110 group-hover:opacity-20" />

                                <Link
                                    href={
                                        isApproved
                                            ? '/vendor/rental-application'
                                            : '/vendor/LetterOfIntent/letter-of-intent'
                                    }
                                    className="relative z-10 float-right p-1 rounded-sm bg-white/80 text-blue-700 hover:bg-white hover:scale-110 transition-all duration-300 backdrop-blur-sm group-hover:shadow-md"
                                >
                                    <SquareArrowOutUpRight className="w-4 h-4" />
                                </Link>

                                <div className="relative z-10 flex items-start space-x-2 mt-1">
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs font-medium text-blue-800 uppercase tracking-wide">
                                            Applications
                                        </p>
                                        <p className="text-lg font-bold text-blue-900 mt-0.5">
                                            {rentalApplications}
                                        </p>
                                        <p className="text-xs text-blue-700 mt-0.5">
                                            {isApproved
                                                ? 'Rental apps'
                                                : 'LOI pending'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Card 2: Active Stalls */}
                            <div className="relative bg-purple-100/70 border border-purple-300/50 rounded-lg p-3 shadow-sm hover:shadow-xl hover:scale-102 transition-all duration-300 ease-out hover:border-purple-400/60 hover:bg-purple-200/80 overflow-hidden group">
                                {/* Accent Bar */}
                                <div className="absolute top-0 left-0 w-full h-1 bg-purple-600"></div>

                                {/* Background Icon */}
                                <Store className="absolute top-6 -right-2 w-20 h-20 text-purple-500 opacity-10 transition-all duration-300 group-hover:scale-110 group-hover:opacity-20" />

                                {activeRental && (
                                    <Link
                                        href="/vendor/stall-details"
                                        className="relative z-10 float-right p-1 rounded-sm bg-white/80 text-purple-700 hover:bg-white hover:scale-110 transition-all duration-300 backdrop-blur-sm group-hover:shadow-md"
                                    >
                                        <SquareArrowOutUpRight className="w-4 h-4" />
                                    </Link>
                                )}

                                <div className="relative z-10 flex items-start space-x-2 mt-1">
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs font-medium text-purple-800 uppercase tracking-wide">
                                            Active Stalls
                                        </p>
                                        <p className="text-lg font-bold text-purple-900 mt-0.5">
                                            {activeStalls}
                                        </p>
                                        <p className="text-xs text-purple-700 mt-0.5 truncate">
                                            {activeRental
                                                ? `Stall ${activeRental.stall_number}`
                                                : 'No active stall'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Card 3: Current Balance */}
                            <div className="relative bg-linear-to-br from-amber-50 to-amber-100 border border-amber-400/60 rounded-lg p-3 shadow-sm hover:shadow-xl hover:scale-102 transition-all duration-300 ease-out hover:border-amber-500/70 hover:from-amber-100 hover:to-amber-200 overflow-hidden group">
                                {/* Accent Bar */}
                                <div className="absolute top-0 left-0 w-full h-1 bg-linear-to-r from-amber-600 to-amber-700"></div>

                                {/* Background Icon */}
                                <DollarSign className="absolute top-6 -right-2 w-20 h-20 text-amber-600 opacity-15 transition-all duration-300 group-hover:scale-110 group-hover:opacity-25" />

                                <Link
                                    href={route('vendor.payment-history.index')}
                                    className="relative z-10 float-right p-1 rounded-sm bg-white/90 text-amber-800 hover:bg-amber-50 hover:scale-110 transition-all duration-300 backdrop-blur-sm group-hover:shadow-md group-hover:text-amber-900"
                                >
                                    <SquareArrowOutUpRight className="w-4 h-4" />
                                </Link>

                                <div className="relative z-10 flex items-start space-x-2 mt-1">
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs font-bold text-amber-900 uppercase tracking-wide">
                                            Current Balance
                                        </p>
                                        <p className="text-lg font-black text-amber-950 mt-0.5">
                                            ₱
                                            {billing_summary.current_balance.toLocaleString()}
                                        </p>
                                        <p className="text-xs font-medium text-amber-800 mt-0.5">
                                            Outstanding amount
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Card 4: Overdue Bills */}
                            <div className="relative bg-linear-to-br from-red-50 to-red-100 border border-red-400/60 rounded-lg p-3 shadow-sm hover:shadow-xl hover:scale-102 transition-all duration-300 ease-out hover:border-red-500/70 hover:from-red-100 hover:to-red-200 overflow-hidden group">
                                {/* Accent Bar */}
                                <div className="absolute top-0 left-0 w-full h-1 bg-linear-to-r from-red-600 to-red-700"></div>

                                {/* Background Icon */}
                                <AlertTriangle className="absolute top-6 -right-2 w-20 h-20 text-red-600 opacity-15 transition-all duration-300 group-hover:scale-110 group-hover:opacity-25" />

                                {activeRental && (
                                    <Link
                                        href={route(
                                            'vendor.payment-history.index',
                                        )}
                                        className="relative z-10 float-right p-1 rounded-sm bg-white/90 text-red-800 hover:bg-red-50 hover:scale-110 transition-all duration-300 backdrop-blur-sm group-hover:shadow-md group-hover:text-red-900"
                                    >
                                        <SquareArrowOutUpRight className="w-4 h-4" />
                                    </Link>
                                )}

                                <div className="relative z-10 flex items-start space-x-2 mt-1">
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs font-bold text-red-900 uppercase tracking-wide">
                                            Overdue Bills
                                        </p>
                                        <p className="text-lg font-black text-red-950 mt-0.5">
                                            {
                                                billing_summary.overdue_bills_count
                                            }
                                        </p>
                                        <p className="text-xs font-medium text-red-800 mt-0.5">
                                            {billing_summary.overdue_bills_count >
                                            0
                                                ? 'Need attention'
                                                : 'All clear'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* CONTENT ROWS */}
                        <div className="space-y-4">
                            {/* Quick Actions - FULL WIDTH */}
                            <div className="bg-slate-50/80 dark:bg-gray-800/80 p-3 sm:p-4 rounded-lg shadow-sm border border-slate-200/50 dark:border-gray-700/50 backdrop-blur-sm transition-colors duration-300">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                                    <h2 className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base">
                                        Quick Actions
                                    </h2>
                                    <div className="flex flex-wrap gap-2">
                                        {!isApproved && (
                                            <Link
                                                href="/vendor/LetterOfIntent/letter-of-intent"
                                                className="px-2.5 py-1.5 sm:px-3 sm:py-1.5 bg-orange-600 text-white text-xs sm:text-sm rounded-lg hover:bg-orange-700 transition-colors"
                                            >
                                                <FileText className="w-3.5 h-3.5 sm:w-4 sm:h-4 inline mr-1" />
                                                <span className="hidden sm:inline">
                                                    Submit LOI
                                                </span>
                                                <span className="sm:hidden">
                                                    LOI
                                                </span>
                                            </Link>
                                        )}
                                        {isApproved && !activeRental && (
                                            <Link
                                                href="/vendor/rental-application"
                                                className="px-2.5 py-1.5 sm:px-3 sm:py-1.5 bg-indigo-600 text-white text-xs sm:text-sm rounded-lg hover:bg-indigo-700 transition-colors"
                                            >
                                                <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4 inline mr-1" />
                                                <span className="hidden sm:inline">
                                                    Apply for Stall
                                                </span>
                                                <span className="sm:hidden">
                                                    Apply
                                                </span>
                                            </Link>
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3">
                                    {!isApproved && (
                                        <div className="flex items-center gap-2 sm:gap-3 p-2.5 sm:p-3 bg-orange-50/80 dark:bg-orange-900/20 rounded-lg border border-orange-200/50 dark:border-orange-800/50 backdrop-blur-sm transition-colors duration-300">
                                            <div className="p-1.5 sm:p-2 bg-orange-100/80 dark:bg-orange-900/40 rounded-lg border border-orange-200/30 dark:border-orange-800/30 transition-colors duration-300">
                                                <Upload className="h-4 w-4 sm:h-5 sm:w-5 text-orange-600" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-medium text-gray-900 text-xs sm:text-sm truncate">
                                                    Submit Letter of Intent
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    Complete your application
                                                </p>
                                            </div>
                                        </div>
                                    )}

                                    {isApproved && !activeRental && (
                                        <Link
                                            href="/vendor/rental-application"
                                            className="flex items-center gap-2 sm:gap-3 p-2.5 sm:p-3 bg-indigo-50/80 dark:bg-indigo-900/20 rounded-lg border border-indigo-200/50 dark:border-indigo-800/50 backdrop-blur-sm transition-colors duration-300"
                                        >
                                            <div className="p-1.5 sm:p-2 bg-indigo-100/80 dark:bg-indigo-900/40 rounded-lg border border-indigo-200/30 dark:border-indigo-800/30 transition-colors duration-300">
                                                <Store className="h-4 w-4 sm:h-5 sm:w-5 text-indigo-600" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-xs sm:text-sm font-medium text-gray-900 dark:text-white truncate">
                                                    Apply for Stall
                                                </p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                                    Start rental application
                                                </p>
                                            </div>
                                        </Link>
                                    )}

                                    {isApproved && (
                                        <Link
                                            href={route(
                                                'vendor.payment-history.index',
                                            )}
                                            className="flex items-center gap-2 sm:gap-3 p-2.5 sm:p-3 bg-green-50/80 dark:bg-green-900/20 rounded-lg border border-green-200/50 dark:border-green-800/50 backdrop-blur-sm transition-all duration-200 hover:bg-green-100/80 dark:hover:bg-green-900/30 hover:border-green-300/60 dark:hover:border-green-700/60"
                                        >
                                            <div className="p-1.5 sm:p-2 bg-green-100/80 dark:bg-green-900/40 rounded-lg border border-green-200/30 dark:border-green-800/30 transition-colors duration-300">
                                                <Receipt className="h-4 w-4 sm:h-5 sm:w-5 text-green-600 dark:text-green-400" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-xs sm:text-sm font-medium text-gray-900 dark:text-white truncate">
                                                    Payment History
                                                </p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                                    View payment records
                                                </p>
                                            </div>
                                        </Link>
                                    )}

                                    <Link
                                        href={route('vendor.mystall.index')}
                                        className="flex items-center gap-2 sm:gap-3 p-2.5 sm:p-3 bg-purple-50/80 dark:bg-purple-900/20 rounded-lg border border-purple-200/50 dark:border-purple-800/50 backdrop-blur-sm transition-all duration-200 hover:bg-purple-100/80 dark:hover:bg-purple-900/30 hover:border-purple-300/60 dark:hover:border-purple-700/60"
                                    >
                                        <div className="p-1.5 sm:p-2 bg-purple-100/80 dark:bg-purple-900/40 rounded-lg border border-purple-200/30 dark:border-purple-800/30 transition-colors duration-300">
                                            <Store className="h-4 w-4 sm:h-5 sm:w-5 text-purple-600 dark:text-purple-400" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs sm:text-sm font-medium text-gray-900 dark:text-white truncate">
                                                My Stall
                                            </p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                                Manage your stall
                                            </p>
                                        </div>
                                    </Link>

                                    {isApproved && !hasLetterOfIntent && (
                                        <Link
                                            href={route(
                                                'vendor.letter-of-intent.index',
                                            )}
                                            className="flex items-center gap-2 sm:gap-3 p-2.5 sm:p-3 bg-amber-50/80 dark:bg-amber-900/20 rounded-lg border border-amber-200/50 dark:border-amber-800/50 backdrop-blur-sm transition-all duration-200 hover:bg-amber-100/80 dark:hover:bg-amber-900/30 hover:border-amber-300/60 dark:hover:border-amber-700/60"
                                        >
                                            <div className="p-1.5 sm:p-2 bg-amber-100/80 dark:bg-amber-900/40 rounded-lg border border-amber-200/30 dark:border-amber-800/30 transition-colors duration-300">
                                                <FileText className="h-4 w-4 sm:h-5 sm:w-5 text-amber-600 dark:text-amber-400" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-xs sm:text-sm font-medium text-gray-900 dark:text-white truncate">
                                                    Letter of Intent
                                                </p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                                    Submit LOI document
                                                </p>
                                            </div>
                                        </Link>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* RENTAL DETAILS - FULL WIDTH */}
                        {activeRental && (
                            <div className="bg-slate-50/80 dark:bg-gray-800/80 p-3 sm:p-4 rounded-lg shadow-sm border border-slate-200/50 dark:border-gray-700/50 backdrop-blur-sm transition-colors duration-300">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                                    <h2 className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base">
                                        Rental Details
                                    </h2>
                                    <div className="flex flex-wrap gap-2">
                                        <Link
                                            href="/vendor/stall-details"
                                            className="px-2.5 py-1.5 sm:px-3 sm:py-1.5 bg-blue-600 text-white text-xs sm:text-sm rounded-lg hover:bg-blue-700 transition-colors"
                                        >
                                            <span className="hidden sm:inline">
                                                View Details
                                            </span>
                                            <span className="sm:hidden">
                                                Details
                                            </span>
                                        </Link>
                                        <Link
                                            href="/vendor/payment-history"
                                            className="px-2.5 py-1.5 sm:px-3 sm:py-1.5 bg-green-600 text-white text-xs sm:text-sm rounded-lg hover:bg-green-700 transition-colors"
                                        >
                                            <span className="hidden sm:inline">
                                                Payment History
                                            </span>
                                            <span className="sm:hidden">
                                                History
                                            </span>
                                        </Link>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4">
                                    <div className="text-center p-2 sm:p-3 bg-gray-50 rounded-lg">
                                        <Store className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600 mx-auto mb-1 sm:mb-2" />
                                        <p className="text-xs sm:text-sm font-medium text-gray-900 dark:text-white truncate">
                                            {activeRental.stall_number}
                                        </p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">
                                            Stall Number
                                        </p>
                                    </div>

                                    <div className="text-center p-2 sm:p-3 bg-gray-50 rounded-lg">
                                        <DollarSign className="h-6 w-6 sm:h-8 sm:w-8 text-green-600 mx-auto mb-1 sm:mb-2" />
                                        <p className="text-xs sm:text-sm font-medium text-gray-900 dark:text-white truncate">
                                            ₱{activeRental.monthly_rent}
                                        </p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">
                                            Monthly Rent
                                        </p>
                                    </div>

                                    <div className="text-center p-2 sm:p-3 bg-gray-50 rounded-lg">
                                        <Calendar className="h-6 w-6 sm:h-8 sm:w-8 text-purple-600 mx-auto mb-1 sm:mb-2" />
                                        <p className="text-xs sm:text-sm font-medium text-gray-900 dark:text-white truncate">
                                            {new Date(
                                                activeRental.end_date,
                                            ).toLocaleDateString()}
                                        </p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">
                                            End Date
                                        </p>
                                    </div>

                                    <div className="text-center p-2 sm:p-3 bg-gray-50 rounded-lg">
                                        <Receipt className="h-6 w-6 sm:h-8 sm:w-8 text-amber-600 mx-auto mb-1 sm:mb-2" />
                                        <span
                                            className={`inline-flex items-center px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-medium ${
                                                activeRental.payment_status ===
                                                'paid'
                                                    ? 'bg-green-100 text-green-800 dark:text-green-400'
                                                    : activeRental.payment_status ===
                                                        'partial'
                                                      ? 'bg-orange-100 text-orange-800 dark:text-orange-400'
                                                      : 'bg-red-100 text-red-800 dark:text-red-400'
                                            }`}
                                        >
                                            {activeRental.payment_status ||
                                                'Unpaid'}
                                        </span>
                                        <p className="text-xs text-gray-500 mt-1 dark:text-gray-400">
                                            Payment Status
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* RECENT ACTIVITY - FULL WIDTH */}
                        <CompactRecentActivities limit={10} />
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
