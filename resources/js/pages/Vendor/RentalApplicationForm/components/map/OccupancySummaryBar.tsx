import type { Stall } from '../../types';

interface OccupancySummaryBarProps {
    stalls: Stall[];
    occupiedStalls: string[];
    activeStatusFilter: string | null;
    setActiveStatusFilter: (status: string | null) => void;
}

export default function OccupancySummaryBar({
    stalls,
    occupiedStalls,
    activeStatusFilter,
    setActiveStatusFilter,
}: OccupancySummaryBarProps) {
    const totalCount = stalls.length;
    const occupiedSet = new Set(occupiedStalls);

    // Count by status
    const counts = stalls.reduce(
        (acc, stall) => {
            const isOccupied =
                (stall.svg_cell_id && occupiedSet.has(stall.svg_cell_id)) ||
                stall.status === 'occupied';
            if (isOccupied) {
                acc.occupied++;
            } else if (stall.status === 'maintenance') {
                acc.maintenance++;
            } else if (stall.status === 'reserved') {
                acc.reserved++;
            } else {
                acc.available++;
            }
            return acc;
        },
        { available: 0, occupied: 0, reserved: 0, maintenance: 0 },
    );

    const occupancyRate =
        totalCount > 0 ? Math.round((counts.occupied / totalCount) * 100) : 0;

    const handleFilterToggle = (status: string) => {
        setActiveStatusFilter(activeStatusFilter === status ? null : status);
    };

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 bg-slate-50 dark:bg-gray-800/60 rounded-xl border border-gray-200 dark:border-gray-700/60 mb-3 transition-all">
            {/* KPI Badges */}
            <div className="flex flex-wrap items-center gap-2">
                <button
                    type="button"
                    onClick={() => handleFilterToggle('available')}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 border ${
                        activeStatusFilter === 'available'
                            ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm scale-105'
                            : 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/40'
                    }`}
                >
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span>Available:</span>
                    <span className="font-bold text-sm">{counts.available}</span>
                </button>

                <button
                    type="button"
                    onClick={() => handleFilterToggle('occupied')}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 border ${
                        activeStatusFilter === 'occupied'
                            ? 'bg-red-600 text-white border-red-700 shadow-sm scale-105'
                            : 'bg-red-50 text-red-800 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800/60 hover:bg-red-100 dark:hover:bg-red-900/40'
                    }`}
                >
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                    <span>Occupied:</span>
                    <span className="font-bold text-sm">{counts.occupied}</span>
                </button>

                <button
                    type="button"
                    onClick={() => handleFilterToggle('reserved')}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 border ${
                        activeStatusFilter === 'reserved'
                            ? 'bg-amber-600 text-white border-amber-700 shadow-sm scale-105'
                            : 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60 hover:bg-amber-100 dark:hover:bg-amber-900/40'
                    }`}
                >
                    <span className="w-2 h-2 rounded-full bg-amber-500" />
                    <span>Reserved:</span>
                    <span className="font-bold text-sm">{counts.reserved}</span>
                </button>

                <button
                    type="button"
                    onClick={() => handleFilterToggle('maintenance')}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 border ${
                        activeStatusFilter === 'maintenance'
                            ? 'bg-gray-700 text-white border-gray-800 shadow-sm scale-105'
                            : 'bg-gray-100 text-gray-800 border-gray-300 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700 hover:bg-gray-200 dark:hover:bg-gray-700'
                    }`}
                >
                    <span className="w-2 h-2 rounded-full bg-gray-500" />
                    <span>Maintenance:</span>
                    <span className="font-bold text-sm">{counts.maintenance}</span>
                </button>

                {activeStatusFilter && (
                    <button
                        type="button"
                        onClick={() => setActiveStatusFilter(null)}
                        className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-medium px-2 py-1"
                    >
                        Clear Filter
                    </button>
                )}
            </div>

            {/* Occupancy Rate Pill */}
            <div className="flex items-center gap-2 bg-white dark:bg-gray-900 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 shadow-xs">
                <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                    Occupancy Rate:
                </span>
                <div className="flex items-center gap-1.5">
                    <div className="w-16 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-blue-600 dark:bg-blue-500 transition-all duration-500 rounded-full"
                            style={{ width: `${occupancyRate}%` }}
                        />
                    </div>
                    <span className="text-xs font-bold text-gray-900 dark:text-white">
                        {occupancyRate}%
                    </span>
                </div>
            </div>
        </div>
    );
}
