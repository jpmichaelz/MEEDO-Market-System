import { ChevronDown, ChevronUp, Layers } from 'lucide-react';
import { useEffect, useState } from 'react';
import MapLegend from './MapLegend';

export default function FloatingMapLegend() {
    // Default to collapsed on mobile (< 640px), open on desktop
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        if (typeof window !== 'undefined' && window.innerWidth >= 640) {
            setIsOpen(true);
        }
    }, []);

    return (
        <div className="absolute top-28 sm:top-20 left-2 sm:left-4 z-30 transition-all duration-300 max-w-[calc(100%-6rem)] sm:max-w-xs">
            <div className="bg-white/95 dark:bg-[#111622]/95 backdrop-blur-2xl rounded-2xl border border-slate-200/90 dark:border-slate-800 overflow-hidden transition-all duration-300 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)]">
                {/* Header Toggle Bar */}
                <button
                    type="button"
                    onClick={() => setIsOpen(!isOpen)}
                    className="w-full px-3 py-2 flex items-center justify-between gap-2 sm:gap-3 text-xs font-bold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60 active:scale-[0.98] transition-all cursor-pointer"
                    aria-label="Toggle map legend"
                >
                    <div className="flex items-center gap-1.5">
                        <Layers className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                        <span className="truncate">Map Legend</span>
                    </div>
                    {isOpen ? (
                        <ChevronUp className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    ) : (
                        <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    )}
                </button>

                {/* Collapsible Content */}
                {isOpen && (
                    <div className="p-3 pt-1 border-t border-slate-100 dark:border-slate-800 max-h-48 sm:max-h-80 overflow-y-auto scrollbar-thin">
                        <MapLegend />
                    </div>
                )}
            </div>
        </div>
    );
}
