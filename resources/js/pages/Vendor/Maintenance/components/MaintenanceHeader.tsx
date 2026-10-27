import {
    AlertCircle,
    CheckCircle2,
    Clock,
    Layers,
    Plus,
    Wrench,
} from 'lucide-react';
import React from 'react';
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
        <div className="rounded-xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111622] shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.10)] p-3 sm:p-4 space-y-3 transition-colors duration-300">
            {/* Top Banner */}
            <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white rounded-xl p-3.5 sm:p-4 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.10)] border border-blue-500/30 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5 relative overflow-hidden">
                <div className="flex items-start sm:items-center gap-3 relative z-10">
                    <div className="p-2 sm:p-2.5 rounded-xl bg-white/15 backdrop-blur-md text-white border border-white/20 shadow-xs shrink-0">
                        <Wrench className="w-5 h-5 sm:w-6 sm:h-6" />
                    </div>
                    <div className="min-w-0 flex-1">
                        <h1 className="text-base sm:text-xl font-bold text-white tracking-tight">
                            Stall Repairs & Problems
                        </h1>
                        <p className="text-xs text-blue-100/90 mt-0.5 leading-snug">
                            Report stall problems, attach photos, and track
                            repair status.
                        </p>
                    </div>
                </div>

                <Button
                    onClick={onOpenCreateModal}
                    disabled={rentedStalls.length === 0}
                    className="w-full sm:w-auto bg-white hover:bg-blue-50 active:scale-98 text-blue-700 font-bold rounded-xl shadow-xs px-4 py-2.5 h-10 text-xs sm:text-sm transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed relative z-10"
                >
                    <Plus className="w-4 h-4" />
                    <span>Report Stall Problem</span>
                </Button>
            </div>

            {/* No Active Stall Notice */}
            {rentedStalls.length === 0 && (
                <div className="rounded-xl border border-amber-300/80 dark:border-amber-800/60 bg-amber-100/60 dark:bg-amber-950/30 p-3 text-amber-900 dark:text-amber-200 flex items-start gap-2 text-xs shadow-xs">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                    <div>
                        <span className="font-bold">No Active Stall: </span>
                        You currently have no active stall rental. You can file
                        maintenance tickets once your stall is active.
                    </div>
                </div>
            )}

            {/* Summary Metrics Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3">
                {/* Total Tickets */}
                <button
                    type="button"
                    onClick={() => onStatusFilterChange('all')}
                    className={`p-2.5 sm:p-3 rounded-xl border text-left transition-all duration-200 flex flex-col justify-between cursor-pointer shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)] hover:-translate-y-0.5 ${
                        currentStatusFilter === 'all'
                            ? 'bg-blue-100/90 dark:bg-blue-950/60 border-blue-500 ring-2 ring-blue-500/20'
                            : 'bg-blue-100/60 dark:bg-blue-950/40 border-blue-300/90 dark:border-blue-900/60 hover:border-blue-400'
                    }`}
                >
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-blue-950 dark:text-blue-200">
                            Total
                        </span>
                        <div className="p-1 sm:p-1.5 rounded-lg bg-blue-200/80 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 border border-blue-300/70 dark:border-blue-800/50 shadow-2xs">
                            <Layers className="w-3.5 h-3.5" />
                        </div>
                    </div>
                    <div className="mt-1.5 sm:mt-2">
                        <h2 className="text-lg sm:text-2xl font-black font-mono text-blue-950 dark:text-white">
                            {counts.total}
                        </h2>
                        <span className="text-[10px] sm:text-[11px] font-semibold text-blue-800 dark:text-blue-300 truncate block">
                            All logged
                        </span>
                    </div>
                </button>

                {/* Pending Review */}
                <button
                    type="button"
                    onClick={() => onStatusFilterChange('pending')}
                    className={`p-2.5 sm:p-3 rounded-xl border text-left transition-all duration-200 flex flex-col justify-between cursor-pointer shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)] hover:-translate-y-0.5 ${
                        currentStatusFilter === 'pending'
                            ? 'bg-amber-100/90 dark:bg-amber-950/60 border-amber-500 ring-2 ring-amber-500/20'
                            : 'bg-amber-100/60 dark:bg-amber-950/40 border-amber-300/90 dark:border-amber-900/60 hover:border-amber-400'
                    }`}
                >
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-amber-950 dark:text-amber-200">
                            Pending
                        </span>
                        <div className="p-1 sm:p-1.5 rounded-lg bg-amber-200/80 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300 border border-amber-300/70 dark:border-amber-800/50 shadow-2xs">
                            <Clock className="w-3.5 h-3.5" />
                        </div>
                    </div>
                    <div className="mt-1.5 sm:mt-2">
                        <h2 className="text-lg sm:text-2xl font-black font-mono text-amber-950 dark:text-amber-100">
                            {counts.pending}
                        </h2>
                        <span className="text-[10px] sm:text-[11px] font-semibold text-amber-800 dark:text-amber-400 truncate block">
                            Awaiting review
                        </span>
                    </div>
                </button>

                {/* Under Repair */}
                <button
                    type="button"
                    onClick={() => onStatusFilterChange('in_progress')}
                    className={`p-2.5 sm:p-3 rounded-xl border text-left transition-all duration-200 flex flex-col justify-between cursor-pointer shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)] hover:-translate-y-0.5 ${
                        currentStatusFilter === 'in_progress'
                            ? 'bg-indigo-100/90 dark:bg-indigo-950/60 border-indigo-500 ring-2 ring-indigo-500/20'
                            : 'bg-indigo-100/60 dark:bg-indigo-950/40 border-indigo-300/90 dark:border-indigo-900/60 hover:border-indigo-400'
                    }`}
                >
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-indigo-950 dark:text-indigo-200">
                            In Progress
                        </span>
                        <div className="p-1 sm:p-1.5 rounded-lg bg-indigo-200/80 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 border border-indigo-300/70 dark:border-indigo-800/50 shadow-2xs">
                            <Wrench className="w-3.5 h-3.5" />
                        </div>
                    </div>
                    <div className="mt-1.5 sm:mt-2">
                        <h2 className="text-lg sm:text-2xl font-black font-mono text-indigo-950 dark:text-indigo-100">
                            {counts.in_progress}
                        </h2>
                        <span className="text-[10px] sm:text-[11px] font-semibold text-indigo-800 dark:text-indigo-300 truncate block">
                            Technician active
                        </span>
                    </div>
                </button>

                {/* Resolved */}
                <button
                    type="button"
                    onClick={() => onStatusFilterChange('resolved')}
                    className={`p-2.5 sm:p-3 rounded-xl border text-left transition-all duration-200 flex flex-col justify-between cursor-pointer shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)] hover:-translate-y-0.5 ${
                        currentStatusFilter === 'resolved'
                            ? 'bg-emerald-100/90 dark:bg-emerald-950/60 border-emerald-500 ring-2 ring-emerald-500/20'
                            : 'bg-emerald-100/60 dark:bg-emerald-950/40 border-emerald-300/90 dark:border-emerald-900/60 hover:border-emerald-400'
                    }`}
                >
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-emerald-950 dark:text-emerald-200">
                            Resolved
                        </span>
                        <div className="p-1 sm:p-1.5 rounded-lg bg-emerald-200/80 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300/70 dark:border-emerald-800/50 shadow-2xs">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                        </div>
                    </div>
                    <div className="mt-1.5 sm:mt-2">
                        <h2 className="text-lg sm:text-2xl font-black font-mono text-emerald-950 dark:text-emerald-100">
                            {counts.resolved}
                        </h2>
                        <span className="text-[10px] sm:text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 truncate block">
                            Completed
                        </span>
                    </div>
                </button>
            </div>
        </div>
    );
};
