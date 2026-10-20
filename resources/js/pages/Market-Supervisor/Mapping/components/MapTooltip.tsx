import type { Section, Stall } from '../types';

interface MapTooltipProps {
    hoveredCellId: string | null;
    position: {
        x: number;
        y: number;
        top?: number;
        bottom?: number;
    } | null;
    stall: Stall | null;
    isOccupied: boolean;
    sections?: Section[];
}

function formatStatus(status: string): { label: string; color: string } {
    switch (status) {
        case 'missed_payments':
            return { label: 'Missed Payments', color: 'bg-amber-600 text-white' };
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
    sections = [],
}: MapTooltipProps) {
    if (!hoveredCellId || !position) return null;

    const isRegistered = !!stall;
    const effectiveStatus =
        stall?.status === 'missed_payments'
            ? 'missed_payments'
            : isOccupied
              ? 'occupied'
              : stall?.status || 'available';
    const statusBadge = formatStatus(effectiveStatus);

    // Resolve section name
    const sectionName =
        stall?.section_name ||
        stall?.section?.name ||
        stall?.section?.section_name ||
        (stall?.section_id
            ? sections.find((s) => s.section_id === stall.section_id)
                  ?.section_name
            : null);

    const topPos = position.top ?? position.y;
    const bottomPos = position.bottom ?? position.y;

    // Show below the box/square by default. Flip upward only if overflowing viewport bottom and ample space above.
    const showBelow = !(bottomPos + 240 > window.innerHeight && topPos > 240);
    const tooltipTop = showBelow ? bottomPos + 8 : topPos - 8;

    return (
        <div
            className={`fixed z-50 pointer-events-none transition-all duration-100 ease-out -translate-x-1/2 ${
                showBelow ? '' : '-translate-y-full'
            }`}
            style={{
                left: `${Math.max(140, Math.min(window.innerWidth - 140, position.x))}px`,
                top: `${tooltipTop}px`,
            }}
        >
            <div className="relative bg-slate-900/95 text-slate-100 p-3 rounded-xl shadow-2xl border border-slate-700/80 backdrop-blur-md min-w-[200px] max-w-[280px] animate-in fade-in zoom-in-95 duration-150">
                {!isRegistered ? (
                    /* Detailed card for unassigned/unmapped cell */
                    <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-800">
                            <span className="font-mono text-xs font-bold text-amber-400 truncate max-w-[150px]">
                                {hoveredCellId}
                            </span>
                            <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                                Unmapped
                            </span>
                        </div>
                        <p className="text-xs text-slate-300 leading-snug">
                            Floor plan cell not yet registered in database.
                        </p>
                        <p className="text-[11px] text-blue-400 font-semibold flex items-center gap-1 pt-0.5">
                            <span>👆 Click to assign stall</span>
                        </p>
                    </div>
                ) : (
                    /* Detailed card for registered stall */
                    <>
                        {/* Header: Stall Number & Status */}
                        <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-800">
                            <div className="min-w-0 flex-1">
                                <span className="font-bold text-sm text-blue-400 tracking-wide block truncate">
                                    {stall.title ? stall.title : stall.stall_number}
                                </span>
                                {stall.title && (
                                    <span className="text-[10px] text-slate-400 font-medium block truncate">
                                        {stall.stall_number}
                                    </span>
                                )}
                            </div>
                            <span
                                className={`text-[10px] uppercase font-semibold px-2 py-0.5 rounded-full shrink-0 ${statusBadge.color}`}
                            >
                                {statusBadge.label}
                            </span>
                        </div>

                        {/* Body Details */}
                        <div className="mt-2 space-y-1.5 text-xs">
                            {/* Section Info */}
                            {sectionName && (
                                <div className="flex justify-between items-center gap-2">
                                    <span className="text-slate-400 font-medium">
                                        Section:
                                    </span>
                                    <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[11px] font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/30 truncate">
                                        {sectionName}
                                    </span>
                                </div>
                            )}

                            {stall.vendor ? (
                                <>
                                    <div className="flex justify-between items-start gap-2">
                                        <span className="text-slate-400 font-medium">
                                            Vendor:
                                        </span>
                                        <span className="text-slate-100 font-semibold text-right truncate">
                                            {stall.vendor.name}
                                        </span>
                                    </div>
                                    {stall.vendor.business_name &&
                                        stall.vendor.business_name !==
                                            'N/A' && (
                                            <div className="flex justify-between items-start gap-2">
                                                <span className="text-slate-400 font-medium">
                                                    Business:
                                                </span>
                                                <span className="text-slate-300 text-right truncate">
                                                    {stall.vendor.business_name}
                                                </span>
                                            </div>
                                        )}
                                </>
                            ) : (
                                <div className="text-slate-400 italic">
                                    No assigned vendor
                                </div>
                            )}

                            {stall.rental_rate !== undefined && (
                                <div className="flex justify-between items-center gap-2 pt-1 border-t border-slate-800">
                                    <span className="text-slate-400 font-medium">
                                        Rate:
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

                            {stall.overdue_balance !== undefined && Number(stall.overdue_balance) > 0 && (
                                <div className="flex justify-between items-center gap-2 pt-1 border-t border-slate-800">
                                    <span className="text-amber-400 font-medium">
                                        Overdue Dues:
                                    </span>
                                    <span className="text-amber-400 font-bold">
                                        ₱
                                        {Number(
                                            stall.overdue_balance,
                                        ).toLocaleString('en-PH', {
                                            minimumFractionDigits: 2,
                                        })}
                                    </span>
                                </div>
                            )}
                        </div>
                    </>
                )}

                {/* Arrow Pointer */}
                {showBelow ? (
                    <div className="absolute left-1/2 -top-1.5 -translate-x-1/2 w-3 h-3 bg-slate-900/95 rotate-45 border-l border-t border-slate-700/80" />
                ) : (
                    <div className="absolute left-1/2 -bottom-1.5 -translate-x-1/2 w-3 h-3 bg-slate-900/95 rotate-45 border-r border-b border-slate-700/80" />
                )}
            </div>
        </div>
    );
}
