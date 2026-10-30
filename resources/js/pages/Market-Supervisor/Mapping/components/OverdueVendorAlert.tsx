import { AlertTriangle, ArrowRight, ChevronRight, X } from 'lucide-react';
import { memo } from 'react';

interface OverdueVendorAlertProps {
    currentCount: number;
    otherCount: number;
    otherEstablishmentName?: string;
    otherEstablishmentKey?: string;
    isActive: boolean;
    onToggleCurrent: () => void;
    onSwitchToOther?: (establishmentKey: string) => void;
}

function OverdueVendorAlert({
    currentCount,
    otherCount,
    otherEstablishmentName,
    otherEstablishmentKey,
    isActive,
    onToggleCurrent,
    onSwitchToOther,
}: OverdueVendorAlertProps) {
    const totalCount = currentCount + otherCount;
    if (totalCount <= 0) {
        return null;
    }

    // Case 1: Current establishment has overdue stalls
    if (currentCount > 0) {
        return (
            <div className="absolute top-28 sm:top-20 left-2 sm:left-4 z-30 flex flex-col gap-1.5 select-none max-w-[280px] sm:max-w-xs">
                <button
                    type="button"
                    onClick={onToggleCurrent}
                    className={`group flex items-center gap-2 px-3 py-2 rounded-2xl shadow-xl backdrop-blur-xl border transition-all duration-200 cursor-pointer text-left w-full ${
                        isActive
                            ? 'bg-rose-600 text-white border-rose-700 shadow-rose-500/25 scale-[1.02] ring-2 ring-rose-500/50'
                            : 'bg-white/95 dark:bg-slate-900/95 text-slate-900 dark:text-slate-100 border-rose-200 dark:border-rose-900/60 hover:border-rose-400 dark:hover:border-rose-700 hover:shadow-2xl'
                    }`}
                    title={
                        isActive
                            ? 'Click to reset filter and show all stalls'
                            : 'Click to auto-locate and inspect overdue vendor'
                    }
                >
                    <div
                        className={`flex items-center justify-center w-7 h-7 rounded-xl shrink-0 transition-colors ${
                            isActive
                                ? 'bg-white/20 text-white'
                                : 'bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400'
                        }`}
                    >
                        <AlertTriangle className="w-4 h-4" />
                    </div>

                    <div className="flex flex-col pr-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse shrink-0" />
                            <span className="text-xs font-bold leading-tight tracking-tight truncate">
                                {currentCount} Overdue Vendor{currentCount > 1 ? 's' : ''}
                            </span>
                        </div>
                        <span
                            className={`text-[10px] leading-tight truncate transition-colors ${
                                isActive
                                    ? 'text-rose-100'
                                    : 'text-slate-500 dark:text-slate-400 group-hover:text-rose-600 dark:group-hover:text-rose-400'
                            }`}
                        >
                            {isActive ? 'Filtered · Click to show all' : 'Click to locate on map'}
                        </span>
                    </div>

                    <div
                        className={`ml-auto flex items-center justify-center w-5 h-5 rounded-lg shrink-0 transition-transform ${
                            isActive
                                ? 'bg-white/20 text-white hover:bg-white/30'
                                : 'text-slate-400 group-hover:text-rose-600 group-hover:translate-x-0.5'
                        }`}
                    >
                        {isActive ? (
                            <X className="w-3.5 h-3.5" />
                        ) : (
                            <ChevronRight className="w-3.5 h-3.5" />
                        )}
                    </div>
                </button>

                {/* Sub-badge indicating overdue stalls exist in another facility */}
                {otherCount > 0 && otherEstablishmentKey && onSwitchToOther && (
                    <button
                        type="button"
                        onClick={() => onSwitchToOther(otherEstablishmentKey)}
                        className="self-start flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[10.5px] font-semibold bg-amber-50/95 dark:bg-amber-950/90 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-700/80 hover:bg-amber-100 dark:hover:bg-amber-900/90 shadow-sm transition-all cursor-pointer backdrop-blur-md"
                        title={`Switch to ${otherEstablishmentName || 'other facility'} to view ${otherCount} overdue stall${otherCount > 1 ? 's' : ''}`}
                    >
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse shrink-0" />
                        <span>+{otherCount} in {otherEstablishmentName}</span>
                        <ArrowRight className="w-3 h-3 text-amber-700 dark:text-amber-300 ml-0.5" />
                    </button>
                )}
            </div>
        );
    }

    // Case 2: Current facility has 0, but another facility has overdue stalls
    return (
        <div className="absolute top-28 sm:top-20 left-2 sm:left-4 z-30 flex items-center gap-1.5 select-none max-w-[280px] sm:max-w-xs">
            <button
                type="button"
                onClick={() =>
                    otherEstablishmentKey &&
                    onSwitchToOther &&
                    onSwitchToOther(otherEstablishmentKey)
                }
                className="group flex items-center gap-2 px-3 py-2 rounded-2xl shadow-xl backdrop-blur-xl border border-amber-300 dark:border-amber-800/80 bg-white/95 dark:bg-slate-900/95 text-slate-900 dark:text-slate-100 hover:border-amber-500 dark:hover:border-amber-600 hover:shadow-2xl transition-all duration-200 cursor-pointer text-left w-full"
                title={`Switch map to ${otherEstablishmentName} and locate overdue vendor`}
            >
                <div className="flex items-center justify-center w-7 h-7 rounded-xl shrink-0 bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400">
                    <AlertTriangle className="w-4 h-4" />
                </div>

                <div className="flex flex-col pr-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse shrink-0" />
                        <span className="text-xs font-bold leading-tight tracking-tight text-amber-950 dark:text-amber-200 truncate">
                            {otherCount} Overdue in {otherEstablishmentName}
                        </span>
                    </div>
                    <span className="text-[10px] leading-tight text-slate-500 dark:text-slate-400 group-hover:text-amber-700 dark:group-hover:text-amber-300 truncate transition-colors">
                        Click to switch map & locate
                    </span>
                </div>

                <div className="ml-auto flex items-center justify-center w-5 h-5 rounded-lg shrink-0 text-amber-600 dark:text-amber-400 group-hover:translate-x-0.5 transition-transform">
                    <ArrowRight className="w-3.5 h-3.5" />
                </div>
            </button>
        </div>
    );
}

export default memo(OverdueVendorAlert);
