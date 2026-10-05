import { Link } from '@inertiajs/react';
import {
    AlertTriangle,
    FileText,
    SquareArrowOutUpRight,
    Store,
} from 'lucide-react';
import { route } from 'ziggy-js';
import { PesoSign } from '@/components/CurrencyIcon';
import QuickActionsGrid from './QuickActionsGrid';

interface BillingMetricsGridProps {
    rentalApplications: number;
    activeStalls: number;
    activeRental: any;
    billingSummary: {
        current_balance: number;
        overdue_bills_count: number;
        total_paid: number;
    };
    currentStatus?: string;
    isApproved?: boolean;
}

export default function BillingMetricsGrid({
    rentalApplications,
    activeStalls,
    activeRental,
    billingSummary,
    currentStatus,
    isApproved,
}: BillingMetricsGridProps) {
    return (
        <div className="space-y-4">
                {/* 4 Metric Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 lg:gap-4.5">
                    {/* Card 1: Applications */}
                    <div className="relative bg-blue-300/35 hover:bg-blue-300/50 dark:bg-blue-950/40 dark:hover:bg-blue-900/40 border border-blue-400 dark:border-blue-700/60 rounded-xl sm:rounded-2xl p-2.5 sm:p-4 lg:p-5 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)] hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 overflow-hidden group flex flex-col justify-between min-h-[96px] sm:min-h-[120px]">
                        <div className="absolute top-0 left-0 right-0 h-1 sm:h-1.5 bg-blue-600 rounded-t-xl sm:rounded-t-2xl" />
                        <FileText className="absolute -bottom-2 sm:-bottom-3 -right-2 sm:-right-3 w-12 sm:w-16 h-12 sm:h-16 text-blue-600/10 dark:text-blue-400/10 pointer-events-none transition-transform group-hover:scale-110" />

                        <div className="flex items-center justify-between gap-1 z-10">
                            <div className="p-1.5 sm:p-2.5 rounded-lg sm:rounded-xl bg-blue-200/80 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 border border-blue-300/70 dark:border-blue-800/50 shadow-2xs shrink-0">
                                <FileText className="w-3.5 sm:w-4.5 h-3.5 sm:h-4.5" />
                            </div>
                            <Link
                                href="/vendor/rental-application"
                                className="p-1 sm:p-1.5 rounded-md sm:rounded-lg bg-white/80 dark:bg-zinc-800 text-blue-700 dark:text-blue-300 hover:text-blue-800 dark:hover:text-blue-200 hover:bg-blue-100 dark:hover:bg-blue-950/60 transition-colors shadow-2xs shrink-0 border border-blue-200/90 dark:border-zinc-700/60"
                                title="View Applications"
                            >
                                <SquareArrowOutUpRight className="w-3 sm:w-3.5 h-3 sm:h-3.5" />
                            </Link>
                        </div>

                        <div className="z-10 mt-2 sm:mt-3.5">
                            <p className="text-[9px] sm:text-[11px] font-bold text-blue-950 dark:text-blue-200 uppercase tracking-wider truncate">
                                Applications
                            </p>
                            <div className="flex items-baseline gap-1 mt-0.5">
                                <p className="text-base sm:text-2xl font-black font-mono text-slate-900 dark:text-white leading-tight truncate">
                                    {rentalApplications}
                                </p>
                            </div>
                            <p className="hidden sm:block text-[11px] text-blue-800 dark:text-blue-300 mt-0.5 truncate font-medium">
                                Rental applications
                            </p>
                        </div>
                    </div>

                    {/* Card 2: Active Stall */}
                    <div className="relative bg-purple-300/35 hover:bg-purple-300/50 dark:bg-purple-950/40 dark:hover:bg-purple-900/40 border border-purple-400 dark:border-purple-700/60 rounded-xl sm:rounded-2xl p-2.5 sm:p-4 lg:p-5 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)] hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 overflow-hidden group flex flex-col justify-between min-h-[96px] sm:min-h-[120px]">
                        <div className="absolute top-0 left-0 right-0 h-1 sm:h-1.5 bg-purple-600 rounded-t-xl sm:rounded-t-2xl" />
                        <Store className="absolute -bottom-2 sm:-bottom-3 -right-2 sm:-right-3 w-12 sm:w-16 h-12 sm:h-16 text-purple-600/10 dark:text-purple-400/10 pointer-events-none transition-transform group-hover:scale-110" />

                        <div className="flex items-center justify-between gap-1 z-10">
                            <div className="p-1.5 sm:p-2.5 rounded-lg sm:rounded-xl bg-purple-200/80 dark:bg-purple-900/60 text-purple-700 dark:text-purple-300 border border-purple-300/70 dark:border-purple-800/50 shadow-2xs shrink-0">
                                <Store className="w-3.5 sm:w-4.5 h-3.5 sm:h-4.5" />
                            </div>
                            {activeRental && (
                                <Link
                                    href={route('vendor.mystall.index')}
                                    className="p-1 sm:p-1.5 rounded-md sm:rounded-lg bg-white/80 dark:bg-zinc-800 text-purple-700 dark:text-purple-300 hover:text-purple-800 dark:hover:text-purple-200 hover:bg-purple-100 dark:hover:bg-purple-950/60 transition-colors shadow-2xs shrink-0 border border-purple-200/90 dark:border-zinc-700/60"
                                    title="View Stall Details"
                                >
                                    <SquareArrowOutUpRight className="w-3 sm:w-3.5 h-3 sm:h-3.5" />
                                </Link>
                            )}
                        </div>

                        <div className="z-10 mt-2 sm:mt-3.5">
                            <p className="text-[9px] sm:text-[11px] font-bold text-purple-950 dark:text-purple-200 uppercase tracking-wider truncate">
                                Active Stall
                            </p>
                            <div className="flex items-baseline gap-1 mt-0.5">
                                <p className="text-base sm:text-2xl font-black font-mono text-slate-900 dark:text-white leading-tight truncate">
                                    {activeStalls}
                                </p>
                            </div>
                            <p className="hidden sm:block text-[11px] text-purple-800 dark:text-purple-300 mt-0.5 truncate font-medium">
                                {activeRental
                                    ? `Stall #${activeRental.stall_number}`
                                    : 'No active stall'}
                            </p>
                        </div>
                    </div>

                    {/* Card 3: Current Balance */}
                    <div className="relative bg-amber-300/35 hover:bg-amber-300/50 dark:bg-amber-950/40 dark:hover:bg-amber-900/40 border border-amber-400 dark:border-amber-700/60 rounded-xl sm:rounded-2xl p-2.5 sm:p-4 lg:p-5 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)] hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 overflow-hidden group flex flex-col justify-between min-h-[96px] sm:min-h-[120px]">
                        <div className="absolute top-0 left-0 right-0 h-1 sm:h-1.5 bg-amber-500 rounded-t-xl sm:rounded-t-2xl" />
                        <PesoSign className="absolute -bottom-2 sm:-bottom-3 -right-2 sm:-right-3 w-12 sm:w-16 h-12 sm:h-16 text-amber-500/10 dark:text-amber-400/10 pointer-events-none transition-transform group-hover:scale-110" />

                        <div className="flex items-center justify-between gap-1 z-10">
                            <div className="p-1.5 sm:p-2.5 rounded-lg sm:rounded-xl bg-amber-200/80 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300 border border-amber-300/70 dark:border-amber-800/50 shadow-2xs shrink-0">
                                <PesoSign className="w-3.5 sm:w-4.5 h-3.5 sm:h-4.5" />
                            </div>
                            <Link
                                href="/vendor/billing"
                                className="p-1 sm:p-1.5 rounded-md sm:rounded-lg bg-white/80 dark:bg-zinc-800 text-amber-700 dark:text-amber-300 hover:text-amber-800 dark:hover:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-950/60 transition-colors shadow-2xs shrink-0 border border-amber-200/90 dark:border-zinc-700/60"
                                title="View Bills & Payments"
                            >
                                <SquareArrowOutUpRight className="w-3 sm:w-3.5 h-3 sm:h-3.5" />
                            </Link>
                        </div>

                        <div className="z-10 mt-2 sm:mt-3.5">
                            <p className="text-[9px] sm:text-[11px] font-bold text-amber-950 dark:text-amber-200 uppercase tracking-wider truncate">
                                Current Balance
                            </p>
                            <div className="flex items-baseline gap-1 mt-0.5">
                                <p className="text-base sm:text-2xl font-black font-mono text-slate-900 dark:text-white truncate">
                                    ₱
                                    {(
                                        billingSummary?.current_balance ?? 0
                                    ).toLocaleString()}
                                </p>
                            </div>  
                            <p className="hidden sm:block text-[11px] text-amber-800 dark:text-amber-300 mt-0.5 truncate font-medium">
                                Unpaid amount
                            </p>
                        </div>
                    </div>

                    {/* Card 4: Overdue Bills */}
                    <div className="relative bg-rose-300/35 hover:bg-rose-300/50 dark:bg-rose-950/40 dark:hover:bg-rose-900/40 border border-rose-400 dark:border-rose-700/60 rounded-xl sm:rounded-2xl p-2.5 sm:p-4 lg:p-5 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)] hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 overflow-hidden group flex flex-col justify-between min-h-[96px] sm:min-h-[120px]">
                        <div className="absolute top-0 left-0 right-0 h-1 sm:h-1.5 bg-rose-500 rounded-t-xl sm:rounded-t-2xl" />
                        <AlertTriangle className="absolute -bottom-2 sm:-bottom-3 -right-2 sm:-right-3 w-12 sm:w-16 h-12 sm:h-16 text-rose-500/10 dark:text-rose-400/10 pointer-events-none transition-transform group-hover:scale-110" />

                        <div className="flex items-center justify-between gap-1 z-10">
                            <div className="p-1.5 sm:p-2.5 rounded-lg sm:rounded-xl bg-rose-200/80 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300 border border-rose-300/70 dark:border-rose-800/50 shadow-2xs shrink-0">
                                <AlertTriangle className="w-3.5 sm:w-4.5 h-3.5 sm:h-4.5" />
                            </div>
                            <Link
                                href="/vendor/billing/bills"
                                className="p-1 sm:p-1.5 rounded-md sm:rounded-lg bg-white/80 dark:bg-zinc-800 text-rose-700 dark:text-rose-300 hover:text-rose-800 dark:hover:text-rose-200 hover:bg-rose-100 dark:hover:bg-rose-950/60 transition-colors shadow-2xs shrink-0 border border-rose-200/90 dark:border-zinc-700/60"
                                title="View Overdue Bills"
                            >
                                <SquareArrowOutUpRight className="w-3 sm:w-3.5 h-3 sm:h-3.5" />
                            </Link>
                        </div>

                        <div className="z-10 mt-2 sm:mt-3.5">
                            <p className="text-[9px] sm:text-[11px] font-bold text-rose-950 dark:text-rose-200 uppercase tracking-wider truncate">
                                Overdue Bills
                            </p>
                            <div className="flex items-baseline gap-1 mt-0.5">
                                <p className="text-base sm:text-2xl font-black font-mono text-slate-900 dark:text-white leading-tight truncate">
                                    {billingSummary?.overdue_bills_count ?? 0}
                                </p>
                            </div>
                            <p className="hidden sm:block text-[11px] text-rose-800 dark:text-rose-300 mt-0.5 truncate font-medium">
                                {(billingSummary?.overdue_bills_count ?? 0) > 0
                                    ? 'Needs payment'
                                    : 'All clear'}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Quick Actions Grid (Desktop only: hidden md:block) */}
                {currentStatus && (
                    <QuickActionsGrid
                        currentStatus={currentStatus}
                        isApproved={isApproved ?? false}
                    />
                )}
        </div>
    );
}
