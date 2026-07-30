import { Deferred, Head, Link } from '@inertiajs/react';
import {
    AlertCircle,
    AlertTriangle,
    ArrowRight,
    Calendar,
    CheckCircle2,
    Clock,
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
import VendorDashboardSkeleton from '@/components/skeletons/vendor/VendorDashboardSkeleton';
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

    const formatDate = (dateStr?: string) => {
        if (!dateStr) return 'N/A';
        try {
            const date = new Date(dateStr);
            if (isNaN(date.getTime())) return dateStr;
            return date.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
            });
        } catch {
            return dateStr;
        }
    };

    const getDaysRemaining = (endDateStr?: string) => {
        if (!endDateStr) return null;
        try {
            const end = new Date(endDateStr).getTime();
            if (isNaN(end)) return null;
            const now = new Date().getTime();
            const diff = Math.ceil((end - now) / (1000 * 60 * 60 * 24));
            if (diff < 0) return `${Math.abs(diff)} d overdue`;
            if (diff === 0) return 'Ends today';
            return `${diff} days remaining`;
        } catch {
            return null;
        }
    };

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
                        <Deferred
                            data="billing_summary"
                            fallback={<VendorDashboardSkeleton />}
                        >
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
                                        href={route(
                                            'vendor.payment-history.index',
                                        )}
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
                                                {(
                                                    billing_summary?.current_balance ??
                                                    0
                                                ).toLocaleString()}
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
                                                {billing_summary?.overdue_bills_count ??
                                                    0}
                                            </p>
                                            <p className="text-xs font-medium text-red-800 mt-0.5">
                                                {(billing_summary?.overdue_bills_count ??
                                                    0) > 0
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
                                                        Complete your
                                                        application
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

                            {/* RENTAL DETAILS - FULL WIDTH ENHANCED SECTION */}
                            {activeRental && (
                                <div className="relative overflow-hidden rounded-xl border border-slate-200/80 dark:border-gray-700/80 bg-gradient-to-br from-white via-slate-50/60 to-slate-100/40 dark:from-gray-800 dark:via-gray-800/95 dark:to-gray-900/90 shadow-sm transition-all duration-300">
                                    {/* Top Decorative Accent Line */}
                                    <div className="h-1 w-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600" />

                                    <div className="p-4 sm:p-5 md:p-6 space-y-4">
                                        {/* Header */}
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/80 dark:border-gray-700/60 pb-3.5">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-800/50 shadow-xs">
                                                    <Store className="h-5 w-5" />
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        <h2 className="font-bold text-gray-900 dark:text-white text-base sm:text-lg tracking-tight">
                                                            Rental Details
                                                        </h2>
                                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200/80 dark:border-emerald-800/60">
                                                            <span className="relative flex h-2 w-2">
                                                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                                                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                                                            </span>
                                                            {activeRental.rental_status
                                                                ? activeRental.rental_status
                                                                      .charAt(0)
                                                                      .toUpperCase() +
                                                                  activeRental.rental_status.slice(
                                                                      1,
                                                                  )
                                                                : 'Active Lease'}
                                                        </span>
                                                    </div>
                                                    <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
                                                        Overview of your
                                                        assigned stall and
                                                        active lease agreement
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2 shrink-0">
                                                <Link
                                                    href={route(
                                                        'vendor.mystall.index',
                                                    )}
                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg text-slate-700 dark:text-gray-200 bg-white dark:bg-gray-700/80 hover:bg-slate-100 dark:hover:bg-gray-700 border border-slate-200 dark:border-gray-600 transition-all duration-200 shadow-xs"
                                                >
                                                    <span>View Details</span>
                                                    <ArrowRight className="w-3.5 h-3.5" />
                                                </Link>
                                                <Link
                                                    href={route(
                                                        'vendor.payment-history.index',
                                                    )}
                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-xs"
                                                >
                                                    <Receipt className="w-3.5 h-3.5" />
                                                    <span>Payment History</span>
                                                </Link>
                                            </div>
                                        </div>

                                        {/* Stat Cards Grid */}
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                                            {/* Stall Number Card */}
                                            <div className="group relative p-3.5 sm:p-4 rounded-xl bg-white dark:bg-gray-800/90 border border-slate-200/90 dark:border-gray-700/80 shadow-xs hover:shadow-md hover:border-blue-300 dark:hover:border-blue-500/50 transition-all duration-200">
                                                <div className="flex items-start justify-between">
                                                    <span className="text-xs font-medium text-slate-500 dark:text-gray-400">
                                                        Stall Number
                                                    </span>
                                                    <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform duration-200">
                                                        <Store className="w-4 h-4" />
                                                    </div>
                                                </div>
                                                <div className="mt-2">
                                                    <p className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                                                        {
                                                            activeRental.stall_number
                                                        }
                                                    </p>
                                                    <p className="text-[11px] font-medium text-blue-600 dark:text-blue-400 mt-0.5 flex items-center gap-1">
                                                        <CheckCircle2 className="w-3 h-3" />{' '}
                                                        Assigned & Active
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Monthly Rent Card */}
                                            <div className="group relative p-3.5 sm:p-4 rounded-xl bg-white dark:bg-gray-800/90 border border-slate-200/90 dark:border-gray-700/80 shadow-xs hover:shadow-md hover:border-emerald-300 dark:hover:border-emerald-500/50 transition-all duration-200">
                                                <div className="flex items-start justify-between">
                                                    <span className="text-xs font-medium text-slate-500 dark:text-gray-400">
                                                        Monthly Rent
                                                    </span>
                                                    <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform duration-200">
                                                        <DollarSign className="w-4 h-4" />
                                                    </div>
                                                </div>
                                                <div className="mt-2">
                                                    <p className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                                                        ₱
                                                        {Number(
                                                            activeRental.monthly_rent ||
                                                                0,
                                                        ).toLocaleString(
                                                            undefined,
                                                            {
                                                                minimumFractionDigits: 2,
                                                                maximumFractionDigits: 2,
                                                            },
                                                        )}
                                                    </p>
                                                    <p className="text-[11px] text-slate-500 dark:text-gray-400 mt-0.5">
                                                        Recurring monthly rate
                                                    </p>
                                                </div>
                                            </div>

                                            {/* End Date Card */}
                                            <div className="group relative p-3.5 sm:p-4 rounded-xl bg-white dark:bg-gray-800/90 border border-slate-200/90 dark:border-gray-700/80 shadow-xs hover:shadow-md hover:border-purple-300 dark:hover:border-purple-500/50 transition-all duration-200">
                                                <div className="flex items-start justify-between">
                                                    <span className="text-xs font-medium text-slate-500 dark:text-gray-400">
                                                        Lease End Date
                                                    </span>
                                                    <div className="p-2 rounded-lg bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 group-hover:scale-110 transition-transform duration-200">
                                                        <Calendar className="w-4 h-4" />
                                                    </div>
                                                </div>
                                                <div className="mt-2">
                                                    <p className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                                                        {formatDate(
                                                            activeRental.end_date,
                                                        )}
                                                    </p>
                                                    {getDaysRemaining(
                                                        activeRental.end_date,
                                                    ) && (
                                                        <p className="text-[11px] font-medium text-purple-600 dark:text-purple-400 mt-0.5 flex items-center gap-1">
                                                            <Clock className="w-3 h-3" />{' '}
                                                            {getDaysRemaining(
                                                                activeRental.end_date,
                                                            )}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Payment Status Card */}
                                            <div className="group relative p-3.5 sm:p-4 rounded-xl bg-white dark:bg-gray-800/90 border border-slate-200/90 dark:border-gray-700/80 shadow-xs hover:shadow-md hover:border-amber-300 dark:hover:border-amber-500/50 transition-all duration-200">
                                                <div className="flex items-start justify-between">
                                                    <span className="text-xs font-medium text-slate-500 dark:text-gray-400">
                                                        Payment Status
                                                    </span>
                                                    <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 group-hover:scale-110 transition-transform duration-200">
                                                        <Receipt className="w-4 h-4" />
                                                    </div>
                                                </div>
                                                <div className="mt-2 flex flex-col items-start gap-1">
                                                    <span
                                                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                                                            activeRental.payment_status?.toLowerCase() ===
                                                            'paid'
                                                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-800/60'
                                                                : activeRental.payment_status?.toLowerCase() ===
                                                                    'partial'
                                                                  ? 'bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-950/60 dark:text-amber-400 dark:border-amber-800/60'
                                                                  : 'bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-950/60 dark:text-rose-400 dark:border-rose-800/60'
                                                        }`}
                                                    >
                                                        <span
                                                            className={`w-1.5 h-1.5 rounded-full ${
                                                                activeRental.payment_status?.toLowerCase() ===
                                                                'paid'
                                                                    ? 'bg-emerald-500'
                                                                    : activeRental.payment_status?.toLowerCase() ===
                                                                        'partial'
                                                                      ? 'bg-amber-500'
                                                                      : 'bg-rose-500'
                                                            }`}
                                                        />
                                                        {activeRental.payment_status
                                                            ? activeRental.payment_status
                                                                  .charAt(0)
                                                                  .toUpperCase() +
                                                              activeRental.payment_status.slice(
                                                                  1,
                                                              )
                                                            : 'Unpaid'}
                                                    </span>
                                                    <p className="text-[11px] text-slate-500 dark:text-gray-400">
                                                        {activeRental.payment_status?.toLowerCase() ===
                                                        'paid'
                                                            ? 'Account in good standing'
                                                            : activeRental.payment_status?.toLowerCase() ===
                                                                'partial'
                                                              ? 'Partial payment received'
                                                              : 'Pending settlement'}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </Deferred>

                        {/* RECENT ACTIVITY - FULL WIDTH */}
                        <CompactRecentActivities limit={5} />
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
