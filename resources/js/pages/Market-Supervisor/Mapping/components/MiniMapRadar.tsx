import { useRef, useState } from 'react';
import { useControls, useTransformContext } from 'react-zoom-pan-pinch';

interface MiniMapRadarProps {
    currentMap: string;
    currentScale: number;
    establishmentName: string;
    svgNaturalWidth?: number;
    svgNaturalHeight?: number;
}

export default function MiniMapRadar({
    currentMap,
    currentScale,
    establishmentName,
    svgNaturalWidth = 1368,
    svgNaturalHeight = 691,
}: MiniMapRadarProps) {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const radarContainerRef = useRef<HTMLDivElement>(null);
    const transformContext = useTransformContext();
    const { setTransform } = useControls();

    // Radar is designed for large market floor plans like Public Market
    if (establishmentName !== 'public_market' && establishmentName !== 'all') {
        return null;
    }

    const transformState = transformContext?.transformState || {
        positionX: 0,
        positionY: 0,
        scale: currentScale,
    };
    const wrapperComponent = transformContext?.wrapperComponent;

    const wrapperWidth = wrapperComponent?.clientWidth || 1000;
    const wrapperHeight = wrapperComponent?.clientHeight || 600;
    const scale = transformState.scale || currentScale || 1;

    // Visible bounds in SVG content coordinate space
    const visibleContentX = -transformState.positionX / scale;
    const visibleContentY = -transformState.positionY / scale;
    const visibleContentW = wrapperWidth / scale;
    const visibleContentH = wrapperHeight / scale;

    // Viewport box position as percentages of full SVG dimensions
    const boxLeftPct = Math.max(
        0,
        Math.min(100, (visibleContentX / svgNaturalWidth) * 100),
    );
    const boxTopPct = Math.max(
        0,
        Math.min(100, (visibleContentY / svgNaturalHeight) * 100),
    );
    const boxWidthPct = Math.max(
        6,
        Math.min(100, (visibleContentW / svgNaturalWidth) * 100),
    );
    const boxHeightPct = Math.max(
        6,
        Math.min(100, (visibleContentH / svgNaturalHeight) * 100),
    );

    // Click on radar thumbnail to jump main viewport camera
    const handleRadarClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!radarContainerRef.current) return;
        const rect = radarContainerRef.current.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const clickY = e.clientY - rect.top;

        const clickPctX = clickX / rect.width;
        const clickPctY = clickY / rect.height;

        const targetSvgX = clickPctX * svgNaturalWidth;
        const targetSvgY = clickPctY * svgNaturalHeight;

        const targetPosX = -(targetSvgX * scale) + wrapperWidth / 2;
        const targetPosY = -(targetSvgY * scale) + wrapperHeight / 2;

        setTransform(targetPosX, targetPosY, scale, 300, 'easeOut');
    };

    return (
        <div className="hidden md:block absolute bottom-4 right-4 z-30 transition-all duration-300">
            {isCollapsed ? (
                <button
                    onClick={() => setIsCollapsed(false)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-900/90 text-white rounded-lg shadow-lg text-xs font-semibold hover:bg-gray-800 transition-all border border-gray-700 backdrop-blur-md cursor-pointer"
                >
                    <span>📡</span>
                    <span>Radar View</span>
                </button>
            ) : (
                <div className="bg-gray-900/90 backdrop-blur-md p-2.5 rounded-xl shadow-2xl border border-gray-700/80 text-white w-52 transition-all duration-300">
                    {/* Header */}
                    <div className="flex items-center justify-between mb-2 px-1">
                        <div className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-300">
                                Market Radar
                            </span>
                        </div>
                        <button
                            onClick={() => setIsCollapsed(true)}
                            className="text-gray-400 hover:text-white text-xs p-0.5 cursor-pointer"
                            title="Collapse Radar"
                        >
                            ✕
                        </button>
                    </div>

                    {/* Thumbnail Map Viewport Box */}
                    <div
                        ref={radarContainerRef}
                        onClick={handleRadarClick}
                        className="relative w-full h-28 bg-gray-950 rounded-lg overflow-hidden border border-gray-800 flex items-center justify-center cursor-crosshair group"
                        title="Click anywhere to jump viewport"
                    >
                        <img
                            src={currentMap}
                            alt="Market Radar"
                            className="w-full h-full object-contain opacity-60 group-hover:opacity-80 transition-opacity"
                        />

                        {/* Viewport Camera Box */}
                        <div
                            className="absolute border-2 border-indigo-400 bg-indigo-500/25 rounded-xs shadow-xs pointer-events-none transition-all duration-150"
                            style={{
                                left: `${boxLeftPct}%`,
                                top: `${boxTopPct}%`,
                                width: `${boxWidthPct}%`,
                                height: `${boxHeightPct}%`,
                            }}
                        />
                    </div>

                    {/* Footer HUD info */}
                    <div className="flex items-center justify-between mt-1.5 px-1 text-[9px] text-gray-400 font-mono">
                        <span>ZOOM: {Math.round(scale * 100)}%</span>
                        <span className="text-emerald-400 font-medium">
                            ● INTERACTIVE
                        </span>
                    </div>
                </div>
            )}
        </div>
    );
}
