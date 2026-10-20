import { memo, useEffect, useRef } from 'react';
import type { ReactZoomPanPinchContentRef } from 'react-zoom-pan-pinch';
import { TransformComponent, TransformWrapper } from 'react-zoom-pan-pinch';
import { useInlineSvg } from '../hooks/useInlineSvg';
import type { MarkerPosition } from '../types';
import MapMarker from './MapMarker';
import ZoomControls from './ZoomControls';

interface MapContainerProps {
    mapRef: React.RefObject<HTMLDivElement | null>;
    currentMap: string;
    /** Called with the live <svg> element once the inline SVG is mounted */
    onSvgReady: (svgEl: SVGSVGElement) => void;
    markerPos?: MarkerPosition | null;
    selectedStall?: string | null;
    /** Initial zoom level — calculated from SVG natural size vs container size */
    initialScale?: number;
    /** Minimum zoom level — allows zooming out to see the full large map */
    minScale?: number;
    /** Maximum zoom level — caps zoom in to prevent vector distortion */
    maxScale?: number;
    /** Natural SVG width in pixels */
    svgNaturalWidth?: number;
    /** Natural SVG height in pixels */
    svgNaturalHeight?: number;
    /** Name of current establishment */
    establishmentName?: string;
    /** External transform ref to control map panning and zooming programmatically */
    transformComponentRef?: React.RefObject<ReactZoomPanPinchContentRef | null>;
    /** Whether stall inspection drawer or edit form is open — disables map dragging */
    isDrawerOpen?: boolean;
}

function MapContainer({
    mapRef,
    currentMap,
    onSvgReady,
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
    const internalTransformRef = useRef<ReactZoomPanPinchContentRef | null>(
        null,
    );
    const activeTransformRef = transformComponentRef || internalTransformRef;

    // Fetch SVG markup for inline rendering — eliminates the <object> cross-document event problem
    const { svgMarkup, isLoading: svgLoading } = useInlineSvg(currentMap);

    // Container div for the injected SVG
    const svgContainerRef = useRef<HTMLDivElement | null>(null);

    // After SVG markup is injected into the DOM, notify parent with the live <svg> element
    useEffect(() => {
        if (!svgMarkup || !svgContainerRef.current) return;

        const svgEl = svgContainerRef.current.querySelector('svg');
        if (svgEl) {
            // Unwrap dummy draw.io layer wrappers (data-cell-id="0" and data-cell-id="1")
            ['1', '0'].forEach((layerId) => {
                const layer = svgEl.querySelector(
                    `[data-cell-id="${layerId}"]`,
                );
                if (layer && layer.parentNode) {
                    while (layer.firstChild) {
                        layer.parentNode.insertBefore(layer.firstChild, layer);
                    }
                    layer.remove();
                }
            });

            // Strip any remaining draw.io drop-shadow filters that cause drag lag
            svgEl.querySelectorAll('*').forEach((node) => {
                const el = node as HTMLElement;
                if (
                    el.style?.filter &&
                    el.style.filter.includes('drop-shadow')
                ) {
                    el.style.filter = 'none';
                }
            });

            // Make SVG fill its container naturally
            svgEl.style.display = 'block';
            svgEl.style.width = '100%';
            svgEl.style.height = '100%';
            onSvgReady(svgEl as SVGSVGElement);
        }
    }, [svgMarkup, onSvgReady]);

    return (
        <div
            className="bg-slate-200/80 dark:bg-[#070A10] relative overflow-hidden w-full h-full flex-1 flex transition-colors duration-300"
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

                        <TransformComponent
                            wrapperStyle={{
                                width: '100%',
                                height: '100%',
                                overflow: 'hidden',
                            }}
                            contentStyle={{
                                width: svgNaturalWidth
                                    ? `${svgNaturalWidth}px`
                                    : '100%',
                                height: svgNaturalHeight
                                    ? `${svgNaturalHeight}px`
                                    : '100%',
                                position: 'relative',
                                willChange: 'transform',
                                transform: 'translateZ(0)',
                            }}
                        >
                            {/* Inline SVG floor plan — events live in the parent DOM, RZPP pans natively */}
                            <div
                                ref={svgContainerRef}
                                className="select-none [&_svg_*]:[filter:none!important]"
                                style={{
                                    display: 'block',
                                    width: svgNaturalWidth
                                        ? `${svgNaturalWidth}px`
                                        : '100%',
                                    height: svgNaturalHeight
                                        ? `${svgNaturalHeight}px`
                                        : '100%',
                                    cursor: isDrawerOpen ? 'default' : 'grab',
                                }}
                                // Inject fetched SVG markup directly
                                dangerouslySetInnerHTML={
                                    svgMarkup
                                        ? { __html: svgMarkup }
                                        : undefined
                                }
                            />

                            {/* Loading placeholder while SVG fetches */}
                            {svgLoading && (
                                <div
                                    style={{
                                        position: 'absolute',
                                        inset: 0,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                    }}
                                >
                                    <div className="animate-spin rounded-full h-8 w-8 border-3 border-blue-500 border-t-transparent" />
                                </div>
                            )}

                            {/* Map marker with dynamic zoom counter-scaling */}
                            <MapMarker
                                position={markerPos || undefined}
                                isVisible={!!selectedStall}
                                establishment={establishmentName}
                                initialScale={initialScale}
                            />
                        </TransformComponent>
                    </>
                </TransformWrapper>
            </div>
        </div>
    );
}

export default memo(MapContainer);
