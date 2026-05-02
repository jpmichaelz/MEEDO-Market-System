import { TransformComponent, TransformWrapper } from 'react-zoom-pan-pinch';
import type { MarkerPosition } from '../types';
import MapLegend from './MapLegend';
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
            className="h-[75vh] lg:h-[80vh] bg-gray-100 dark:bg-gray-900 relative overflow-hidden transition-colors duration-300 flex"
            ref={mapRef}
        >
            {/* Legend Sidebar */}
            <div className="w-56 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 p-4 overflow-y-auto">
                <MapLegend />
            </div>

            {/* Map Area */}
            <div className="flex-1 relative">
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
