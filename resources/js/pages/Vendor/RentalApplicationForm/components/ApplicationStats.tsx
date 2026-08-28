import { CheckCircle2, Clock, Layers, XCircle } from 'lucide-react';

import type { Application } from '../types';

interface ApplicationStatsProps {
    applications: Application[];
}

export default function ApplicationStats({
    applications,
}: ApplicationStatsProps) {
    const total = applications.length;
    const pending = applications.filter(
        (app: Application) => (app.status || '').toLowerCase() === 'pending',
    ).length;
    const approved = applications.filter(
        (app: Application) => (app.status || '').toLowerCase() === 'approved',
    ).length;
    const rejected = applications.filter((app: Application) =>
        ['rejected', 'cancelled', 'canceled'].includes(
            (app.status || '').toLowerCase(),
        ),
    ).length;

    return (
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
            {/* Total Applications */}
            <div className="relative bg-white dark:bg-[#111622] p-3.5 sm:p-4.5 rounded-xl sm:rounded-2xl border border-blue-200/90 dark:border-blue-900/60 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden group flex flex-col justify-between">
                <div className="absolute top-0 left-0 right-0 h-1 bg-blue-600 rounded-t-xl sm:rounded-t-2xl" />
                <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-blue-900 dark:text-blue-200 truncate">
                        Total Applications
                    </span>
                    <div className="p-1.5 sm:p-2 rounded-xl bg-blue-50 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/50 shadow-2xs shrink-0">
                        <Layers className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                    </div>
                </div>
                <div className="mt-3 flex items-baseline justify-between gap-1">
                    <p className="text-xl sm:text-2xl font-black font-mono text-slate-900 dark:text-white">
                        {total}
                    </p>
                    <span className="text-[10px] sm:text-[11px] font-semibold text-blue-700 dark:text-blue-300">
                        Submissions
                    </span>
                </div>
            </div>

            {/* Pending Review */}
            <div className="relative bg-white dark:bg-[#111622] p-3.5 sm:p-4.5 rounded-xl sm:rounded-2xl border border-amber-200/90 dark:border-amber-900/60 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden group flex flex-col justify-between">
                <div className="absolute top-0 left-0 right-0 h-1 bg-amber-500 rounded-t-xl sm:rounded-t-2xl" />
                <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-amber-900 dark:text-amber-200 truncate">
                        Pending Review
                    </span>
                    <div className="p-1.5 sm:p-2 rounded-xl bg-amber-50 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-900/50 shadow-2xs shrink-0">
                        <Clock className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                    </div>
                </div>
                <div className="mt-3 flex items-baseline justify-between gap-1">
                    <p className="text-xl sm:text-2xl font-black font-mono text-amber-950 dark:text-amber-100">
                        {pending}
                    </p>
                    <span className="text-[10px] sm:text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                        Awaiting review
                    </span>
                </div>
            </div>

            {/* Approved Leases - Klaro Green Theme */}
            <div className="relative bg-white dark:bg-[#111622] p-3.5 sm:p-4.5 rounded-xl sm:rounded-2xl border border-emerald-300/90 dark:border-emerald-800/80 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden group flex flex-col justify-between">
                <div className="absolute top-0 left-0 right-0 h-1 bg-emerald-500 rounded-t-xl sm:rounded-t-2xl" />
                <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-emerald-900 dark:text-emerald-200 truncate">
                        Approved Leases
                    </span>
                    <div className="p-1.5 sm:p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60 shadow-2xs shrink-0">
                        <CheckCircle2 className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                    </div>
                </div>
                <div className="mt-3 flex items-baseline justify-between gap-1">
                    <p className="text-xl sm:text-2xl font-black font-mono text-emerald-950 dark:text-emerald-100">
                        {approved}
                    </p>
                    <span className="text-[10px] sm:text-[11px] font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Approved
                    </span>
                </div>
            </div>

            {/* Rejected / Closed */}
            <div className="relative bg-white dark:bg-[#111622] p-3.5 sm:p-4.5 rounded-xl sm:rounded-2xl border border-rose-200/90 dark:border-rose-900/60 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden group flex flex-col justify-between">
                <div className="absolute top-0 left-0 right-0 h-1 bg-rose-500 rounded-t-xl sm:rounded-t-2xl" />
                <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-rose-900 dark:text-rose-200 truncate">
                        Rejected / Closed
                    </span>
                    <div className="p-1.5 sm:p-2 rounded-xl bg-rose-50 dark:bg-rose-950/70 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/50 shadow-2xs shrink-0">
                        <XCircle className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                    </div>
                </div>
                <div className="mt-3 flex items-baseline justify-between gap-1">
                    <p className="text-xl sm:text-2xl font-black font-mono text-rose-950 dark:text-rose-100">
                        {rejected}
                    </p>
                    <span className="text-[10px] sm:text-[11px] font-semibold text-rose-700 dark:text-rose-400">
                        Declined
                    </span>
                </div>
            </div>
        </div>
    );
}
