import React from 'react';
import { Deferred, Link } from '@inertiajs/react';
import { AlertTriangle, FileText, SquareArrowOutUpRight, Store } from 'lucide-react';
import { PesoSign } from '@/components/CurrencyIcon';
import VendorDashboardSkeleton from '@/components/skeletons/vendor/VendorDashboardSkeleton';
import { route } from 'ziggy-js';

interface BillingMetricsGridProps {
    rentalApplications: number;
    activeStalls: number;
    activeRental: any;
    billingSummary: {
        current_balance: number;
        overdue_bills_count: number;
        total_paid: number;
    };
}

export default function BillingMetricsGrid({
    rentalApplications,
    activeStalls,
    activeRental,
    billingSummary,
}: BillingMetricsGridProps) {
    return (
        <Deferred data="billing_summary" fallback={<VendorDashboardSkeleton />}>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                {/* Card 1: Applications */}
                <div className="relative bg-gradient-to-br from-blue-50/90 via-blue-50/50 to-indigo-50/80 dark:from-blue-950/40 dark:via-blue-950/20 dark:to-indigo-950/40 border border-blue-200/80 dark:border-blue-900/50 rounded-2xl p-3.5 sm:p-4 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden group flex flex-col justify-between min-h-[105px] sm:min-h-[115px]">
                    <div className="absolute top-0 left-0 right-0 h-1 bg-blue-600"></div>
                    <FileText className="absolute -bottom-3 -right-3 w-16 h-16 text-blue-600/10 dark:text-blue-400/15 pointer-events-none transition-transform group-hover:scale-110" />

                    <div className="flex items-center justify-between gap-1 z-10">
                        <div className="p-1.5 rounded-lg bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 shrink-0">
                            <FileText className="w-4 h-4" />
                        </div>
                        <Link
                            href="/vendor/rental-application"
                            className="p-1.5 rounded-lg bg-white/80 dark:bg-zinc-800/80 text-blue-700 dark:text-blue-300 hover:text-blue-800 dark:hover:text-blue-200 hover:bg-white dark:hover:bg-zinc-800 transition-colors shadow-2xs shrink-0 border border-blue-200/60 dark:border-blue-800/60"
                            title="View Applications"
                        >
                            <SquareArrowOutUpRight className="w-3.5 h-3.5" />
                        </Link>
                    </div>

                    <div className="z-10 mt-2">
                        <p className="text-[10px] sm:text-[11px] font-bold text-blue-900 dark:text-blue-300 uppercase tracking-wider">
                            Applications
                        </p>
                        <div className="flex items-baseline gap-1 mt-0.5">
                            <p className="text-xl sm:text-2xl font-black font-mono text-blue-955 dark:text-blue-50">
                                {rentalApplications}
                            </p>
                        </div>
                        <p className="text-[10px] sm:text-[11px] text-blue-700 dark:text-blue-300/80 mt-0.5 truncate font-medium">
                            Rental applications
                        </p>
                    </div>
                </div>

                {/* Card 2: Active Stall */}
                <div className="relative bg-gradient-to-br from-purple-50/90 via-purple-50/50 to-fuchsia-50/80 dark:from-purple-950/40 dark:via-purple-950/20 dark:to-fuchsia-950/40 border border-purple-200/80 dark:border-purple-900/50 rounded-2xl p-3.5 sm:p-4 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden group flex flex-col justify-between min-h-[105px] sm:min-h-[115px]">
                    <div className="absolute top-0 left-0 right-0 h-1 bg-purple-600"></div>
                    <Store className="absolute -bottom-3 -right-3 w-16 h-16 text-purple-600/10 dark:text-purple-400/15 pointer-events-none transition-transform group-hover:scale-110" />

                    <div className="flex items-center justify-between gap-1 z-10">
                        <div className="p-1.5 rounded-lg bg-purple-100 dark:bg-purple-900/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 shrink-0">
                            <Store className="w-4 h-4" />
                        </div>
                        {activeRental && (
                            <Link
                                href={route('vendor.mystall.index')}
                                className="p-1.5 rounded-lg bg-white/80 dark:bg-zinc-800/80 text-purple-700 dark:text-purple-300 hover:text-purple-800 dark:hover:text-purple-200 hover:bg-white dark:hover:bg-zinc-800 transition-colors shadow-2xs shrink-0 border border-purple-200/60 dark:border-purple-800/60"
                                title="View Stall Details"
                            >
                                <SquareArrowOutUpRight className="w-3.5 h-3.5" />
                            </Link>
                        )}
                    </div>

                    <div className="z-10 mt-2">
                        <p className="text-[10px] sm:text-[11px] font-bold text-purple-900 dark:text-purple-300 uppercase tracking-wider">
                            Active Stall
                        </p>
                        <div className="flex items-baseline gap-1 mt-0.5">
                            <p className="text-xl sm:text-2xl font-black font-mono text-purple-955 dark:text-purple-50">
                                {activeStalls}
                            </p>
                        </div>
                        <p className="text-[10px] sm:text-[11px] text-purple-700 dark:text-purple-300/80 mt-0.5 truncate font-medium">
                            {activeRental ? `Stall #${activeRental.stall_number}` : 'No active stall'}
                        </p>
                    </div>
                </div>

                {/* Card 3: Current Balance */}
                <div className="relative bg-gradient-to-br from-amber-50/90 via-amber-50/50 to-yellow-50/80 dark:from-amber-950/40 dark:via-amber-950/20 dark:to-yellow-950/40 border border-amber-200/80 dark:border-amber-900/50 rounded-2xl p-3.5 sm:p-4 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden group flex flex-col justify-between min-h-[105px] sm:min-h-[115px]">
                    <div className="absolute top-0 left-0 right-0 h-1 bg-amber-600"></div>
                    <PesoSign className="absolute -bottom-3 -right-3 w-16 h-16 text-amber-600/10 dark:text-amber-400/15 pointer-events-none transition-transform group-hover:scale-110" />

                    <div className="flex items-center justify-between gap-1 z-10">
                        <div className="p-1.5 rounded-lg bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 shrink-0">
                            <PesoSign className="w-4 h-4" />
                        </div>
                        <Link
                            href="/vendor/billing"
                            className="p-1.5 rounded-lg bg-white/80 dark:bg-zinc-800/80 text-amber-800 dark:text-amber-300 hover:text-amber-900 dark:hover:text-amber-200 hover:bg-white dark:hover:bg-zinc-800 transition-colors shadow-2xs shrink-0 border border-amber-200/60 dark:border-amber-800/60"
                            title="View Bills & Payments"
                        >
                            <SquareArrowOutUpRight className="w-3.5 h-3.5" />
                        </Link>
                    </div>

                    <div className="z-10 mt-2">
                        <p className="text-[10px] sm:text-[11px] font-bold text-amber-900 dark:text-amber-300 uppercase tracking-wider">
                            Current Balance
                        </p>
                        <div className="flex items-baseline gap-1 mt-0.5">
                            <p className="text-xl sm:text-2xl font-black font-mono text-amber-955 dark:text-amber-50 truncate">
                                ₱{(billingSummary?.current_balance ?? 0).toLocaleString()}
                            </p>
                        </div>
                        <p className="text-[10px] sm:text-[11px] text-amber-700 dark:text-amber-300/80 mt-0.5 truncate font-medium">
                            Unpaid amount
                        </p>
                    </div>
                </div>

                {/* Card 4: Overdue Bills */}
                <div className="relative bg-gradient-to-br from-rose-50/90 via-rose-50/50 to-red-50/80 dark:from-rose-950/40 dark:via-rose-950/20 dark:to-red-950/40 border border-rose-200/80 dark:border-rose-900/50 rounded-2xl p-3.5 sm:p-4 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden group flex flex-col justify-between min-h-[105px] sm:min-h-[115px]">
                    <div className="absolute top-0 left-0 right-0 h-1 bg-rose-600"></div>
                    <AlertTriangle className="absolute -bottom-3 -right-3 w-16 h-16 text-rose-600/10 dark:text-rose-400/15 pointer-events-none transition-transform group-hover:scale-110" />

                    <div className="flex items-center justify-between gap-1 z-10">
                        <div className="p-1.5 rounded-lg bg-rose-100 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 shrink-0">
                            <AlertTriangle className="w-4 h-4" />
                        </div>
                        <Link
                            href="/vendor/billing/bills"
                            className="p-1.5 rounded-lg bg-white/80 dark:bg-zinc-800/80 text-rose-700 dark:text-rose-300 hover:text-rose-800 dark:hover:text-rose-200 hover:bg-white dark:hover:bg-zinc-800 transition-colors shadow-2xs shrink-0 border border-rose-200/60 dark:border-rose-800/60"
                            title="View Overdue Bills"
                        >
                            <SquareArrowOutUpRight className="w-3.5 h-3.5" />
                        </Link>
                    </div>

                    <div className="z-10 mt-2">
                        <p className="text-[10px] sm:text-[11px] font-bold text-rose-900 dark:text-rose-300 uppercase tracking-wider">
                            Overdue Bills
                        </p>
                        <div className="flex items-baseline gap-1 mt-0.5">
                            <p className="text-xl sm:text-2xl font-black font-mono text-rose-955 dark:text-rose-50">
                                {billingSummary?.overdue_bills_count ?? 0}
                            </p>
                        </div>
                        <p className="text-[10px] sm:text-[11px] text-rose-700 dark:text-rose-300/80 mt-0.5 truncate font-medium">
                            {(billingSummary?.overdue_bills_count ?? 0) > 0 ? 'Needs payment' : 'All clear'}
                        </p>
                    </div>
                </div>
            </div>
        </Deferred>
    );
}
