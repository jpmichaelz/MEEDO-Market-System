import { AlertCircle, Calendar, CheckCircle2, Clock, Wallet } from 'lucide-react';
import React from 'react';

import { formatCurrency, formatFilipinoDate } from '../utils';

interface LedgerStatusBannerProps {
    isFullyPaid: boolean;
    isOverdue: boolean;
    isDueSoon: boolean;
    isUpcoming: boolean;
    currentBalance: number;
    dueDate?: string | null;
    daysUntilDue?: number | null;
}

export default function LedgerStatusBanner({
    isFullyPaid,
    isOverdue,
    isDueSoon,
    isUpcoming,
    currentBalance,
    dueDate,
    daysUntilDue,
}: LedgerStatusBannerProps) {
    if (isFullyPaid) {
        return (
            <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-emerald-100/90 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700/80 text-emerald-950 dark:text-emerald-100 shadow-md shadow-emerald-600/5 print:hidden">
                <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-emerald-200 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200 shrink-0 border border-emerald-300 dark:border-emerald-700 shadow-2xs">
                    <CheckCircle2 className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-xs sm:text-sm font-bold text-emerald-950 dark:text-emerald-100">
                        Rent is Fully Paid for this Month
                    </p>
                    <p className="text-[11px] sm:text-xs text-emerald-800 dark:text-emerald-300 mt-0.5">
                        All dues for this billing period are settled with ₱0.00
                        outstanding balance. The next monthly rental bill will be
                        generated in the upcoming billing cycle.
                    </p>
                </div>
            </div>
        );
    }

    if (isOverdue) {
        return (
            <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-rose-100/90 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-700/80 text-rose-950 dark:text-rose-100 shadow-md shadow-rose-600/5 print:hidden">
                <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-rose-200 dark:bg-rose-900 text-rose-800 dark:text-rose-200 shrink-0 border border-rose-300 dark:border-rose-700 shadow-2xs">
                    <AlertCircle className="w-5 h-5 text-rose-700 dark:text-rose-300" />
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-xs sm:text-sm font-bold text-rose-950 dark:text-rose-100">
                        Overdue Rent: {formatCurrency(currentBalance, 'PHP')}
                    </p>
                    <p className="text-[11px] sm:text-xs text-rose-800 dark:text-rose-300 mt-0.5">
                        Payment was due on {formatFilipinoDate(dueDate)}. Please
                        settle payment immediately.
                    </p>
                </div>
            </div>
        );
    }

    if (isDueSoon) {
        return (
            <div className="flex items-center justify-between gap-3.5 p-4 rounded-2xl bg-amber-100/90 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-700/80 text-amber-950 dark:text-amber-100 shadow-md shadow-amber-600/5 print:hidden">
                <div className="flex items-center gap-3 min-w-0">
                    <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-amber-200 dark:bg-amber-900 text-amber-800 dark:text-amber-200 shrink-0 border border-amber-300 dark:border-amber-700 shadow-2xs">
                        <Clock className="w-5 h-5 text-amber-700 dark:text-amber-300 animate-pulse" />
                    </div>
                    <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-amber-950 dark:text-amber-100 flex items-center gap-2">
                            <span>
                                Rent Due Soon:{' '}
                                {formatCurrency(currentBalance, 'PHP')}
                            </span>
                        </p>
                        <p className="text-[11px] sm:text-xs text-amber-800 dark:text-amber-300 mt-0.5">
                            Due date is on {formatFilipinoDate(dueDate)}.
                            Approaching deadline countdown is active.
                        </p>
                    </div>
                </div>
                <div className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-200/90 dark:bg-amber-900/80 border border-amber-300 dark:border-amber-600 text-amber-950 dark:text-amber-100 shadow-xs">
                    <Clock className="w-3.5 h-3.5 text-amber-700 dark:text-amber-300" />
                    <span className="text-xs font-black tracking-tight">
                        {daysUntilDue === 0
                            ? 'Due Today'
                            : `${daysUntilDue} ${daysUntilDue === 1 ? 'Day' : 'Days'} Left`}
                    </span>
                </div>
            </div>
        );
    }

    if (isUpcoming) {
        return (
            <div className="flex items-center justify-between gap-3.5 p-4 rounded-2xl bg-sky-100/90 dark:bg-sky-950/60 border border-sky-300 dark:border-sky-700/80 text-sky-950 dark:text-sky-100 shadow-md shadow-sky-600/5 print:hidden">
                <div className="flex items-center gap-3 min-w-0">
                    <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-sky-200 dark:bg-sky-900 text-sky-800 dark:text-sky-200 shrink-0 border border-sky-300 dark:border-sky-700 shadow-2xs">
                        <Calendar className="w-5 h-5 text-sky-700 dark:text-sky-300" />
                    </div>
                    <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-sky-950 dark:text-sky-100 flex items-center gap-2">
                            <span>
                                Upcoming Rental Bill:{' '}
                                {formatCurrency(currentBalance, 'PHP')}
                            </span>
                        </p>
                        <p className="text-[11px] sm:text-xs text-sky-800 dark:text-sky-300 mt-0.5">
                            Next billing cycle payment is due on{' '}
                            {formatFilipinoDate(dueDate)}. Account is current
                            and in good standing.
                        </p>
                    </div>
                </div>
                {daysUntilDue !== undefined && daysUntilDue !== null && (
                    <div className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-200/90 dark:bg-sky-900/80 border border-sky-300 dark:border-sky-600 text-sky-950 dark:text-sky-100 shadow-xs">
                        <Calendar className="w-3.5 h-3.5 text-sky-700 dark:text-sky-300" />
                        <span className="text-xs font-bold">
                            In {daysUntilDue} Days
                        </span>
                    </div>
                )}
            </div>
        );
    }

    if (currentBalance > 0) {
        return (
            <div className="flex items-center gap-3.5 p-4 rounded-2xl bg-amber-100/90 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-700/80 text-amber-950 dark:text-amber-100 shadow-md shadow-amber-600/5 print:hidden">
                <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-amber-200 dark:bg-amber-900 text-amber-800 dark:text-amber-200 shrink-0 border border-amber-300 dark:border-amber-700 shadow-2xs">
                    <Wallet className="w-5 h-5 text-amber-700 dark:text-amber-300" />
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-xs sm:text-sm font-bold text-amber-950 dark:text-amber-100">
                        Outstanding Rent Due:{' '}
                        {formatCurrency(currentBalance, 'PHP')}
                    </p>
                    <p className="text-[11px] sm:text-xs text-amber-800 dark:text-amber-300 mt-0.5">
                        Remaining balance is pending collection.
                    </p>
                </div>
            </div>
        );
    }

    return null;
}
