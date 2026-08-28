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
            <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-xl p-3 flex items-center gap-2.5">
                <span className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                    ⚠️ No stall selected yet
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
        <div className="bg-emerald-50/90 dark:bg-emerald-950/30 border border-emerald-200/90 dark:border-emerald-800/60 rounded-xl p-3 sm:p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shadow-xs transition-all">
            <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                    <svg
                        className="w-4 h-4"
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
                        <span className="text-xs sm:text-sm font-bold text-emerald-950 dark:text-emerald-100 truncate">
                            Stall {stallNum}
                        </span>
                        <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-emerald-600 text-white">
                            Selected
                        </span>
                    </div>
                    {estName && (
                        <span className="text-[11px] text-emerald-700 dark:text-emerald-400 truncate">
                            {estName}
                        </span>
                    )}
                </div>
            </div>

            {stallDetails?.rental_rate !== undefined && (
                <div className="flex items-center gap-1.5 self-end sm:self-auto bg-white/80 dark:bg-gray-900/80 px-2.5 py-1 rounded-lg border border-emerald-200/80 dark:border-emerald-800/60">
                    <span className="text-[10px] uppercase font-bold text-gray-500 dark:text-gray-400">
                        Monthly:
                    </span>
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        ₱{stallDetails.rental_rate?.toLocaleString()}
                    </span>
                </div>
            )}
        </div>
    );
};

export default SelectedStallDisplay;
