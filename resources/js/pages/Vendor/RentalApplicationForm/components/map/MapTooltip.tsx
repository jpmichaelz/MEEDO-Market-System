import type { Stall } from '../../types';

interface MapTooltipProps {
    hoveredCellId: string | null;
    position: { x: number; y: number } | null;
    stall: Stall | null;
    isOccupied: boolean;
}

function formatStatus(status: string): { label: string; color: string } {
    switch (status) {
        case 'occupied':
            return { label: 'Occupied', color: 'bg-red-500 text-white' };
        case 'maintenance':
            return { label: 'Maintenance', color: 'bg-gray-500 text-white' };
        case 'reserved':
            return { label: 'Reserved', color: 'bg-amber-500 text-white' };
        case 'available':
        default:
            return { label: 'Available', color: 'bg-emerald-500 text-white' };
    }
}

export default function MapTooltip({
    hoveredCellId,
    position,
    stall,
    isOccupied,
}: MapTooltipProps) {
    if (!hoveredCellId || !position) return null;

    const effectiveStatus = isOccupied
        ? 'occupied'
        : stall?.status || 'available';
    const statusBadge = formatStatus(effectiveStatus);

    return (
        <div
            className="fixed z-50 pointer-events-none transition-all duration-100 ease-out -translate-x-1/2 -translate-y-full -mt-2"
            style={{
                left: `${position.x}px`,
                top: `${position.y}px`,
            }}
        >
            <div className="bg-slate-900/95 text-slate-100 p-3 rounded-xl shadow-2xl border border-slate-700/80 backdrop-blur-md min-w-[180px] max-w-[260px] animate-in fade-in zoom-in-95 duration-150">
                {!stall ? (
                    <div className="text-sm text-slate-300 font-medium text-center py-0.5 tracking-wide">
                        Stall {hoveredCellId}
                    </div>
                ) : (
                    <>
                        {/* Header: Stall Number & Status */}
                        <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-800">
                            <span className="font-bold text-sm text-blue-400 tracking-wide">
                                Stall {stall.stall_number}
                            </span>
                            <span
                                className={`text-[10px] uppercase font-semibold px-2 py-0.5 rounded-full ${statusBadge.color}`}
                            >
                                {statusBadge.label}
                            </span>
                        </div>

                        {/* Body Details */}
                        <div className="mt-2 space-y-1 text-xs">
                            {stall.section_name && (
                                <div className="flex justify-between items-center gap-2">
                                    <span className="text-slate-400 font-medium">
                                        Section:
                                    </span>
                                    <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[11px] font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/30 truncate">
                                        {stall.section_name}
                                    </span>
                                </div>
                            )}

                            <div className="flex justify-between items-start gap-2">
                                <span className="text-slate-400 font-medium">
                                    Availability:
                                </span>
                                <span
                                    className={`font-semibold text-right ${
                                        effectiveStatus === 'available'
                                            ? 'text-emerald-400'
                                            : 'text-slate-300'
                                    }`}
                                >
                                    {effectiveStatus === 'available'
                                        ? 'Ready for Application'
                                        : statusBadge.label}
                                </span>
                            </div>

                            {stall.rental_rate !== undefined && (
                                <div className="flex justify-between items-center gap-2 pt-1 border-t border-slate-800">
                                    <span className="text-slate-400 font-medium">
                                        Monthly Rate:
                                    </span>
                                    <span className="text-emerald-400 font-bold">
                                        ₱
                                        {Number(
                                            stall.rental_rate,
                                        ).toLocaleString('en-PH', {
                                            minimumFractionDigits: 2,
                                        })}
                                        <span className="text-[10px] text-slate-400 font-normal">
                                            /mo
                                        </span>
                                    </span>
                                </div>
                            )}
                        </div>
                    </>
                )}

                {/* Arrow Pointer */}
                <div className="absolute left-1/2 -bottom-1.5 -translate-x-1/2 w-3 h-3 bg-slate-900/95 rotate-45 border-r border-b border-slate-700/80" />
            </div>
        </div>
    );
}
