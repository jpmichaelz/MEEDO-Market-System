import { useState } from 'react';
import { useMapHandlers } from '../handlers/useMapHandlers';
import type { Stall } from '../types';
import MapContainer from './map/MapContainer';
import MapControls from './map/MapControls';
import MapFloorPlan from './map/MapFloorPlan';
import MapLegend from './map/MapLegend';
import MapMarker from './map/MapMarker';

interface StallMapProps {
    stalls: Stall[];
    selectedStall?: string;
    onStallSelect: (stallId: string) => void;
}

export default function StallMap({
    stalls,
    selectedStall,
    onStallSelect,
}: StallMapProps) {
    const [currentScale, setCurrentScale] = useState(1);

    const { mapRef, markerPos, handleSvgLoad } = useMapHandlers({
        stalls,
        selectedStall,
        onStallSelect,
    });

    return (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">
                    Select Your Stall
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                    Interactive stall map — click available stalls to select
                </p>
            </div>

            <div
                className="h-[60vh] bg-gray-100 relative overflow-hidden"
                ref={mapRef}
            >
                <MapContainer onTransform={setCurrentScale}>
                    <MapFloorPlan
                        svgPath="/FloorPlanMaps/Public_Gymnasium_Floor_Plan.svg"
                        onLoad={handleSvgLoad}
                    />
                    <MapMarker
                        position={markerPos || undefined}
                        isVisible={!!selectedStall}
                    />
                    <MapControls scale={currentScale} />
                </MapContainer>

                <div className="absolute top-16 left-4 z-30">
                    <MapLegend />
                </div>
            </div>
        </div>
    );
}
