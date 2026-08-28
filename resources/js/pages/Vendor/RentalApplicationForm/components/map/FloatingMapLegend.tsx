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
        <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-30 transition-all duration-300 max-w-[calc(100%-5rem)] sm:max-w-xs">
            <div className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-md rounded-xl shadow-md border border-gray-200/80 dark:border-gray-700/80 overflow-hidden transition-all duration-300">
                {/* Header Toggle Bar */}
                <button
                    type="button"
                    onClick={() => setIsOpen(!isOpen)}
                    className="w-full px-2.5 sm:px-3 py-1.5 sm:py-2 flex items-center justify-between gap-2 sm:gap-3 text-[11px] sm:text-xs font-semibold text-gray-800 dark:text-gray-200 hover:bg-gray-100/60 dark:hover:bg-gray-800/60 active:scale-[0.98] transition-all cursor-pointer"
                    aria-label="Toggle map legend"
                >
                    <div className="flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                        <span className="truncate">Legend</span>
                    </div>
                    {isOpen ? (
                        <ChevronUp className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                    ) : (
                        <ChevronDown className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                    )}
                </button>

                {/* Collapsible Content */}
                {isOpen && (
                    <div className="p-2 sm:p-3 pt-1 border-t border-gray-100 dark:border-gray-800 max-h-48 sm:max-h-80 overflow-y-auto scrollbar-thin">
                        <MapLegend />
                    </div>
                )}
            </div>
        </div>
    );
}
