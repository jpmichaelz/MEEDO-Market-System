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
}

export default function MapContainer({
    mapRef,
    currentMap,
    currentScale,
    setCurrentScale,
    handleSvgLoad,
    markerPos,
    selectedStall,
}: MapContainerProps) {
    return (
        <div
            className="h-[68vh] lg:h-[73vh] bg-slate-100 dark:bg-gray-900/90 relative overflow-hidden transition-colors duration-300 rounded-xl border border-gray-200 dark:border-gray-800 flex"
            ref={mapRef}
        >
            {/* Map Area (Full Width 100%) */}
            <div className="flex-1 relative w-full h-full">
                <TransformWrapper
                    minScale={0.5}
                    maxScale={3.5}
                    initialScale={1}
                    wheel={{ step: 0.12 }}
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
                            }}
                            contentStyle={{
                                width: '100%',
                                height: '100%',
                                position: 'relative',
                            }}
                        >
                            {/* Floor plan */}
                            <object
                                data={currentMap}
                                type="image/svg+xml"
                                className="w-full h-full object-contain select-none"
                                onLoad={handleSvgLoad}
                                style={{ pointerEvents: 'all' }}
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
