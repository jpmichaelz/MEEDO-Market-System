import { Link } from '@inertiajs/react';
import { FileText, Receipt, Store, Wrench } from 'lucide-react';
import React from 'react';
import { route } from 'ziggy-js';

interface QuickActionsGridProps {
    currentStatus: string;
    isApproved: boolean;
}

export default function QuickActionsGrid({ currentStatus, isApproved }: QuickActionsGridProps) {
    return (
        <div className="hidden md:block bg-slate-50 dark:bg-zinc-900 p-4 sm:p-5.5 rounded-2xl shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)] border border-slate-300/80 dark:border-zinc-800 transition-colors duration-300">
            <div className="flex flex-col items-center justify-center text-center mb-4">
                <h2 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm tracking-tight">
                    Quick Actions
                </h2>
                <span className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">
                    Fast navigation shortcuts
                </span>
            </div>

            <div className="flex flex-wrap justify-center items-center gap-3 sm:gap-3.5">
                {currentStatus === 'approved_without_application' && (
                    <Link
                        href="/vendor/rental-application"
                        className="flex items-center gap-3 p-3.5 bg-indigo-50/50 dark:bg-indigo-950/20 rounded-xl border border-indigo-200 dark:border-indigo-800/70 hover:bg-indigo-100/70 dark:hover:bg-indigo-950/40 hover:border-indigo-400 shadow-2xs hover:shadow-xs hover:-translate-y-0.5 transition-all duration-200 cursor-pointer group w-full sm:w-56"
                    >
                        <div className="p-2 bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 rounded-lg shrink-0 group-hover:scale-105 transition-transform shadow-2xs border border-indigo-200/60 dark:border-indigo-800/50">
                            <Store className="h-4 w-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="font-bold text-slate-900 dark:text-white text-xs truncate">
                                Apply for Stall
                            </p>
                            <p className="text-[10px] text-slate-500 dark:text-zinc-400 truncate font-medium">
                                Start application
                            </p>
                        </div>
                    </Link>
                )}
                {isApproved && (
                    <Link
                        href="/vendor/billing"
                        className="flex items-center gap-3 p-3.5 bg-blue-50/50 dark:bg-blue-950/20 rounded-xl border border-blue-200 dark:border-blue-800/70 hover:bg-blue-100/70 dark:hover:bg-blue-950/40 hover:border-blue-400 shadow-2xs hover:shadow-xs hover:-translate-y-0.5 transition-all duration-200 cursor-pointer group w-full sm:w-56"
                    >
                        <div className="p-2 bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 rounded-lg shrink-0 group-hover:scale-105 transition-transform shadow-2xs border border-blue-200/60 dark:border-blue-800/50">
                            <Receipt className="h-4 w-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="font-bold text-slate-900 dark:text-white text-xs truncate">
                                Bills & Payments
                            </p>
                            <p className="text-[10px] text-slate-500 dark:text-zinc-400 truncate font-medium">
                                View active invoices
                            </p>
                        </div>
                    </Link>
                )}
                {isApproved && (
                    <Link
                        href={route('vendor.payment-history.index')}
                        className="flex items-center gap-3 p-3.5 bg-emerald-50/50 dark:bg-emerald-950/20 rounded-xl border border-emerald-200 dark:border-emerald-800/70 hover:bg-emerald-100/70 dark:hover:bg-emerald-950/40 hover:border-emerald-400 shadow-2xs hover:shadow-xs hover:-translate-y-0.5 transition-all duration-200 cursor-pointer group w-full sm:w-56"
                    >
                        <div className="p-2 bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 rounded-lg shrink-0 group-hover:scale-105 transition-transform shadow-2xs border border-emerald-200/60 dark:border-emerald-800/50">
                            <Receipt className="h-4 w-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="font-bold text-slate-900 dark:text-white text-xs truncate">
                                Payment History
                            </p>
                            <p className="text-[10px] text-slate-500 dark:text-zinc-400 truncate font-medium">
                                View billing records
                            </p>
                        </div>
                    </Link>
                )}
                <Link
                    href={route('vendor.mystall.index')}
                    className="flex items-center gap-3 p-3.5 bg-purple-50/50 dark:bg-purple-950/20 rounded-xl border border-purple-200 dark:border-purple-800/70 hover:bg-purple-100/70 dark:hover:bg-purple-950/40 hover:border-purple-400 shadow-2xs hover:shadow-xs hover:-translate-y-0.5 transition-all duration-200 cursor-pointer group w-full sm:w-56"
                >
                    <div className="p-2 bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-400 rounded-lg shrink-0 group-hover:scale-105 transition-transform shadow-2xs border border-purple-200/60 dark:border-purple-800/50">
                        <Store className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="font-bold text-slate-900 dark:text-white text-xs truncate">
                            My Stall
                        </p>
                        <p className="text-[10px] text-slate-500 dark:text-zinc-400 truncate font-medium">
                            Stall workspace
                        </p>
                    </div>
                </Link>
                {isApproved && (
                    <Link
                        href="/vendor/maintenance-tickets"
                        className="flex items-center gap-3 p-3.5 bg-amber-50/50 dark:bg-amber-950/20 rounded-xl border border-amber-200 dark:border-amber-800/70 hover:bg-amber-100/70 dark:hover:bg-amber-950/40 hover:border-amber-400 shadow-2xs hover:shadow-xs hover:-translate-y-0.5 transition-all duration-200 cursor-pointer group w-full sm:w-56"
                    >
                        <div className="p-2 bg-amber-100 dark:bg-amber-900/50 text-amber-600 dark:text-amber-400 rounded-lg shrink-0 group-hover:scale-105 transition-transform shadow-2xs border border-amber-200/60 dark:border-amber-800/50">
                            <Wrench className="h-4 w-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="font-bold text-slate-900 dark:text-white text-xs truncate">
                                Stall Repairs
                            </p>
                            <p className="text-[10px] text-slate-500 dark:text-zinc-400 truncate font-medium">
                                Report stall problems
                            </p>
                        </div>
                    </Link>
                )}
                {isApproved && (
                    <Link
                        href="/vendor/documents"
                        className="flex items-center gap-3 p-3.5 bg-blue-50/50 dark:bg-blue-950/20 rounded-xl border border-blue-200 dark:border-blue-800/70 hover:bg-blue-100/70 dark:hover:bg-blue-950/40 hover:border-blue-400 shadow-2xs hover:shadow-xs hover:-translate-y-0.5 transition-all duration-200 cursor-pointer group w-full sm:w-56"
                    >
                        <div className="p-2 bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 rounded-lg shrink-0 group-hover:scale-105 transition-transform shadow-2xs border border-blue-200/60 dark:border-blue-800/50">
                            <FileText className="h-4 w-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="font-bold text-slate-900 dark:text-white text-xs truncate">
                                My Documents
                            </p>
                            <p className="text-[10px] text-slate-500 dark:text-zinc-400 truncate font-medium">
                                View submitted LOI
                            </p>
                        </div>
                    </Link>
                )}
            </div>
        </div>
    );
}
