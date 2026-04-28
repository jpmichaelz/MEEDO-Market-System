import axios from 'axios';
import { useEffect, useMemo, useState } from 'react';
import {
    TransformComponent,
    TransformWrapper,
    useControls,
} from 'react-zoom-pan-pinch';
import { useMapHandlers } from '../../handlers/useMapHandlers';

import EstablishmentFilter from '../map/EstablishmentFilter';
import MapLegend from '../map/MapLegend';
import MapMarker from '../map/MapMarker';
import ZoomControls from '../map/ZoomControls';
import { transformStallData } from './common/utils';
import type { Stall, StallSelectionStepProps } from './types';

interface MapContentProps {
    stalls: Stall[] | null;
    selectedStall: string | undefined;
    onStallSelect: (stallId: string) => void;
    markerPos: { x: number; y: number } | null;
    handleSvgLoad: (e: React.SyntheticEvent<HTMLObjectElement>) => void;
    checkingStall: boolean;
}

const MapContent: React.FC<MapContentProps> = ({
    selectedStall,
    markerPos,
    handleSvgLoad,
    checkingStall,
}) => {
    const { zoomIn, zoomOut, resetTransform } = useControls();

    return (
        <>
            <ZoomControls
                zoomIn={zoomIn}
                zoomOut={zoomOut}
                resetTransform={resetTransform}
            />
            <TransformComponent
                wrapperStyle={{
                    width: '100%',
                    height: '100%',
                }}
                contentStyle={{
                    width: '100%',
                    height: '100%',
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                {/* Floor plan container */}
                <div className="relative w-full h-full flex items-center justify-center">
                    <object
                        data="/FloorPlanMaps/Public_Gymnasium_Floor_Plan.svg"
                        type="image/svg+xml"
                        className="max-w-full max-h-full object-contain select-none"
                        style={{
                            pointerEvents: 'all',
                            width: 'auto',
                            height: 'auto',
                        }}
                        onLoad={handleSvgLoad}
                    />
                </div>

                {/* Map marker */}
                <MapMarker
                    position={markerPos || undefined}
                    isVisible={!!selectedStall}
                />

                {/* Checking indicator */}
                {checkingStall && (
                    <div className="absolute top-4 right-4 bg-blue-50 border border-blue-200 rounded-lg p-3 z-40">
                        <div className="flex items-center gap-2">
                            <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-600 border-t-transparent"></div>
                            <span className="text-sm text-blue-700 font-medium">
                                Checking availability...
                            </span>
                        </div>
                    </div>
                )}
            </TransformComponent>
        </>
    );
};

const StallSelectionStep: React.FC<StallSelectionStepProps> = ({
    stalls,
    selectedStall,
    onStallSelect,
}) => {
    const [selectedEstablishment, setSelectedEstablishment] =
        useState<string>('all');
    const [establishments, setEstablishments] = useState<string[]>([]);

    // Filter stalls by selected establishment (matching Market Supervisor logic)
    const filteredStalls = useMemo(() => {
        if (selectedEstablishment === 'all') {
            return stalls;
        }
        return stalls.filter(
            (stall) => stall.establishment === selectedEstablishment,
        );
    }, [stalls, selectedEstablishment]);

    const transformedStalls = transformStallData(filteredStalls);

    useEffect(() => {
        axios
            .get('/api/vendor/establishments')
            .then((response) => {
                setEstablishments(response.data);
            })
            .catch((error) => {
                console.error('Failed to load establishments:', error);
            });
    }, []);

    const { markerPos, handleSvgLoad, isLoading, error, checkingStall } =
        useMapHandlers({
            stalls: transformedStalls,
            selectedStall,
            onStallSelect,
        });

    return (
        <div className="h-[calc(100vh-280px)] min-h-[400px] max-h-[800px] bg-gray-100 relative">
            {/* Loading and error states */}
            {isLoading && (
                <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/90 backdrop-blur-sm">
                    <div className="text-center p-6 bg-white rounded-xl shadow-lg">
                        <div className="animate-spin rounded-full h-10 w-10 border-3 border-blue-600 border-t-transparent mx-auto mb-3"></div>
                        <p className="text-sm text-gray-600 font-medium">
                            Loading stall data...
                        </p>
                    </div>
                </div>
            )}

            {error && (
                <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/90 backdrop-blur-sm">
                    <div className="text-center p-6 bg-white rounded-xl shadow-lg max-w-sm mx-4">
                        <div className="text-red-600 mb-3">
                            <svg
                                className="w-10 h-10 mx-auto"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                            </svg>
                        </div>
                        <p className="text-sm text-gray-600 font-medium">
                            {error}
                        </p>
                    </div>
                </div>
            )}

            {/* Layout Container */}
            <div className="flex h-full overflow-hidden">
                {/* Legend Header */}
                <div className="bg-white/90 backdrop-blur-sm border-b border-gray-200 p-3 z-20">
                    {/* Establishment Filter */}
                    <div className="mb-3 pb-3 border-b border-gray-200">
                        <EstablishmentFilter
                            selectedEstablishment={selectedEstablishment}
                            setSelectedEstablishment={setSelectedEstablishment}
                            availableEstablishments={establishments}
                        />
                    </div>
                    <MapLegend />
                </div>

                {/* Main Map Area */}
                <div className="flex-1 relative overflow-hidden">
                    <TransformWrapper
                        minScale={0.3}
                        maxScale={3.5}
                        initialScale={0.8}
                        wheel={{ step: 0.12 }}
                        doubleClick={{ disabled: true }}
                        panning={{ velocityDisabled: true }}
                    >
                        <MapContent
                            stalls={transformedStalls}
                            selectedStall={selectedStall}
                            onStallSelect={onStallSelect}
                            markerPos={markerPos}
                            handleSvgLoad={handleSvgLoad}
                            checkingStall={checkingStall}
                        />
                    </TransformWrapper>
                </div>
            </div>
        </div>
    );
};

export default StallSelectionStep;
