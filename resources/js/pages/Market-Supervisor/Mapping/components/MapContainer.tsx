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
    currentScale?: number;
    setCurrentScale?: (scale: number) => void;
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
    /** Whether stall inspection drawer or edit form is open — disables map dragging */
    isDrawerOpen?: boolean;
}

export default function MapContainer({
    mapRef,
    currentMap,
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
    isDrawerOpen = false,
}: MapContainerProps) {
    // Key forces TransformWrapper to remount (and reset zoom) when the map changes
    const mapKey = `${currentMap}-${initialScale}`;
    const internalTransformRef = useRef<ReactZoomPanPinchContentRef | null>(null);
    const activeTransformRef = transformComponentRef || internalTransformRef;

    return (
        <div
            className="bg-slate-100 dark:bg-gray-950 relative overflow-hidden w-full h-full flex-1 flex"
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
                    wheel={{ step: 0.1, disabled: isDrawerOpen }}
                    doubleClick={{ disabled: true }}
                    panning={{ velocityDisabled: true, disabled: isDrawerOpen }}
                    pinch={{ disabled: isDrawerOpen }}
                    alignmentAnimation={{ animationTime: 200 }}
                >
                    <>
                        <ZoomControls
                            initialScale={initialScale}
                            minScale={minScale}
                            maxScale={maxScale}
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

                            {/* Transparent overlay activated during drag so react-zoom-pan-pinch pans natively */}
                            <div
                                data-pan-overlay
                                className="absolute inset-0 z-10"
                                style={{ pointerEvents: 'none' }}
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
