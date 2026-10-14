import { HelpCircle, X } from 'lucide-react';
import { memo, useEffect, useRef, useState } from 'react';
import { STALL_STATUS } from '@/utils/stallStatus';

const LEGEND_ITEMS = [
    {
        status: 'available',
        label: 'Available',
        description: 'Vacant, ready for lease',
        image: STALL_STATUS.available,
        badgeColor: 'bg-emerald-500',
    },
    {
        status: 'occupied',
        label: 'Occupied',
        description: 'Active vendor assigned',
        image: STALL_STATUS.occupied,
        badgeColor: 'bg-red-500',
    },
    {
        status: 'missed_payments',
        label: 'Missed Payments',
        description: 'Overdue rental payments',
        image: STALL_STATUS.missed_payments,
        badgeColor: 'bg-amber-600',
    },
    {
        status: 'reserved',
        label: 'Reserved',
        description: 'Pending application or lease',
        image: STALL_STATUS.reserved,
        badgeColor: 'bg-amber-400',
    },
    {
        status: 'maintenance',
        label: 'Maintenance',
        description: 'Under repair or unavailable',
        image: STALL_STATUS.under_maintenance,
        badgeColor: 'bg-slate-500',
    },
];

function MapLegendPopover({ includeSelected = false }: { includeSelected?: boolean }) {
    const items = includeSelected
        ? [
              ...LEGEND_ITEMS,
              {
                  status: 'selected',
                  label: 'Selected',
                  description: 'Your chosen stall',
                  image: STALL_STATUS.stall_selected,
                  badgeColor: 'bg-blue-500',
              },
          ]
        : LEGEND_ITEMS;
    const [isOpen, setIsOpen] = useState(false);
    const popoverRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (!isOpen) return;

        const handleClickOutside = (e: MouseEvent) => {
            if (
                popoverRef.current &&
                !popoverRef.current.contains(e.target as Node) &&
                buttonRef.current &&
                !buttonRef.current.contains(e.target as Node)
            ) {
                setIsOpen(false);
            }
        };

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen]);

    return (
        <div className="relative shrink-0">
            {/* Popover Trigger Button */}
            <button
                ref={buttonRef}
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
                className={`h-8.5 sm:h-9 px-2.5 sm:px-3 text-xs font-bold rounded-xl border transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs active:scale-[0.98] ${
                    isOpen
                        ? 'bg-blue-600 border-blue-600 text-white shadow-blue-500/20 shadow-sm'
                        : 'border-slate-200/80 dark:border-slate-700/80 bg-slate-100/90 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-300 dark:hover:bg-slate-700/80 dark:hover:text-blue-400'
                }`}
                title="Toggle stall status legend"
                aria-expanded={isOpen}
            >
                <HelpCircle className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">Legend</span>
            </button>

            {/* Dropdown Popover */}
            {isOpen && (
                <div
                    ref={popoverRef}
                    className="absolute right-0 top-full mt-2 w-72 sm:w-80 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200/90 dark:border-slate-700/90 rounded-2xl p-3 shadow-2xl shadow-black/15 z-50 animate-in fade-in zoom-in-95 duration-150"
                >
                    {/* Header */}
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 dark:border-slate-800">
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                                Map Stall Legend
                            </h4>
                        </div>
                        <button
                            type="button"
                            onClick={() => setIsOpen(false)}
                            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                            aria-label="Close legend"
                        >
                            <X className="w-3.5 h-3.5" />
                        </button>
                    </div>

                    {/* Legend Items */}
                    <div className="space-y-1.5">
                        {items.map((item) => (
                            <div
                                key={item.status}
                                className="flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                            >
                                {/* Mini Stall SVG Preview */}
                                <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60 flex items-center justify-center shrink-0 overflow-hidden p-0.5">
                                    <img
                                        src={item.image}
                                        alt={item.label}
                                        className="w-full h-full object-contain"
                                        onError={(e) => {
                                            (e.target as HTMLElement).style.display = 'none';
                                        }}
                                    />
                                </div>

                                {/* Label & Description */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-1.5">
                                        <span
                                            className={`w-2 h-2 rounded-full shrink-0 ${item.badgeColor}`}
                                        />
                                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                                            {item.label}
                                        </span>
                                    </div>
                                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate pl-3.5">
                                        {item.description}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

export default memo(MapLegendPopover);
