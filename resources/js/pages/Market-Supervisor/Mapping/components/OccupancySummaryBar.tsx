import { memo, useMemo } from 'react';
import type { Stall } from '../types';

interface OccupancySummaryBarProps {
    stalls: Stall[];
    occupiedStalls: string[];
    activeStatusFilter: string | null;
    setActiveStatusFilter: (status: string | null) => void;
    currentEstablishment?: string;
    selectedSectionId?: number | null;
}

function OccupancySummaryBar({
    stalls,
    occupiedStalls,
    activeStatusFilter,
    setActiveStatusFilter,
    currentEstablishment,
    selectedSectionId,
}: OccupancySummaryBarProps) {
    const effectiveEstablishment =
        !currentEstablishment || currentEstablishment === 'all'
            ? 'public_gymnasium'
            : currentEstablishment;

    // Filter to strictly include only ASSIGNED stalls belonging to the currently viewed establishment
    const assignedStalls = useMemo(() => {
        return stalls.filter((stall) => {
            // Must have a valid stall_number (registered/assigned stall in the system)
            const isAssigned = Boolean(
                stall.stall_number && stall.stall_number.trim().length > 0,
            );
            // Must match the current establishment
            const matchesEstablishment =
                stall.establishment === effectiveEstablishment;
            // Must match selected section if filtered (sections are strictly for public_market)
            const matchesSection =
                effectiveEstablishment !== 'public_market' ||
                !selectedSectionId ||
                stall.section_id === selectedSectionId;

            return isAssigned && matchesEstablishment && matchesSection;
        });
    }, [stalls, effectiveEstablishment, selectedSectionId]);

    const totalCount = assignedStalls.length;

    // Memoize status counts calculation strictly for assigned stalls
    const counts = useMemo(() => {
        const occupiedSet = new Set(occupiedStalls);
        return assignedStalls.reduce(
            (acc, stall) => {
                const isOverdue = stall.status === 'missed_payments';
                const isOccupied =
                    stall.status === 'occupied' ||
                    occupiedSet.has(stall.svg_cell_id);

                if (isOverdue) {
                    acc.missed_payments++;
                    acc.occupied++;
                } else if (isOccupied) {
                    acc.occupied++;
                } else if (stall.status === 'maintenance') {
                    acc.maintenance++;
                } else if (stall.status === 'reserved') {
                    acc.reserved++;
                } else if (stall.status === 'available') {
                    acc.available++;
                }
                return acc;
            },
            { available: 0, occupied: 0, reserved: 0, maintenance: 0, missed_payments: 0 },
        );
    }, [assignedStalls, occupiedStalls]);

    const occupancyRate =
        totalCount > 0 ? Math.round((counts.occupied / totalCount) * 100) : 0;

    const handleFilterToggle = (status: string) => {
        setActiveStatusFilter(activeStatusFilter === status ? null : status);
    };

    return (
        <div className="hidden md:flex absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-2xl shadow-xl border border-slate-200/90 dark:border-slate-800 transition-all duration-300 items-center gap-1.5 sm:gap-2 max-w-[95vw] sm:max-w-[90vw] overflow-x-auto select-none">
            {/* Total Assigned Stalls Badge */}
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200 border border-gray-300 dark:border-gray-600 shrink-0">
                <span>{totalCount} Stalls</span>
            </div>

            {/* Status Filter Pills */}
            <button
                onClick={() => handleFilterToggle('available')}
                className={`flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-semibold transition-all duration-200 border cursor-pointer shrink-0 ${
                    activeStatusFilter === 'available'
                        ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs scale-102'
                        : 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/80 hover:bg-emerald-100 dark:hover:bg-emerald-900/50'
                }`}
                title="Filter available assigned stalls"
            >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Available:</span>
                <span className="font-bold">{counts.available}</span>
            </button>

            <button
                onClick={() => handleFilterToggle('occupied')}
                className={`flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-semibold transition-all duration-200 border cursor-pointer shrink-0 ${
                    activeStatusFilter === 'occupied'
                        ? 'bg-red-600 text-white border-red-700 shadow-xs scale-102'
                        : 'bg-red-50 text-red-800 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800/80 hover:bg-red-100 dark:hover:bg-red-900/50'
                }`}
                title="Filter occupied assigned stalls"
            >
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                <span>Occupied:</span>
                <span className="font-bold">{counts.occupied}</span>
            </button>

            {counts.missed_payments > 0 && (
                <button
                    onClick={() => handleFilterToggle('missed_payments')}
                    className={`flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-semibold transition-all duration-200 border cursor-pointer shrink-0 ${
                        activeStatusFilter === 'missed_payments'
                            ? 'bg-amber-700 text-white border-amber-800 shadow-xs scale-102'
                            : 'bg-amber-50 text-amber-900 border-amber-300 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-700 hover:bg-amber-100 dark:hover:bg-amber-900/60'
                    }`}
                    title="Filter stalls with missed/overdue payments"
                >
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-600 animate-pulse" />
                    <span>Delinquent:</span>
                    <span className="font-bold">{counts.missed_payments}</span>
                </button>
            )}

            <button
                onClick={() => handleFilterToggle('reserved')}
                className={`flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-semibold transition-all duration-200 border cursor-pointer shrink-0 ${
                    activeStatusFilter === 'reserved'
                        ? 'bg-amber-600 text-white border-amber-700 shadow-xs scale-102'
                        : 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/80 hover:bg-amber-100 dark:hover:bg-amber-900/50'
                }`}
                title="Filter reserved assigned stalls"
            >
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                <span>Reserved:</span>
                <span className="font-bold">{counts.reserved}</span>
            </button>

            <button
                onClick={() => handleFilterToggle('maintenance')}
                className={`flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-semibold transition-all duration-200 border cursor-pointer shrink-0 ${
                    activeStatusFilter === 'maintenance'
                        ? 'bg-gray-700 text-white border-gray-800 shadow-xs scale-102'
                        : 'bg-gray-100 text-gray-800 border-gray-300 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
                title="Filter maintenance assigned stalls"
            >
                <span className="w-1.5 h-1.5 rounded-full bg-gray-500" />
                <span>Maintenance:</span>
                <span className="font-bold">{counts.maintenance}</span>
            </button>

            {activeStatusFilter && (
                <button
                    onClick={() => setActiveStatusFilter(null)}
                    className="text-[11px] text-blue-600 dark:text-blue-400 hover:underline font-bold px-1.5 shrink-0 cursor-pointer"
                >
                    Clear
                </button>
            )}

            {/* Occupancy Rate Bar */}
            <div className="hidden sm:flex items-center gap-1.5 bg-gray-50 dark:bg-gray-800 px-2 py-0.5 rounded-md border border-gray-200 dark:border-gray-700 shrink-0">
                <span className="text-[10px] font-medium text-gray-500 dark:text-gray-400">
                    Rate:
                </span>
                <div className="flex items-center gap-1">
                    <div className="w-10 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-blue-600 dark:bg-blue-500 transition-all duration-500 rounded-full"
                            style={{ width: `${occupancyRate}%` }}
                        />
                    </div>
                    <span className="text-[11px] font-bold text-gray-900 dark:text-white">
                        {occupancyRate}%
                    </span>
                </div>
            </div>
        </div>
    );
}

export default memo(OccupancySummaryBar);
