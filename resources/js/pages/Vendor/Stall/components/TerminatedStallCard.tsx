import React from 'react';
import {
    Building2,
    Calendar,
    CheckCircle2,
    Info,
    MapPin,
} from 'lucide-react';
import {
    formatRentalRate,
    formatTerminationReason,
} from '../handlers/MyStallHandlers';
import type { StallDetails } from '../handlers/type';

interface TerminatedStallCardProps {
    stall: StallDetails;
}

export const TerminatedStallCard: React.FC<TerminatedStallCardProps> = ({
    stall,
}) => {
    return (
        <div className="relative border border-rose-200/80 dark:border-rose-900/50 bg-rose-50/40 dark:bg-rose-950/20 rounded-xl sm:rounded-2xl p-3.5 sm:p-5 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.10)] overflow-hidden space-y-3 sm:space-y-4">
            {/* Status Badge sticking to Top-Right Corner */}
            <div className="absolute top-0 right-0 z-10">
                <span className="inline-flex items-center px-3 py-1 rounded-bl-xl text-xs font-bold border-b border-l shadow-2xs bg-rose-100 text-rose-950 border-rose-300 dark:bg-rose-950/90 dark:text-rose-200 dark:border-rose-800">
                    Closed Lease
                </span>
            </div>

            {/* Header Row */}
            <div className="flex items-start justify-between gap-2 pt-0.5">
                <div className="min-w-0 pr-24 sm:pr-28 space-y-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                        <h3 className="font-black text-slate-900 dark:text-white text-base sm:text-lg tracking-tight">
                            Stall #{stall.stall_number || stall.stall_id}
                        </h3>
                        <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-white/80 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 border border-slate-200/90 dark:border-zinc-700 shadow-2xs">
                            ID: {stall.stall_id}
                        </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-zinc-400 flex items-center gap-1.5 flex-wrap">
                        <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate max-w-[140px] sm:max-w-none">
                            {stall.establishment || 'Public Market'}
                        </span>
                        {stall.location && (
                            <>
                                <span>•</span>
                                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                <span className="truncate max-w-[140px] sm:max-w-none">
                                    {stall.location}
                                </span>
                            </>
                        )}
                    </p>
                </div>
            </div>

            {/* Termination Reason & Audit Banner */}
            <div className="p-3 rounded-xl bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200/80 dark:border-rose-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div className="flex items-start gap-2 text-rose-950 dark:text-rose-200">
                    <Info
                        size={15}
                        className="text-rose-600 dark:text-rose-400 shrink-0 mt-0.5"
                    />
                    <div>
                        <span className="font-bold text-rose-900 dark:text-rose-300">
                            Reason for Ending Lease:{' '}
                        </span>
                        <span className="font-semibold text-rose-800 dark:text-rose-200">
                            {formatTerminationReason(stall.termination_reason)}
                        </span>
                        {stall.termination_notes && (
                            <p className="text-[11px] text-rose-700/90 dark:text-rose-300/80 mt-0.5 italic">
                                "{stall.termination_notes}"
                            </p>
                        )}
                    </div>
                </div>

                {stall.terminated_at && (
                    <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] text-rose-800 dark:text-rose-200 bg-rose-100 dark:bg-rose-900/60 border border-rose-300/60 dark:border-rose-800/60 px-2 py-0.5 rounded-md font-medium shrink-0 self-start sm:self-auto">
                        <Calendar size={11} />
                        <span>Closed on {stall.terminated_at}</span>
                    </div>
                )}
            </div>

            {/* Flattened Historical Details Metric Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3 p-2.5 sm:p-3 rounded-xl bg-white/80 dark:bg-zinc-900/60 border border-rose-200/60 dark:border-rose-900/40 text-xs shadow-2xs">
                <div>
                    <span className="text-[9px] sm:text-[10px] text-slate-500 dark:text-zinc-400 block font-bold uppercase tracking-wider mb-0.5 truncate">
                        Previous Monthly Rent
                    </span>
                    <span className="font-black text-slate-900 dark:text-white font-mono text-xs sm:text-base truncate block">
                        {formatRentalRate(stall.rental_rate)}
                    </span>
                </div>

                <div className="border-l border-slate-200/60 dark:border-zinc-700/50 pl-2.5 sm:pl-3">
                    <span className="text-[9px] sm:text-[10px] text-slate-500 dark:text-zinc-400 block font-bold uppercase tracking-wider mb-0.5 truncate">
                        Lease Period
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white text-[11px] sm:text-sm font-mono truncate block">
                        {stall.start_date} – {stall.end_date}
                    </span>
                </div>

                <div className="col-span-2 sm:col-span-1 border-t sm:border-t-0 sm:border-l border-slate-200/60 dark:border-zinc-700/50 pt-2 sm:pt-0 sm:pl-3">
                    <span className="text-[9px] sm:text-[10px] text-slate-500 dark:text-zinc-400 block font-bold uppercase tracking-wider mb-0.5">
                        Contract Status
                    </span>
                    <span className="font-bold text-slate-700 dark:text-zinc-300 text-xs flex items-center gap-1.5 mt-0.5">
                        <CheckCircle2
                            size={13}
                            className="text-rose-600 dark:text-rose-400 shrink-0"
                        />
                        Archived in System
                    </span>
                </div>
            </div>
        </div>
    );
};
