import { Focus, ZoomIn, ZoomOut } from 'lucide-react';
import { useState } from 'react';
import { useControls, useTransformEffect } from 'react-zoom-pan-pinch';

interface ZoomControlsProps {
    scale?: number;
    initialScale?: number;
    minScale?: number;
    maxScale?: number;
}

export default function ZoomControls({
    scale: propScale,
    initialScale = 1,
    minScale = 0.05,
    maxScale = 3,
}: ZoomControlsProps) {
    const { zoomIn, zoomOut, centerView } = useControls();
    const [currentScale, setCurrentScale] = useState<number>(
        propScale ?? initialScale,
    );

    useTransformEffect(({ state }) => {
        setCurrentScale(state.scale);
    });

    const scale = propScale ?? currentScale;
    const isMaxZoomReached = scale >= maxScale - 0.005;
    const isMinZoomReached = scale <= minScale + 0.005;

    return (
        <div className="absolute top-28 sm:top-20 right-2 sm:right-4 z-30 flex flex-col items-center bg-white/95 dark:bg-gray-900/95 rounded-2xl shadow-xl border border-gray-200/90 dark:border-gray-700/90 overflow-hidden backdrop-blur-md transition-all duration-200">
            {/* Zoom In Button */}
            <button
                onClick={() => !isMaxZoomReached && zoomIn()}
                disabled={isMaxZoomReached}
                className={`p-2 transition-colors border-b border-gray-200/80 dark:border-gray-700/80 ${
                    isMaxZoomReached
                        ? 'text-gray-300 dark:text-gray-600 cursor-not-allowed bg-gray-50/50 dark:bg-gray-800/30'
                        : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer'
                }`}
                title={
                    isMaxZoomReached
                        ? `Maximum zoom reached (${Math.round(maxScale * 100)}%)`
                        : 'Zoom in (+)'
                }
            >
                <ZoomIn className="w-4 h-4" />
            </button>

            {/* Current Scale Badge */}
            <div
                className="px-1.5 py-1 text-[10px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50/80 dark:bg-blue-950/40 border-b border-gray-200/80 dark:border-gray-700/80 w-full text-center tracking-tighter select-none"
                title={`Current Zoom: ${Math.round(scale * 100)}% (Min: ${Math.round(minScale * 100)}%, Max: ${Math.round(maxScale * 100)}%)`}
            >
                {Math.round(scale * 100)}%
            </div>

            {/* Zoom Out Button */}
            <button
                onClick={() => !isMinZoomReached && zoomOut()}
                disabled={isMinZoomReached}
                className={`p-2 transition-colors border-b border-gray-200/80 dark:border-gray-700/80 ${
                    isMinZoomReached
                        ? 'text-gray-300 dark:text-gray-600 cursor-not-allowed bg-gray-50/50 dark:bg-gray-800/30'
                        : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer'
                }`}
                title={
                    isMinZoomReached
                        ? `Minimum zoom reached (${Math.round(minScale * 100)}%)`
                        : 'Zoom out (-)'
                }
            >
                <ZoomOut className="w-4 h-4" />
            </button>

            {/* Fit Floor Plan Button */}
            <button
                onClick={() => centerView()}
                className="p-2 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer"
                title="Fit Floor Plan to Screen"
            >
                <Focus className="w-4 h-4" />
            </button>
        </div>
    );
}
