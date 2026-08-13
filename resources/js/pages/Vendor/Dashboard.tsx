import { Deferred, Head, Link } from '@inertiajs/react';
import {
    AlertCircle,
    AlertTriangle,
    ArrowRight,
    Calendar,
    CheckCircle2,
    Clock,
    FileText,
    Receipt,
    SquareArrowOutUpRight,
    Store,
    Upload,
} from 'lucide-react';
import { PesoSign } from '@/components/CurrencyIcon';

import { route } from 'ziggy-js';

import CompactRecentActivities from '@/components/CompactRecentActivities';
import VendorDashboardSkeleton from '@/components/skeletons/vendor/VendorDashboardSkeleton';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';
import VendorApprovalModal from './components/VendorApprovalModal';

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

function VendorDashboard({ auth, billing_summary }: VendorDashboardProps) {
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
        <>
            <Head title="Dashboard" />

            {/* Welcome Celebration Modal for newly approved vendors */}
            <VendorApprovalModal
                vendor={vendor}
                hasActiveRental={!!activeRental}
            />

            <div className="p-1.5 sm:p-2 md:p-2.5 bg-slate-100 dark:bg-gray-900 transition-colors duration-300">
                <div className="mx-auto max-w-[1600px]">
                    {/* SINGLE CONTAINER - All Dashboard Content */}
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xs border border-slate-200/50 dark:border-gray-700/50 p-3 sm:p-4 space-y-3 sm:space-y-4 transition-colors duration-300">
                        {/* Status Alert */}
                        {!isApproved && (
                            <div className="bg-orange-50 border border-orange-200 rounded-lg p-2.5 sm:p-3">
                                <div className="flex items-start sm:items-center gap-2.5">
                                    <AlertCircle className="h-4.5 w-4.5 text-orange-600 shrink-0 mt-0.5 sm:mt-0" />
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-semibold text-orange-800 text-xs sm:text-sm">
                                            Account Pending Approval
                                        </h3>
                                        <p className="text-[11px] sm:text-xs text-orange-700 mt-0.5">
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
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-2.5 sm:p-3">
                                <div className="flex items-start sm:items-center gap-2.5">
                                    <Store className="h-4.5 w-4.5 text-blue-600 shrink-0 mt-0.5 sm:mt-0" />
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-semibold text-blue-800 text-xs sm:text-sm">
                                            Ready to Apply for Stall
                                        </h3>
                                        <p className="text-[11px] sm:text-xs text-blue-700 mt-0.5">
                                            Your account is approved! Apply for
                                            a stall rental to start your
                                            business.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div>
                            <div className="flex items-center gap-2.5">
                                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white [word-spacing:3px]">
                                    Hi {first_name}!
                                </h1>
                                <img
                                    src="/Images/waving-hand.svg"
                                    className="w-8 h-8 sm:w-9 sm:h-9"
                                />
                            </div>
                            <p className="text-xs sm:text-sm text-slate-600 dark:text-gray-400 mt-0.5">
                                Here's an overview of your market operations
                                today and what you need to attend to.
                            </p>
                        </div>

                        {/* METRICS - 2x2 GRID ON MOBILE, 4 COLUMNS ON DESKTOP */}
                        <Deferred
                            data="billing_summary"
                            fallback={<VendorDashboardSkeleton />}
                        >
                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
                                {/* Card 1: Applications */}
                                <div className="relative bg-blue-50/80 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900/50 rounded-xl p-2.5 sm:p-3 shadow-2xs hover:shadow-md transition-all duration-200 overflow-hidden group flex flex-col justify-between min-h-[96px] sm:min-h-[104px]">
                                    <div className="absolute top-0 left-0 w-full h-1 bg-blue-600"></div>
                                    <FileText className="absolute -bottom-3 -right-3 w-14 h-14 sm:w-16 sm:h-16 text-blue-500/10 pointer-events-none transition-transform group-hover:scale-110" />

                                    <div className="flex items-center justify-between gap-1 z-10">
                                        <div className="p-1 rounded-md bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 shrink-0">
                                            <FileText className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                        </div>
                                        <Link
                                            href={
                                                isApproved
                                                    ? '/vendor/rental-application'
                                                    : '/loi-wizard'
                                            }
                                            className="p-1 rounded-md bg-white/80 dark:bg-gray-800/80 text-blue-700 dark:text-blue-300 hover:bg-white dark:hover:bg-gray-800 transition-colors shadow-2xs shrink-0"
                                            title="View Applications"
                                        >
                                            <SquareArrowOutUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                        </Link>
                                    </div>

                                    <div className="z-10 mt-1.5">
                                        <p className="text-[10px] sm:text-[11px] font-semibold text-blue-800 dark:text-blue-300 uppercase tracking-wider">
                                            Applications
                                        </p>
                                        <div className="flex items-baseline gap-1 mt-0.5">
                                            <p className="text-lg sm:text-xl font-bold text-blue-950 dark:text-white">
                                                {rentalApplications}
                                            </p>
                                        </div>
                                        <p className="text-[10px] sm:text-[11px] text-blue-700 dark:text-blue-300/80 mt-0.5 truncate">
                                            {isApproved
                                                ? 'Rental applications'
                                                : 'LOI pending'}
                                        </p>
                                    </div>
                                </div>

                                {/* Card 2: Active Stall */}
                                <div className="relative bg-purple-50/80 dark:bg-purple-950/30 border border-purple-200/80 dark:border-purple-900/50 rounded-xl p-2.5 sm:p-3 shadow-2xs hover:shadow-md transition-all duration-200 overflow-hidden group flex flex-col justify-between min-h-[96px] sm:min-h-[104px]">
                                    <div className="absolute top-0 left-0 w-full h-1 bg-purple-600"></div>
                                    <Store className="absolute -bottom-3 -right-3 w-14 h-14 sm:w-16 sm:h-16 text-purple-500/10 pointer-events-none transition-transform group-hover:scale-110" />

                                    <div className="flex items-center justify-between gap-1 z-10">
                                        <div className="p-1 rounded-md bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 shrink-0">
                                            <Store className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                        </div>
                                        {activeRental && (
                                            <Link
                                                href="/vendor/stall-details"
                                                className="p-1 rounded-md bg-white/80 dark:bg-gray-800/80 text-purple-700 dark:text-purple-300 hover:bg-white dark:hover:bg-gray-800 transition-colors shadow-2xs shrink-0"
                                                title="View Stall Details"
                                            >
                                                <SquareArrowOutUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                            </Link>
                                        )}
                                    </div>

                                    <div className="z-10 mt-1.5">
                                        <p className="text-[10px] sm:text-[11px] font-semibold text-purple-800 dark:text-purple-300 uppercase tracking-wider">
                                            Active Stall
                                        </p>
                                        <div className="flex items-baseline gap-1 mt-0.5">
                                            <p className="text-lg sm:text-xl font-bold text-purple-950 dark:text-white">
                                                {activeStalls}
                                            </p>
                                        </div>
                                        <p className="text-[10px] sm:text-[11px] text-purple-700 dark:text-purple-300/80 mt-0.5 truncate">
                                            {activeRental
                                                ? `Stall #${activeRental.stall_number}`
                                                : 'No active stall'}
                                        </p>
                                    </div>
                                </div>

                                {/* Card 3: Current Balance */}
                                <div className="relative bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900/50 rounded-xl p-2.5 sm:p-3 shadow-2xs hover:shadow-md transition-all duration-200 overflow-hidden group flex flex-col justify-between min-h-[96px] sm:min-h-[104px]">
                                    <div className="absolute top-0 left-0 w-full h-1 bg-amber-600"></div>
                                    <PesoSign className="absolute -bottom-3 -right-3 w-14 h-14 sm:w-16 sm:h-16 text-amber-500/10 pointer-events-none transition-transform group-hover:scale-110" />

                                    <div className="flex items-center justify-between gap-1 z-10">
                                        <div className="p-1 rounded-md bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300 shrink-0">
                                            <PesoSign className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                        </div>
                                        <Link
                                            href={route(
                                                'vendor.payment-history.index',
                                            )}
                                            className="p-1 rounded-md bg-white/80 dark:bg-gray-800/80 text-amber-800 dark:text-amber-300 hover:bg-white dark:hover:bg-gray-800 transition-colors shadow-2xs shrink-0"
                                            title="View Payment History"
                                        >
                                            <SquareArrowOutUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                        </Link>
                                    </div>

                                    <div className="z-10 mt-1.5">
                                        <p className="text-[10px] sm:text-[11px] font-semibold text-amber-800 dark:text-amber-300 uppercase tracking-wider">
                                            Current Balance
                                        </p>
                                        <div className="flex items-baseline gap-1 mt-0.5">
                                            <p className="text-base sm:text-lg font-bold text-amber-950 dark:text-white truncate">
                                                ₱
                                                {(
                                                    billing_summary?.current_balance ??
                                                    0
                                                ).toLocaleString()}
                                            </p>
                                        </div>
                                        <p className="text-[10px] sm:text-[11px] text-amber-700 dark:text-amber-300/80 mt-0.5 truncate">
                                            Unpaid amount
                                        </p>
                                    </div>
                                </div>

                                {/* Card 4: Overdue Bills */}
                                <div className="relative bg-red-50/80 dark:bg-red-950/30 border border-red-200/80 dark:border-red-900/50 rounded-xl p-2.5 sm:p-3 shadow-2xs hover:shadow-md transition-all duration-200 overflow-hidden group flex flex-col justify-between min-h-[96px] sm:min-h-[104px]">
                                    <div className="absolute top-0 left-0 w-full h-1 bg-red-600"></div>
                                    <AlertTriangle className="absolute -bottom-3 -right-3 w-14 h-14 sm:w-16 sm:h-16 text-red-500/10 pointer-events-none transition-transform group-hover:scale-110" />

                                    <div className="flex items-center justify-between gap-1 z-10">
                                        <div className="p-1 rounded-md bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300 shrink-0">
                                            <AlertTriangle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                        </div>
                                        {activeRental && (
                                            <Link
                                                href={route(
                                                    'vendor.payment-history.index',
                                                )}
                                                className="p-1 rounded-md bg-white/80 dark:bg-gray-800/80 text-red-700 dark:text-red-300 hover:bg-white dark:hover:bg-gray-800 transition-colors shadow-2xs shrink-0"
                                                title="View Overdue Bills"
                                            >
                                                <SquareArrowOutUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                            </Link>
                                        )}
                                    </div>

                                    <div className="z-10 mt-1.5">
                                        <p className="text-[10px] sm:text-[11px] font-semibold text-red-800 dark:text-red-300 uppercase tracking-wider">
                                            Overdue Bills
                                        </p>
                                        <div className="flex items-baseline gap-1 mt-0.5">
                                            <p className="text-lg sm:text-xl font-bold text-red-950 dark:text-white">
                                                {billing_summary?.overdue_bills_count ??
                                                    0}
                                            </p>
                                        </div>
                                        <p className="text-[10px] sm:text-[11px] text-red-700 dark:text-red-300/80 mt-0.5 truncate">
                                            {(billing_summary?.overdue_bills_count ??
                                                0) > 0
                                                ? 'Needs payment'
                                                : 'All clear'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* CONTENT ROWS */}
                            <div className="space-y-3">
                                {/* Quick Actions - 2x2 GRID ON MOBILE */}
                                <div className="bg-slate-50/80 dark:bg-gray-800/80 p-2.5 sm:p-3 rounded-xl shadow-2xs border border-slate-200/60 dark:border-gray-700/60 backdrop-blur-sm transition-colors duration-300">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                                        <h2 className="font-bold text-gray-900 dark:text-white text-xs sm:text-sm">
                                            Quick Actions
                                        </h2>
                                    </div>

                                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-2.5">
                                        {!isApproved && (
                                            <Link
                                                href="/vendor/LetterOfIntent/letter-of-intent"
                                                className="flex items-center gap-2 p-2.5 bg-orange-50/90 dark:bg-orange-950/30 rounded-lg border border-orange-200/70 dark:border-orange-900/50 hover:bg-orange-100/90 transition-all cursor-pointer min-h-[40px]"
                                            >
                                                <div className="p-1 bg-orange-100 dark:bg-orange-900/50 text-orange-600 dark:text-orange-400 rounded-md shrink-0">
                                                    <Upload className="h-3.5 w-3.5" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-semibold text-gray-900 dark:text-white text-xs truncate">
                                                        Submit LOI
                                                    </p>
                                                    <p className="text-[10px] text-slate-500 dark:text-gray-400 truncate">
                                                        Letter of Intent
                                                    </p>
                                                </div>
                                            </Link>
                                        )}

                                        {isApproved && !activeRental && (
                                            <Link
                                                href="/vendor/rental-application"
                                                className="flex items-center gap-2 p-2.5 bg-indigo-50/90 dark:bg-indigo-950/30 rounded-lg border border-indigo-200/70 dark:border-indigo-900/50 hover:bg-indigo-100/90 transition-all cursor-pointer min-h-[40px]"
                                            >
                                                <div className="p-1 bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 rounded-md shrink-0">
                                                    <Store className="h-3.5 w-3.5" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-semibold text-gray-900 dark:text-white text-xs truncate">
                                                        Apply for Stall
                                                    </p>
                                                    <p className="text-[10px] text-slate-500 dark:text-gray-400 truncate">
                                                        Rental application
                                                    </p>
                                                </div>
                                            </Link>
                                        )}

                                        {isApproved && (
                                            <Link
                                                href={route('vendor.payment-history.index')}
                                                className="flex items-center gap-2 p-2.5 bg-emerald-50/90 dark:bg-emerald-950/30 rounded-lg border border-emerald-200/70 dark:border-emerald-900/50 hover:bg-emerald-100/90 transition-all cursor-pointer min-h-[40px]"
                                            >
                                                <div className="p-1 bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 rounded-md shrink-0">
                                                    <Receipt className="h-3.5 w-3.5" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-semibold text-gray-900 dark:text-white text-xs truncate">
                                                        Payment History
                                                    </p>
                                                    <p className="text-[10px] text-slate-500 dark:text-gray-400 truncate">
                                                        View billing records
                                                    </p>
                                                </div>
                                            </Link>
                                        )}

                                        <Link
                                            href={route('vendor.mystall.index')}
                                            className="flex items-center gap-2 p-2.5 bg-purple-50/90 dark:bg-purple-950/30 rounded-lg border border-purple-200/70 dark:border-purple-900/50 hover:bg-purple-100/90 transition-all cursor-pointer min-h-[40px]"
                                        >
                                            <div className="p-1 bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-400 rounded-md shrink-0">
                                                <Store className="h-3.5 w-3.5" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-semibold text-gray-900 dark:text-white text-xs truncate">
                                                    My Stall
                                                </p>
                                                <p className="text-[10px] text-slate-500 dark:text-gray-400 truncate">
                                                    Stall workspace
                                                </p>
                                            </div>
                                        </Link>
                                    </div>
                                </div>
                            </div>

                            {/* RENTAL DETAILS - 2x2 GRID ON MOBILE */}
                            {activeRental && (
                                <div className="relative overflow-hidden rounded-xl border border-slate-200/80 dark:border-gray-700/80 bg-white dark:bg-gray-800 shadow-2xs transition-all duration-300">
                                    <div className="h-1 w-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600" />

                                    <div className="p-3 sm:p-4 space-y-3">
                                        {/* Header */}
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-slate-200/80 dark:border-gray-700/60 pb-2.5">
                                            <div className="flex items-center gap-2.5">
                                                <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-800/50 shrink-0">
                                                    <Store className="h-4 w-4" />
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
                                                                  activeRental.rental_status.slice(1)
                                                                : 'Active Lease'}
                                                        </span>
                                                    </div>
                                                    <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
                                                        Overview of your assigned stall and active contract
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Action Buttons Toolbar - Touch Friendly */}
                                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto shrink-0">
                                                <Link
                                                    href={route('vendor.mystall.index')}
                                                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg text-slate-700 dark:text-gray-200 bg-slate-100 dark:bg-gray-700 hover:bg-slate-200 dark:hover:bg-gray-600 transition-all shadow-2xs min-h-[38px]"
                                                >
                                                    <span>View Details</span>
                                                    <ArrowRight className="w-3.5 h-3.5" />
                                                </Link>
                                                <Link
                                                    href={route('vendor.payment-history.index')}
                                                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 transition-all shadow-2xs min-h-[38px]"
                                                >
                                                    <Receipt className="w-3.5 h-3.5" />
                                                    <span>Payment History</span>
                                                </Link>
                                            </div>
                                        </div>

                                        {/* Stat Cards Grid - 2x2 ON MOBILE */}
                                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
                                            {/* Stall Number Card */}
                                            <div className="group relative p-2.5 sm:p-3 rounded-xl bg-slate-50/70 dark:bg-gray-800/90 border border-slate-200/80 dark:border-gray-700/80 shadow-2xs">
                                                <div className="flex items-start justify-between">
                                                    <span className="text-[10px] sm:text-[11px] font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider">
                                                        Stall Number
                                                    </span>
                                                    <div className="p-1 rounded-md bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                                                        <Store className="w-3.5 h-3.5" />
                                                    </div>
                                                </div>
                                                <div className="mt-1">
                                                    <p className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                                                        {activeRental.stall_number}
                                                    </p>
                                                    <p className="text-[10px] sm:text-[11px] font-medium text-blue-600 dark:text-blue-400 mt-0.5 flex items-center gap-1">
                                                        <CheckCircle2 className="w-3 h-3 shrink-0" /> Assigned & Active
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Monthly Rent Card */}
                                            <div className="group relative p-2.5 sm:p-3 rounded-xl bg-slate-50/70 dark:bg-gray-800/90 border border-slate-200/80 dark:border-gray-700/80 shadow-2xs">
                                                <div className="flex items-start justify-between">
                                                    <span className="text-[10px] sm:text-[11px] font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider">
                                                        Monthly Rent
                                                    </span>
                                                    <div className="p-1 rounded-md bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400">
                                                        <PesoSign className="w-3.5 h-3.5" />
                                                    </div>
                                                </div>
                                                <div className="mt-1">
                                                    <p className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tracking-tight truncate">
                                                        ₱{Number(activeRental.monthly_rent || 0).toLocaleString(undefined, {
                                                            minimumFractionDigits: 2,
                                                            maximumFractionDigits: 2,
                                                        })}
                                                    </p>
                                                    <p className="text-[10px] sm:text-[11px] text-slate-500 dark:text-gray-400 mt-0.5 truncate">
                                                        Recurring monthly rate
                                                    </p>
                                                </div>
                                            </div>

                                            {/* End Date Card */}
                                            <div className="group relative p-2.5 sm:p-3 rounded-xl bg-slate-50/70 dark:bg-gray-800/90 border border-slate-200/80 dark:border-gray-700/80 shadow-2xs">
                                                <div className="flex items-start justify-between">
                                                    <span className="text-[10px] sm:text-[11px] font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider">
                                                        Lease End Date
                                                    </span>
                                                    <div className="p-1 rounded-md bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400">
                                                        <Calendar className="w-3.5 h-3.5" />
                                                    </div>
                                                </div>
                                                <div className="mt-1">
                                                    <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white tracking-tight truncate">
                                                        {formatDate(activeRental.end_date)}
                                                    </p>
                                                    {getDaysRemaining(activeRental.end_date) && (
                                                        <p className="text-[10px] sm:text-[11px] font-medium text-purple-600 dark:text-purple-400 mt-0.5 flex items-center gap-1 truncate">
                                                            <Clock className="w-3 h-3 shrink-0" /> {getDaysRemaining(activeRental.end_date)}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Payment Status Card */}
                                            <div className="group relative p-2.5 sm:p-3 rounded-xl bg-slate-50/70 dark:bg-gray-800/90 border border-slate-200/80 dark:border-gray-700/80 shadow-2xs">
                                                <div className="flex items-start justify-between">
                                                    <span className="text-[10px] sm:text-[11px] font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider">
                                                        Payment Status
                                                    </span>
                                                    <div className="p-1 rounded-md bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400">
                                                        <Receipt className="w-3.5 h-3.5" />
                                                    </div>
                                                </div>
                                                <div className="mt-1 flex flex-col items-start gap-1">
                                                    <span
                                                        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                                                            activeRental.payment_status?.toLowerCase() === 'paid'
                                                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-400'
                                                                : activeRental.payment_status?.toLowerCase() === 'partial'
                                                                  ? 'bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-950/60 dark:text-amber-400'
                                                                  : 'bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-950/60 dark:text-rose-400'
                                                        }`}
                                                    >
                                                        <span
                                                            className={`w-1.5 h-1.5 rounded-full ${
                                                                activeRental.payment_status?.toLowerCase() === 'paid'
                                                                    ? 'bg-emerald-500'
                                                                    : activeRental.payment_status?.toLowerCase() === 'partial'
                                                                      ? 'bg-amber-500'
                                                                      : 'bg-rose-500'
                                                            }`}
                                                        />
                                                        {activeRental.payment_status
                                                            ? activeRental.payment_status.charAt(0).toUpperCase() + activeRental.payment_status.slice(1)
                                                            : 'Unpaid'}
                                                    </span>
                                                    <p className="text-[10px] sm:text-[11px] text-slate-500 dark:text-gray-400 truncate">
                                                        {activeRental.payment_status?.toLowerCase() === 'paid'
                                                            ? 'Fully paid'
                                                            : activeRental.payment_status?.toLowerCase() === 'partial'
                                                              ? 'Partial payment received'
                                                              : 'Payment due'}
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
        </>
    );
}

VendorDashboard.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default VendorDashboard;
