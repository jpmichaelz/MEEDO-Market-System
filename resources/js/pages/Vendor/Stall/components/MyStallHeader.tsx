import React from 'react';
import {
    AlertCircle,
    Calendar,
    CheckCircle2,
    PhilippinePeso,
    ShieldAlert,
    Store,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface MyStallHeaderProps {
    totalActiveStalls: number;
    totalMonthlyRent: number;
    totalOutstandingBalance: number;
    isKickOverall: boolean;
}

export const MyStallHeader: React.FC<MyStallHeaderProps> = ({
    totalActiveStalls,
    totalMonthlyRent,
    totalOutstandingBalance,
    isKickOverall,
}) => {
    return (
        <div className="rounded-xl sm:rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm sm:shadow-[0_4px_16px_rgba(0,0,0,0.06)] p-3.5 sm:p-5 space-y-3.5 sm:space-y-4 transition-colors duration-300">
            {/* Header Title & Badges */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-100 dark:border-zinc-800">
                <div className="min-w-0">
                    <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-900/50 shadow-2xs shrink-0">
                            <Store className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        </div>
                        <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight truncate">
                            My Stall Workspace
                        </h1>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 mt-1 font-medium">
                        Overview of active stall rentals, lease terms, maintenance requests, and digital payment QR passes.
                    </p>
                </div>

                {totalActiveStalls > 0 && (
                    <Badge className="bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800 font-bold px-3 py-1 text-xs shadow-2xs self-start sm:self-auto rounded-full shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400 animate-pulse mr-1.5" />
                        {totalActiveStalls} <span className="hidden sm:inline">Active</span>{' '}
                        {totalActiveStalls === 1 ? 'Stall' : 'Stalls'}
                    </Badge>
                )}
            </div>

            {/* Summary Metrics Grid */}
            <div className="grid grid-cols-3 gap-2 sm:gap-3.5">
                {/* Active Stalls Metric */}
                <div className="relative bg-blue-300/35 hover:bg-blue-300/50 dark:bg-blue-950/40 dark:hover:bg-blue-900/40 border border-blue-400 dark:border-blue-700/60 p-2.5 sm:p-4 rounded-xl sm:rounded-2xl shadow-sm sm:shadow-[0_4px_16px_rgba(0,0,0,0.06)] hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col justify-between min-h-[76px] sm:min-h-[100px]">
                    <div className="absolute top-0 left-0 right-0 h-1 sm:h-1.5 bg-blue-600 rounded-t-xl sm:rounded-t-2xl" />
                    <div className="flex items-center justify-between gap-1 sm:gap-2">
                        <span className="text-[9px] xs:text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-blue-950 dark:text-blue-200 truncate">
                            <span className="sm:hidden">Active</span>
                            <span className="hidden sm:inline">Active Leases</span>
                        </span>
                        <div className="p-1 sm:p-1.5 rounded-lg bg-blue-200/80 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 border border-blue-300/70 dark:border-blue-800/60 shadow-2xs shrink-0">
                            <Store className="w-3 h-3 sm:w-4 sm:h-4" />
                        </div>
                    </div>
                    <div className="mt-1 sm:mt-2 flex items-baseline justify-between gap-1">
                        <h2 className="text-sm xs:text-base sm:text-2xl font-black font-mono text-slate-900 dark:text-white tracking-tight">
                            {totalActiveStalls}
                        </h2>
                    </div>
                    <p className="hidden sm:flex text-[11px] text-blue-800 dark:text-blue-300 mt-1.5 items-center gap-1.5 font-medium truncate">
                        <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        {totalActiveStalls === 1
                            ? '1 active stall assigned'
                            : `${totalActiveStalls} active stalls assigned`}
                    </p>
                </div>

                {/* Total Monthly Rent Metric */}
                <div className="relative bg-emerald-300/35 hover:bg-emerald-300/50 dark:bg-emerald-950/40 dark:hover:bg-emerald-900/40 border border-emerald-400 dark:border-emerald-700/60 p-2.5 sm:p-4 rounded-xl sm:rounded-2xl shadow-sm sm:shadow-[0_4px_16px_rgba(0,0,0,0.06)] hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col justify-between min-h-[76px] sm:min-h-[100px]">
                    <div className="absolute top-0 left-0 right-0 h-1 sm:h-1.5 bg-emerald-600 rounded-t-xl sm:rounded-t-2xl" />
                    <div className="flex items-center justify-between gap-1 sm:gap-2">
                        <span className="text-[9px] xs:text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-emerald-950 dark:text-emerald-200 truncate">
                            <span className="sm:hidden">Rent</span>
                            <span className="hidden sm:inline">Total Monthly Rent</span>
                        </span>
                        <div className="p-1 sm:p-1.5 rounded-lg bg-emerald-200/80 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300/70 dark:border-emerald-800/60 shadow-2xs shrink-0">
                            <PhilippinePeso className="w-3 h-3 sm:w-4 sm:h-4" />
                        </div>
                    </div>
                    <div className="mt-1 sm:mt-2 flex items-baseline justify-between gap-1">
                        <h2 className="text-xs xs:text-sm sm:text-2xl font-black font-mono text-slate-900 dark:text-white tracking-tight truncate">
                            ₱
                            {totalMonthlyRent.toLocaleString(undefined, {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                            })}
                        </h2>
                    </div>
                    <p className="hidden sm:flex text-[11px] text-emerald-800 dark:text-emerald-300 mt-1.5 items-center gap-1.5 font-medium truncate">
                        <Calendar className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        Cumulative monthly lease commitment
                    </p>
                </div>

                {/* Outstanding Balance Metric */}
                <div
                    className={`relative ${
                        isKickOverall
                            ? 'bg-rose-300/35 hover:bg-rose-300/50 dark:bg-rose-950/40 dark:hover:bg-rose-900/40 border-rose-400 dark:border-rose-700/60'
                            : totalOutstandingBalance > 0
                              ? 'bg-amber-300/35 hover:bg-amber-300/50 dark:bg-amber-950/40 dark:hover:bg-amber-900/40 border-amber-400 dark:border-amber-700/60'
                              : 'bg-slate-200/60 hover:bg-slate-200/80 dark:bg-zinc-800/60 dark:hover:bg-zinc-800/80 border-slate-300/80 dark:border-zinc-700/60'
                    } p-2.5 sm:p-4 rounded-xl sm:rounded-2xl border shadow-sm sm:shadow-[0_4px_16px_rgba(0,0,0,0.06)] hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 overflow-hidden flex flex-col justify-between min-h-[76px] sm:min-h-[100px]`}
                >
                    <div
                        className={`absolute top-0 left-0 right-0 h-1 sm:h-1.5 ${
                            isKickOverall
                                ? 'bg-rose-600'
                                : totalOutstandingBalance > 0
                                  ? 'bg-amber-500'
                                  : 'bg-slate-400 dark:bg-zinc-600'
                        } rounded-t-xl sm:rounded-t-2xl`}
                    />
                    <div className="flex items-center justify-between gap-1 sm:gap-2">
                        <span
                            className={`text-[9px] xs:text-[10px] sm:text-[11px] font-bold uppercase tracking-wider ${
                                isKickOverall
                                    ? 'text-rose-950 dark:text-rose-200'
                                    : totalOutstandingBalance > 0
                                      ? 'text-amber-950 dark:text-amber-200'
                                      : 'text-slate-800 dark:text-slate-200'
                            } truncate`}
                        >
                            <span className="sm:hidden">Balance</span>
                            <span className="hidden sm:inline">Outstanding Balance</span>
                        </span>
                        <div
                            className={`p-1 sm:p-1.5 rounded-lg ${
                                isKickOverall
                                    ? 'bg-rose-200/90 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300 border border-rose-300/80 dark:border-rose-800/60'
                                    : totalOutstandingBalance > 0
                                      ? 'bg-amber-200/80 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300 border border-amber-300/70 dark:border-amber-800/50'
                                      : 'bg-slate-300/70 dark:bg-zinc-700/60 text-slate-700 dark:text-slate-300 border border-slate-400/60 dark:border-zinc-600/60'
                            } shadow-2xs shrink-0`}
                        >
                            {isKickOverall ? (
                                <ShieldAlert className="w-3 h-3 sm:w-4 sm:h-4 text-rose-700 dark:text-rose-300" />
                            ) : totalOutstandingBalance > 0 ? (
                                <AlertCircle className="w-3 h-3 sm:w-4 sm:h-4 text-amber-700 dark:text-amber-300" />
                            ) : (
                                <CheckCircle2 className="w-3 h-3 sm:w-4 sm:h-4 text-emerald-600 dark:text-emerald-400" />
                            )}
                        </div>
                    </div>
                    <div className="mt-1 sm:mt-2 flex items-baseline justify-between gap-1">
                        <h2
                            className={`text-xs xs:text-sm sm:text-2xl font-black font-mono tracking-tight truncate ${
                                isKickOverall
                                    ? 'text-rose-950 dark:text-rose-300'
                                    : totalOutstandingBalance > 0
                                      ? 'text-amber-950 dark:text-amber-300'
                                      : 'text-slate-900 dark:text-white'
                            }`}
                        >
                            ₱
                            {totalOutstandingBalance.toLocaleString(undefined, {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                            })}
                        </h2>
                    </div>
                    <p
                        className={`hidden sm:flex text-[11px] mt-1.5 items-center gap-1.5 font-medium truncate ${
                            isKickOverall
                                ? 'text-rose-800 dark:text-rose-400'
                                : totalOutstandingBalance > 0
                                  ? 'text-amber-800 dark:text-amber-400'
                                  : 'text-slate-600 dark:text-slate-400'
                        }`}
                    >
                        {isKickOverall ? (
                            <>
                                <ShieldAlert className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                                3+ Months Overdue • Kick Notice
                            </>
                        ) : totalOutstandingBalance > 0 ? (
                            <>
                                <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                                Pending balance across stalls
                            </>
                        ) : (
                            <>
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                All stall rental fees up to date
                            </>
                        )}
                    </p>
                </div>
            </div>
        </div>
    );
};
