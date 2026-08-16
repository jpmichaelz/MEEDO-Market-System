import React from 'react';
import { Link } from '@inertiajs/react';
import { Receipt, Store } from 'lucide-react';
import { route } from 'ziggy-js';

interface QuickActionsGridProps {
    currentStatus: string;
    isApproved: boolean;
}

export default function QuickActionsGrid({ currentStatus, isApproved }: QuickActionsGridProps) {
    return (
        <div className="bg-white dark:bg-zinc-900 p-4 sm:p-5 rounded-2xl shadow-2xs border border-slate-200/80 dark:border-zinc-800 transition-colors duration-300">
            <div className="flex items-center justify-between mb-3">
                <h2 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm tracking-tight">
                    Quick Actions
                </h2>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
                {currentStatus === 'approved_without_application' && (
                    <Link
                        href="/vendor/rental-application"
                        className="flex items-center gap-3 p-3 bg-indigo-50/60 dark:bg-indigo-950/20 rounded-xl border border-indigo-200/60 dark:border-indigo-900/40 hover:bg-indigo-100/70 dark:hover:bg-indigo-950/40 hover:border-indigo-300 transition-all duration-200 cursor-pointer group"
                    >
                        <div className="p-2 bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 rounded-lg shrink-0 group-hover:scale-105 transition-transform">
                            <Store className="h-4 w-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="font-bold text-slate-900 dark:text-white text-xs truncate">
                                Apply for Stall
                            </p>
                            <p className="text-[10px] text-slate-500 dark:text-zinc-400 truncate">
                                Start application
                            </p>
                        </div>
                    </Link>
                )}
                {isApproved && (
                    <Link
                        href="/vendor/billing"
                        className="flex items-center gap-3 p-3 bg-blue-50/60 dark:bg-blue-950/20 rounded-xl border border-blue-200/60 dark:border-blue-900/40 hover:bg-blue-100/70 dark:hover:bg-blue-950/40 hover:border-blue-300 transition-all duration-200 cursor-pointer group"
                    >
                        <div className="p-2 bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 rounded-lg shrink-0 group-hover:scale-105 transition-transform">
                            <Receipt className="h-4 w-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="font-bold text-slate-900 dark:text-white text-xs truncate">
                                Bills & Payments
                            </p>
                            <p className="text-[10px] text-slate-500 dark:text-zinc-400 truncate">
                                View active invoices
                            </p>
                        </div>
                    </Link>
                )}
                {isApproved && (
                    <Link
                        href={route('vendor.payment-history.index')}
                        className="flex items-center gap-3 p-3 bg-emerald-50/60 dark:bg-emerald-950/20 rounded-xl border border-emerald-200/60 dark:border-emerald-900/40 hover:bg-emerald-100/70 dark:hover:bg-emerald-950/40 hover:border-emerald-300 transition-all duration-200 cursor-pointer group"
                    >
                        <div className="p-2 bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 rounded-lg shrink-0 group-hover:scale-105 transition-transform">
                            <Receipt className="h-4 w-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="font-bold text-slate-900 dark:text-white text-xs truncate">
                                Payment History
                            </p>
                            <p className="text-[10px] text-slate-500 dark:text-zinc-400 truncate">
                                View billing records
                            </p>
                        </div>
                    </Link>
                )}
                <Link
                    href={route('vendor.mystall.index')}
                    className="flex items-center gap-3 p-3 bg-purple-50/60 dark:bg-purple-950/20 rounded-xl border border-purple-200/60 dark:border-purple-900/40 hover:bg-purple-100/70 dark:hover:bg-purple-950/40 hover:border-purple-300 transition-all duration-200 cursor-pointer group"
                >
                    <div className="p-2 bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-400 rounded-lg shrink-0 group-hover:scale-105 transition-transform">
                        <Store className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="font-bold text-slate-900 dark:text-white text-xs truncate">
                            My Stall
                        </p>
                        <p className="text-[10px] text-slate-500 dark:text-zinc-400 truncate">
                            Stall workspace
                        </p>
                    </div>
                </Link>
            </div>
        </div>
    );
}
