import { useRef } from 'react';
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
    /** Natural SVG width in pixels — used to set the object element width */
    svgNaturalWidth?: number;
    /** Natural SVG height in pixels — used to set the object element height */
    svgNaturalHeight?: number;
    /** Name of current establishment */
    establishmentName?: string;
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
    svgNaturalWidth,
    svgNaturalHeight,
    establishmentName = '',
}: MapContainerProps) {
    // Key forces TransformWrapper to remount (and reset zoom) when the map changes
    const mapKey = `${currentMap}-${initialScale}`;
    const transformRef = useRef(null);

    return (
        <div
            className="h-[68vh] lg:h-[73vh] bg-slate-100 dark:bg-gray-900/90 relative overflow-hidden transition-colors duration-300 rounded-xl border border-gray-200 dark:border-gray-800 flex"
            ref={mapRef}
        >
            {/* Map Area (Full Width 100%) */}
            <div className="flex-1 relative w-full h-full">
                <TransformWrapper
                    ref={transformRef}
                    key={mapKey}
                    minScale={minScale}
                    maxScale={5}
                    initialScale={initialScale}
                    centerOnInit={true}
                    wheel={{ step: 0.1 }}
                    doubleClick={{ disabled: true }}
                    panning={{ velocityDisabled: true }}
                    onTransformed={(_ref, state) =>
                        setCurrentScale(state.scale)
                    }
                >
                    <>
                        <ZoomControls scale={currentScale} />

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
                                // This is what makes large maps (like Public Market) feel
                                // like Google Maps instead of a tiny squished image.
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
                            />
                        </TransformComponent>
                    </>
                </TransformWrapper>
            </div>
        </div>
    );
}
