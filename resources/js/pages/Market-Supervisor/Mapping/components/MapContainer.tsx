import { useEffect, useRef, useState } from 'react';
import type { ReactZoomPanPinchContentRef } from 'react-zoom-pan-pinch';
import { TransformComponent, TransformWrapper } from 'react-zoom-pan-pinch';
import type { MarkerPosition } from '../types';
import FloatingMapLegend from './FloatingMapLegend';
import MapMarker from './MapMarker';
import ZoomControls from './ZoomControls';

interface MapContainerProps {
    mapRef: React.RefObject<HTMLDivElement | null>;
    currentMap: string;
    currentScale: number;
    setCurrentScale: (scale: number) => void;
    handleSvgLoad: (e: React.SyntheticEvent<HTMLObjectElement>) => void;
    markerPos?: MarkerPosition | null;
    selectedStall?: string | null;
    /** Initial zoom level — calculated from SVG natural size vs container size */
    initialScale?: number;
    /** Minimum zoom level — allows zooming out to see the full large map */
    minScale?: number;
    /** Maximum zoom level — caps zoom in to prevent vector distortion */
    maxScale?: number;
    /** Natural SVG width in pixels — used to set the object element width */
    svgNaturalWidth?: number;
    /** Natural SVG height in pixels — used to set the object element height */
    svgNaturalHeight?: number;
    /** Name of current establishment */
    establishmentName?: string;
    /** External transform ref to control map panning and zooming programmatically */
    transformComponentRef?: React.RefObject<ReactZoomPanPinchContentRef | null>;
}

export default function MapContainer({
    mapRef,
    currentMap,
    currentScale,
    setCurrentScale,
    handleSvgLoad,
    markerPos,
    selectedStall,
    initialScale = 1,
    minScale = 0.05,
    maxScale = 3,
    svgNaturalWidth,
    svgNaturalHeight,
    establishmentName,
    transformComponentRef,
}: MapContainerProps) {
    // Key forces TransformWrapper to remount (and reset zoom) when the map changes
    const mapKey = `${currentMap}-${initialScale}`;
    const internalTransformRef = useRef<ReactZoomPanPinchContentRef | null>(null);
    const activeTransformRef = transformComponentRef || internalTransformRef;
    const [isFullscreen, setIsFullscreen] = useState(false);

    const toggleFullscreen = () => {
        setIsFullscreen(!isFullscreen);
    };

    // Close fullscreen mode when user presses the Escape (Esc) key
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && isFullscreen) {
                setIsFullscreen(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isFullscreen]);

    return (
        <div
            className={`bg-slate-100 dark:bg-gray-950 relative overflow-hidden transition-all duration-300 flex-1 flex ${
                isFullscreen
                    ? 'fixed inset-0 z-50 w-screen h-screen'
                    : 'w-full h-full'
            }`}
            ref={mapRef}
        >
            {/* Map Area (Full Width 100%) */}
            <div className="flex-1 relative w-full h-full">
                <TransformWrapper
                    ref={activeTransformRef}
                    key={mapKey}
                    minScale={minScale}
                    maxScale={maxScale}
                    initialScale={initialScale}
                    centerOnInit={true}
                    wheel={{ step: 0.1 }}
                    doubleClick={{ disabled: true }}
                    panning={{ velocityDisabled: true }}
                    alignmentAnimation={{ animationTime: 200 }}
                    onTransformed={(_ref, state) =>
                        setCurrentScale(state.scale)
                    }
                >
                    <>
                        <ZoomControls
                            scale={currentScale}
                            minScale={minScale}
                            maxScale={maxScale}
                            isFullscreen={isFullscreen}
                            toggleFullscreen={toggleFullscreen}
                        />

                        {/* Floating Collapsible Legend in Bottom-Left */}
                        <FloatingMapLegend />

                        <TransformComponent
                            wrapperStyle={{
                                width: '100%',
                                height: '100%',
                                overflow: 'hidden',
                            }}
                            contentStyle={{
                                // Render SVG at natural pixel size — zoom/pan is handled
                                // by TransformWrapper, not CSS object-contain.
                                width: svgNaturalWidth
                                    ? `${svgNaturalWidth}px`
                                    : '100%',
                                height: svgNaturalHeight
                                    ? `${svgNaturalHeight}px`
                                    : '100%',
                                position: 'relative',
                            }}
                        >
                            {/* Floor plan — rendered at natural SVG size */}
                            <object
                                data={currentMap}
                                type="image/svg+xml"
                                className="select-none"
                                onLoad={handleSvgLoad}
                                style={{
                                    pointerEvents: 'all',
                                    display: 'block',
                                    width: svgNaturalWidth
                                        ? `${svgNaturalWidth}px`
                                        : '100%',
                                    height: svgNaturalHeight
                                        ? `${svgNaturalHeight}px`
                                        : '100%',
                                }}
                            />

                            {/* Map marker */}
                            <MapMarker
                                position={markerPos || undefined}
                                isVisible={!!selectedStall}
                                establishment={establishmentName}
                            />
                        </TransformComponent>
                    </>
                </TransformWrapper>
            </div>
        </div>
    );
}
