import { useState } from 'react';

interface MiniMapRadarProps {
    currentMap: string;
    currentScale: number;
    establishmentName: string;
}

export default function MiniMapRadar({
    currentMap,
    currentScale,
    establishmentName,
}: MiniMapRadarProps) {
    const [isCollapsed, setIsCollapsed] = useState(false);

    if (establishmentName !== 'public_market') {
        return null; // Radar is specifically designed for large maps like Public Market
    }

    return (
        <div className="absolute bottom-4 right-4 z-20 transition-all duration-300">
            {isCollapsed ? (
                <button
                    onClick={() => setIsCollapsed(false)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-900/90 text-white rounded-lg shadow-lg text-xs font-semibold hover:bg-gray-800 transition-all border border-gray-700 backdrop-blur-xs"
                >
                    <span>📡</span>
                    <span>Radar View</span>
                </button>
            ) : (
                <div className="bg-gray-900/90 backdrop-blur-md p-2 rounded-xl shadow-2xl border border-gray-700/80 text-white w-48 transition-all duration-300">
                    {/* Header */}
                    <div className="flex items-center justify-between mb-1.5 px-1">
                        <div className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-300">
                                Market Radar
                            </span>
                        </div>
                        <button
                            onClick={() => setIsCollapsed(true)}
                            className="text-gray-400 hover:text-white text-xs p-0.5"
                        >
                            ✕
                        </button>
                    </div>

                    {/* Thumbnail Map Viewport Box */}
                    <div className="relative w-full h-24 bg-gray-950 rounded-lg overflow-hidden border border-gray-800 flex items-center justify-center">
                        <img
                            src={currentMap}
                            alt="Market Radar"
                            className="w-full h-full object-contain opacity-60"
                        />

                        {/* Animated Viewport Camera Box */}
                        <div
                            className="absolute border-2 border-indigo-400 bg-indigo-500/20 rounded-xs shadow-xs pointer-events-none transition-all duration-200"
                            style={{
                                width: `${Math.max(20, Math.min(90, 100 / Math.max(0.2, currentScale * 8)))}%`,
                                height: `${Math.max(20, Math.min(90, 100 / Math.max(0.2, currentScale * 8)))}%`,
                                top: '50%',
                                left: '50%',
                                transform: 'translate(-50%, -50%)',
                            }}
                        />
                    </div>

                    {/* Footer HUD info */}
                    <div className="flex items-center justify-between mt-1 px-1 text-[9px] text-gray-400 font-mono">
                        <span>ZOOM: {(currentScale * 100).toFixed(0)}%</span>
                        <span className="text-emerald-400">● ACTIVE VIEW</span>
                    </div>
                </div>
            )}
        </div>
    );
}
