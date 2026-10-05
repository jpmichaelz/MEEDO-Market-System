import React from 'react';
import type { Stall } from '../../types';
import type { SelectedStallDisplayProps } from './types';

interface ExtendedSelectedStallDisplayProps extends SelectedStallDisplayProps {
    stallDetails?: Stall | null;
}

const SelectedStallDisplay: React.FC<ExtendedSelectedStallDisplayProps> = ({
    selectedStall,
    stallDetails,
}) => {
    if (!selectedStall) {
        return (
            <div className="bg-amber-50/90 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/60 rounded-xl p-3.5 flex items-center gap-2.5">
                <span className="text-xs font-bold text-amber-800 dark:text-amber-300">
                    ⚠️ No stall selected yet. Please return to Step 1 and choose a stall.
                </span>
            </div>
        );
    }

    const stallNum = stallDetails?.stall_number || selectedStall;
    const estName = stallDetails?.establishment
        ? stallDetails.establishment
              .replace(/_/g, ' ')
              .replace(/\b\w/g, (l) => l.toUpperCase())
        : undefined;

    return (
        <div className="bg-gradient-to-r from-emerald-50/80 via-emerald-50/40 to-white dark:from-emerald-950/30 dark:via-emerald-950/20 dark:to-[#111622] border border-emerald-200/80 dark:border-emerald-800/60 rounded-xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs transition-all">
            <div className="flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm shadow-emerald-500/20">
                    <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2.5}
                            d="M5 13l4 4L19 7"
                        />
                    </svg>
                </div>
                <div className="flex flex-col min-w-0">
                    <div className="flex items-center gap-2">
                        <span className="text-sm sm:text-base font-black text-emerald-950 dark:text-emerald-100 truncate">
                            Stall {stallNum}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-600 text-white shadow-2xs">
                            Chosen Stall
                        </span>
                    </div>
                    {estName && (
                        <span className="text-xs text-emerald-700 dark:text-emerald-400 truncate font-medium">
                            {estName}
                            {stallDetails?.section_name && ` • ${stallDetails.section_name}`}
                        </span>
                    )}
                </div>
            </div>

            {stallDetails?.rental_rate !== undefined && (
                <div className="flex items-center gap-2 self-end sm:self-auto bg-white/95 dark:bg-gray-900/90 px-3.5 py-1.5 rounded-xl border border-emerald-200/80 dark:border-emerald-800/60 shadow-2xs">
                    <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                        Monthly Rent:
                    </span>
                    <span className="text-sm sm:text-base font-black text-emerald-600 dark:text-emerald-400">
                        ₱{Number(stallDetails.rental_rate).toLocaleString('en-PH', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                        })}
                    </span>
                </div>
            )}
        </div>
    );
};

export default SelectedStallDisplay;
