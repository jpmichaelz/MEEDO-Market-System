import React from 'react';
import { AlertCircle, CheckCircle2, Clock, Layers, Plus, Wrench } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { MaintenanceCounts, MaintenanceStall } from '@/types';

interface MaintenanceHeaderProps {
    counts: MaintenanceCounts;
    rentedStalls: MaintenanceStall[];
    currentStatusFilter: string;
    onStatusFilterChange: (status: string) => void;
    onOpenCreateModal: () => void;
}

export const MaintenanceHeader: React.FC<MaintenanceHeaderProps> = ({
    counts,
    rentedStalls,
    currentStatusFilter,
    onStatusFilterChange,
    onOpenCreateModal,
}) => {
    return (
        <div className="rounded-2xl sm:rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-gradient-to-b from-slate-50/80 via-white to-slate-50/80 dark:from-[#111827] dark:via-[#0e1422] dark:to-[#111827] shadow-xs p-3.5 sm:p-5 transition-colors duration-300">
            {/* Top Banner */}
            <div className="bg-gradient-to-r from-blue-50 via-indigo-50/60 to-slate-50 dark:from-blue-950/40 dark:via-indigo-950/30 dark:to-slate-900/40 border border-blue-200/70 dark:border-blue-800/40 rounded-xl sm:rounded-2xl p-3.5 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5">
                <div className="flex items-start sm:items-center gap-3">
                    <div className="p-2 sm:p-2.5 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20 shrink-0">
                        <Wrench className="w-5 h-5 sm:w-6 sm:h-6" />
                    </div>
                    <div className="min-w-0 flex-1">
                        <h1 className="text-base sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                            Stall Maintenance & Issues
                        </h1>
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                            Report stall problems, attach photos, and track repair status.
                        </p>
                    </div>
                </div>

                <Button
                    onClick={onOpenCreateModal}
                    disabled={rentedStalls.length === 0}
                    className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 active:scale-98 text-white font-semibold rounded-xl shadow-sm shadow-blue-500/20 px-4 py-2.5 h-10 sm:h-10 text-xs sm:text-sm transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <Plus className="w-4 h-4" />
                    <span>Report New Issue</span>
                </Button>
            </div>

            {/* No Active Stall Notice */}
            {rentedStalls.length === 0 && (
                <div className="mt-3 rounded-xl border border-amber-200 dark:border-amber-800/60 bg-amber-50/80 dark:bg-amber-950/20 p-3 text-amber-800 dark:text-amber-300 flex items-start gap-2 text-xs">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                    <div>
                        <span className="font-bold">No Active Stall: </span>
                        You currently have no active stall rental. You can file maintenance tickets once your stall is active.
                    </div>
                </div>
            )}

            {/* Summary Metrics Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3 mt-3 sm:mt-4">
                {/* Total Tickets */}
                <button
                    type="button"
                    onClick={() => onStatusFilterChange('all')}
                    className={`p-3 sm:p-4 rounded-xl sm:rounded-2xl border text-left transition-all duration-200 flex flex-col justify-between cursor-pointer ${
                        currentStatusFilter === 'all'
                            ? 'bg-blue-50/90 dark:bg-blue-950/40 border-blue-500 ring-2 ring-blue-500/20 shadow-xs'
                            : 'bg-white dark:bg-[#161B26] border-slate-200/80 dark:border-slate-800 hover:border-slate-300'
                    }`}
                >
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                            Total
                        </span>
                        <div className="p-1 sm:p-1.5 rounded-lg bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400">
                            <Layers className="w-3.5 h-3.5" />
                        </div>
                    </div>
                    <div className="mt-1.5 sm:mt-2">
                        <h2 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white">
                            {counts.total}
                        </h2>
                        <span className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 truncate block">
                            All logged
                        </span>
                    </div>
                </button>

                {/* Pending Review */}
                <button
                    type="button"
                    onClick={() => onStatusFilterChange('pending')}
                    className={`p-3 sm:p-4 rounded-xl sm:rounded-2xl border text-left transition-all duration-200 flex flex-col justify-between cursor-pointer ${
                        currentStatusFilter === 'pending'
                            ? 'bg-amber-50/90 dark:bg-amber-950/40 border-amber-500 ring-2 ring-amber-500/20 shadow-xs'
                            : 'bg-white dark:bg-[#161B26] border-slate-200/80 dark:border-slate-800 hover:border-amber-300'
                    }`}
                >
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                            Pending
                        </span>
                        <div className="p-1 sm:p-1.5 rounded-lg bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400">
                            <Clock className="w-3.5 h-3.5" />
                        </div>
                    </div>
                    <div className="mt-1.5 sm:mt-2">
                        <h2 className="text-lg sm:text-2xl font-black text-amber-600 dark:text-amber-400">
                            {counts.pending}
                        </h2>
                        <span className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 truncate block">
                            Awaiting review
                        </span>
                    </div>
                </button>

                {/* Under Repair */}
                <button
                    type="button"
                    onClick={() => onStatusFilterChange('in_progress')}
                    className={`p-3 sm:p-4 rounded-xl sm:rounded-2xl border text-left transition-all duration-200 flex flex-col justify-between cursor-pointer ${
                        currentStatusFilter === 'in_progress'
                            ? 'bg-blue-50/90 dark:bg-blue-950/40 border-blue-500 ring-2 ring-blue-500/20 shadow-xs'
                            : 'bg-white dark:bg-[#161B26] border-slate-200/80 dark:border-slate-800 hover:border-blue-300'
                    }`}
                >
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                            In Progress
                        </span>
                        <div className="p-1 sm:p-1.5 rounded-lg bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400">
                            <Wrench className="w-3.5 h-3.5" />
                        </div>
                    </div>
                    <div className="mt-1.5 sm:mt-2">
                        <h2 className="text-lg sm:text-2xl font-black text-blue-600 dark:text-blue-400">
                            {counts.in_progress}
                        </h2>
                        <span className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 truncate block">
                            Technician active
                        </span>
                    </div>
                </button>

                {/* Resolved */}
                <button
                    type="button"
                    onClick={() => onStatusFilterChange('resolved')}
                    className={`p-3 sm:p-4 rounded-xl sm:rounded-2xl border text-left transition-all duration-200 flex flex-col justify-between cursor-pointer ${
                        currentStatusFilter === 'resolved'
                            ? 'bg-emerald-50/90 dark:bg-emerald-950/40 border-emerald-500 ring-2 ring-emerald-500/20 shadow-xs'
                            : 'bg-white dark:bg-[#161B26] border-slate-200/80 dark:border-slate-800 hover:border-emerald-300'
                    }`}
                >
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                            Resolved
                        </span>
                        <div className="p-1 sm:p-1.5 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                        </div>
                    </div>
                    <div className="mt-1.5 sm:mt-2">
                        <h2 className="text-lg sm:text-2xl font-black text-emerald-600 dark:text-emerald-400">
                            {counts.resolved}
                        </h2>
                        <span className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 truncate block">
                            Completed
                        </span>
                    </div>
                </button>
            </div>
        </div>
    );
};
