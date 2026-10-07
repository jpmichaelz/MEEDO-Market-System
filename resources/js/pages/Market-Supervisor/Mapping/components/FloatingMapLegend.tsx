import { ChevronDown, ChevronUp, Layers } from 'lucide-react';
import { useEffect, useState } from 'react';
import MapLegend from './MapLegend';

export default function FloatingMapLegend() {
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        if (typeof window !== 'undefined' && window.innerWidth >= 640) {
            setIsOpen(true);
        }
    }, []);

    return (
        <div className="absolute top-28 sm:top-20 left-2 sm:left-4 z-30 transition-all duration-300 max-w-[calc(100%-6rem)] sm:max-w-xs">
            <div className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-md rounded-xl shadow-lg border border-gray-200/80 dark:border-gray-700/80 overflow-hidden transition-all duration-300">
                {/* Header Toggle Bar */}
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="w-full px-3 py-2 flex items-center justify-between gap-3 text-xs font-semibold text-gray-800 dark:text-gray-200 hover:bg-gray-100/50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer"
                    title={isOpen ? 'Collapse Map Legend' : 'Expand Map Legend'}
                >
                    <div className="flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                        <span>Map Legend</span>
                    </div>
                    {isOpen ? (
                        <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
                    ) : (
                        <ChevronUp className="w-3.5 h-3.5 text-gray-500" />
                    )}
                </button>

                {/* Collapsible Content */}
                {isOpen && (
                    <div className="p-3 pt-1 border-t border-gray-100 dark:border-gray-800 max-h-96 overflow-y-auto">
                        <MapLegend />
                    </div>
                )}
            </div>
        </div>
    );
}
