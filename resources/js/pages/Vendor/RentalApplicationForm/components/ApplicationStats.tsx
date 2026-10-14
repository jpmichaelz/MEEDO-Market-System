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
        <div className="grid grid-cols-4 gap-1.5 sm:gap-3 lg:gap-4">
            {/* Total Applications */}
            <div className="relative bg-blue-100/60 dark:bg-blue-950/40 p-2 sm:p-3 rounded-xl border border-blue-300/90 dark:border-blue-800/80 shadow-xs sm:shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col justify-between min-h-[58px] sm:min-h-[88px]">
                <div className="absolute top-0 left-0 right-0 h-0.5 sm:h-1 bg-blue-600 rounded-t-xl" />
                <div className="flex items-center justify-between gap-1 sm:gap-2">
                    <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-blue-950 dark:text-blue-200 truncate">
                        <span className="sm:hidden">Total</span>
                        <span className="hidden sm:inline">
                            Total Applications
                        </span>
                    </span>
                    <div className="hidden sm:flex p-1 sm:p-1.5 rounded-lg bg-blue-200/80 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 border border-blue-300/70 dark:border-blue-800/50 shadow-2xs shrink-0">
                        <Layers className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                </div>
                <div className="mt-1 sm:mt-2 flex items-baseline justify-between gap-1">
                    <p className="text-sm xs:text-base sm:text-2xl font-black font-mono text-blue-950 dark:text-white">
                        {total}
                    </p>
                    <span className="hidden sm:inline text-[10px] sm:text-[11px] font-semibold text-blue-800 dark:text-blue-300">
                        Submissions
                    </span>
                </div>
            </div>

            {/* Pending Review */}
            <div className="relative bg-amber-100/60 dark:bg-amber-950/40 p-2 sm:p-3 rounded-xl border border-amber-300/90 dark:border-amber-800/80 shadow-xs sm:shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col justify-between min-h-[58px] sm:min-h-[88px]">
                <div className="absolute top-0 left-0 right-0 h-0.5 sm:h-1 bg-amber-500 rounded-t-xl" />
                <div className="flex items-center justify-between gap-1 sm:gap-2">
                    <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-amber-950 dark:text-amber-200 truncate">
                        <span className="sm:hidden">Pending</span>
                        <span className="hidden sm:inline">Pending Review</span>
                    </span>
                    <div className="hidden sm:flex p-1 sm:p-1.5 rounded-lg bg-amber-200/80 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300 border border-amber-300/70 dark:border-amber-800/50 shadow-2xs shrink-0">
                        <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                </div>
                <div className="mt-1 sm:mt-2 flex items-baseline justify-between gap-1">
                    <p className="text-sm xs:text-base sm:text-2xl font-black font-mono text-amber-950 dark:text-amber-100">
                        {pending}
                    </p>
                    <span className="hidden sm:inline text-[10px] sm:text-[11px] font-semibold text-amber-800 dark:text-amber-400">
                        Awaiting review
                    </span>
                </div>
            </div>

            {/* Approved Leases */}
            <div className="relative bg-emerald-100/60 dark:bg-emerald-950/40 p-2 sm:p-3 rounded-xl border border-emerald-300/90 dark:border-emerald-800/80 shadow-xs sm:shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col justify-between min-h-[58px] sm:min-h-[88px]">
                <div className="absolute top-0 left-0 right-0 h-0.5 sm:h-1 bg-emerald-500 rounded-t-xl" />
                <div className="flex items-center justify-between gap-1 sm:gap-2">
                    <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-emerald-950 dark:text-emerald-200 truncate">
                        <span className="sm:hidden">Approved</span>
                        <span className="hidden sm:inline">
                            Approved Leases
                        </span>
                    </span>
                    <div className="hidden sm:flex p-1 sm:p-1.5 rounded-lg bg-emerald-200/80 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300/70 dark:border-emerald-800/60 shadow-2xs shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                </div>
                <div className="mt-1 sm:mt-2 flex items-baseline justify-between gap-1">
                    <p className="text-sm xs:text-base sm:text-2xl font-black font-mono text-emerald-950 dark:text-emerald-100">
                        {approved}
                    </p>
                    <span className="hidden sm:flex text-[10px] sm:text-[11px] font-bold text-emerald-800 dark:text-emerald-300 items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Approved
                    </span>
                </div>
            </div>

            {/* Rejected / Closed */}
            <div className="relative bg-rose-100/60 dark:bg-rose-950/40 p-2 sm:p-3 rounded-xl border border-rose-300/90 dark:border-rose-900/70 shadow-xs sm:shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col justify-between min-h-[58px] sm:min-h-[88px]">
                <div className="absolute top-0 left-0 right-0 h-0.5 sm:h-1 bg-rose-500 rounded-t-xl" />
                <div className="flex items-center justify-between gap-1 sm:gap-2">
                    <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-rose-950 dark:text-rose-200 truncate">
                        <span className="sm:hidden">Rejected</span>
                        <span className="hidden sm:inline">
                            Rejected / Closed
                        </span>
                    </span>
                    <div className="hidden sm:flex p-1 sm:p-1.5 rounded-lg bg-rose-200/80 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300 border border-rose-300/70 dark:border-rose-900/50 shadow-2xs shrink-0">
                        <XCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                </div>
                <div className="mt-1 sm:mt-2 flex items-baseline justify-between gap-1">
                    <p className="text-sm xs:text-base sm:text-2xl font-black font-mono text-rose-950 dark:text-rose-100">
                        {rejected}
                    </p>
                    <span className="hidden sm:inline text-[10px] sm:text-[11px] font-semibold text-rose-800 dark:text-rose-400">
                        Declined
                    </span>
                </div>
            </div>
        </div>
    );
}
