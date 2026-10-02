import { AlertTriangle, CheckCircle2, Sparkles, Store } from 'lucide-react';

import { normalizePaymentStatus } from '@/consts/color';
import type { ActiveStall } from './types';

interface PaymentHistoryStatsProps {
    active_stalls: ActiveStall[];
}

export default function PaymentHistoryStats({
    active_stalls = [],
}: PaymentHistoryStatsProps) {
    const total = active_stalls.length;

    let advanceCount = 0;
    let settledCount = 0;
    let actionRequiredCount = 0;

    active_stalls.forEach((stall) => {
        const isAdv =
            stall.is_advance ||
            stall.isAdvance ||
            stall.payment_status === 'advance' ||
            stall.status === 'advance';

        if (isAdv) {
            advanceCount++;
            return;
        }

        const normalized = normalizePaymentStatus(stall.payment_status);
        if (normalized === 'completed') {
            settledCount++;
        } else {
            actionRequiredCount++;
        }
    });

    return (
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 mb-3 sm:mb-4">
            {/* 1. Total Rentals */}
            <div className="relative bg-blue-100/60 dark:bg-blue-950/40 p-2.5 sm:p-3 rounded-xl border border-blue-300/90 dark:border-blue-800/80 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)] hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 overflow-hidden group flex flex-col justify-between">
                <div className="absolute top-0 left-0 right-0 h-1 bg-blue-600 rounded-t-xl" />
                <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-blue-950 dark:text-blue-200 truncate">
                        Active Rentals
                    </span>
                    <div className="p-1 sm:p-1.5 rounded-lg bg-blue-200/80 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 border border-blue-300/70 dark:border-blue-800/50 shadow-2xs shrink-0">
                        <Store className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                </div>
                <div className="mt-2 flex items-baseline justify-between gap-1">
                    <p className="text-lg sm:text-xl font-black font-mono text-blue-950 dark:text-white">
                        {total}
                    </p>
                    <span className="text-[10px] sm:text-[11px] font-semibold text-blue-800 dark:text-blue-300">
                        Units / Stalls
                    </span>
                </div>
            </div>

            {/* 2. Paid in Advance */}
            <div className="relative bg-indigo-100/60 dark:bg-indigo-950/40 p-2.5 sm:p-3 rounded-xl border border-indigo-300/90 dark:border-indigo-800/80 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)] hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 overflow-hidden group flex flex-col justify-between">
                <div className="absolute top-0 left-0 right-0 h-1 bg-indigo-600 rounded-t-xl" />
                <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-indigo-950 dark:text-indigo-200 truncate">
                        Paid in Advance
                    </span>
                    <div className="p-1 sm:p-1.5 rounded-lg bg-indigo-200/80 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 border border-indigo-300/70 dark:border-indigo-800/50 shadow-2xs shrink-0">
                        <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                </div>
                <div className="mt-2 flex items-baseline justify-between gap-1">
                    <p className="text-lg sm:text-xl font-black font-mono text-indigo-950 dark:text-indigo-100">
                        {advanceCount}
                    </p>
                    <span className="text-[10px] sm:text-[11px] font-semibold text-indigo-800 dark:text-indigo-300">
                        Covered ahead
                    </span>
                </div>
            </div>

            {/* 3. Fully Settled */}
            <div className="relative bg-emerald-100/60 dark:bg-emerald-950/40 p-2.5 sm:p-3 rounded-xl border border-emerald-300/90 dark:border-emerald-800/80 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)] hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 overflow-hidden group flex flex-col justify-between">
                <div className="absolute top-0 left-0 right-0 h-1 bg-emerald-500 rounded-t-xl" />
                <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-emerald-950 dark:text-emerald-200 truncate">
                        Fully Settled
                    </span>
                    <div className="p-1 sm:p-1.5 rounded-lg bg-emerald-200/80 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300/70 dark:border-emerald-800/60 shadow-2xs shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                </div>
                <div className="mt-2 flex items-baseline justify-between gap-1">
                    <p className="text-lg sm:text-xl font-black font-mono text-emerald-950 dark:text-emerald-100">
                        {settledCount}
                    </p>
                    <span className="text-[10px] sm:text-[11px] font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Up to date
                    </span>
                </div>
            </div>

            {/* 4. Action Required (Pending / Partial / Overdue) */}
            <div
                className={`relative ${
                    actionRequiredCount > 0
                        ? 'bg-rose-100/60 dark:bg-rose-950/40 border-rose-300/90 dark:border-rose-900/70'
                        : 'bg-amber-100/60 dark:bg-amber-950/40 border-amber-300/90 dark:border-amber-800/80'
                } p-2.5 sm:p-3 rounded-xl border shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)] hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 overflow-hidden group flex flex-col justify-between`}
            >
                <div
                    className={`absolute top-0 left-0 right-0 h-1 ${
                        actionRequiredCount > 0 ? 'bg-rose-500' : 'bg-amber-500'
                    } rounded-t-xl`}
                />
                <div className="flex items-center justify-between gap-2">
                    <span
                        className={`text-[11px] sm:text-xs font-bold uppercase tracking-wider ${
                            actionRequiredCount > 0
                                ? 'text-rose-950 dark:text-rose-200'
                                : 'text-amber-950 dark:text-amber-200'
                        } truncate`}
                    >
                        {actionRequiredCount > 0 ? 'Dues Pending' : 'All Clear'}
                    </span>
                    <div
                        className={`p-1 sm:p-1.5 rounded-lg ${
                            actionRequiredCount > 0
                                ? 'bg-rose-200/80 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300 border border-rose-300/70 dark:border-rose-900/50'
                                : 'bg-amber-200/80 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300 border border-amber-300/70 dark:border-amber-800/50'
                        } shadow-2xs shrink-0`}
                    >
                        <AlertTriangle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                </div>
                <div className="mt-2 flex items-baseline justify-between gap-1">
                    <p
                        className={`text-lg sm:text-xl font-black font-mono ${
                            actionRequiredCount > 0
                                ? 'text-rose-950 dark:text-white'
                                : 'text-amber-950 dark:text-amber-100'
                        }`}
                    >
                        {actionRequiredCount}
                    </p>
                    <span
                        className={`text-[10px] sm:text-[11px] font-semibold ${
                            actionRequiredCount > 0
                                ? 'text-rose-800 dark:text-rose-300'
                                : 'text-amber-800 dark:text-amber-400'
                        }`}
                    >
                        {actionRequiredCount > 0
                            ? 'Requires attention'
                            : 'Zero overdue'}
                    </span>
                </div>
            </div>
        </div>
    );
}
