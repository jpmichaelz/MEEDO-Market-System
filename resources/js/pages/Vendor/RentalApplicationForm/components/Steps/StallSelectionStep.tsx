import { LoadingAndErrorState } from '@/components/ui/loading';
import { ESTABLISHMENT_MAPS } from '@/utils/stallStatus';
import axios from 'axios';
import { useEffect, useMemo, useState } from 'react';
import {
    TransformComponent,
    TransformWrapper,
    useControls,
} from 'react-zoom-pan-pinch';
import { useMapHandlers } from '../../handlers/useMapHandlers';
import type { Stall } from '../../types';
import EstablishmentFilter from '../map/EstablishmentFilter';
import MapLegend from '../map/MapLegend';
import MapMarker from '../map/MapMarker';
import ZoomControls from '../map/ZoomControls';
import VendorDrawer from '../VendorDrawer';
import VendorStallDrawer from '../VendorStallDrawer';
import { transformStallData } from './common/utils';

interface StallSelectionStepProps {
    stalls: Stall[];
    selectedStall: string | undefined;
    onStallSelect: (stallId: string) => void;
    onMapInteraction?: () => void;
}

interface MapContentProps {
    stalls: Stall[] | null;
    selectedStall: string | undefined;
    onStallSelect: (stallId: string) => void;
    markerPos: { x: number; y: number } | null;
    handleSvgLoad: (e: React.SyntheticEvent<HTMLObjectElement>) => void;
    checkingStall: boolean;
    currentMapUrl: string;
}

const MapContent: React.FC<MapContentProps> = ({
    selectedStall,
    markerPos,
    handleSvgLoad,
    checkingStall,
    currentMapUrl,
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
                        data={currentMapUrl}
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
    onMapInteraction,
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
            (stall: Stall) => stall.establishment === selectedEstablishment,
        );
    }, [stalls, selectedEstablishment]);

    // Get current map URL based on selected establishment
    const currentMapUrl = useMemo(() => {
        if (selectedEstablishment === 'all') {
            return ESTABLISHMENT_MAPS.public_gymnasium;
        }
        return (
            ESTABLISHMENT_MAPS[
                selectedEstablishment as keyof typeof ESTABLISHMENT_MAPS
            ] || ESTABLISHMENT_MAPS.public_gymnasium
        );
    }, [selectedEstablishment]);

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

    const {
        markerPos,
        handleSvgLoad,
        isFullyLoaded,
        error,
        checkingStall,
        isDrawerOpen,
        selectedStallData,
        clearSelection,
        updateStallSelectionVisuals,
    } = useMapHandlers({
        stalls: transformedStalls,
        selectedStall: selectedStall, // Pass selected stall from form
        onStallSelect: (stallId) => {
            onStallSelect(stallId);
            onMapInteraction?.();
        },
    });

    return (
        <LoadingAndErrorState
            isLoading={!isFullyLoaded}
            error={error}
            loadingMessage="Loading stall data..."
            className="h-[calc(100vh-280px)] min-h-[400px] max-h-[800px] bg-gray-100"
        >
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
                            checkingStall={!!checkingStall}
                            currentMapUrl={currentMapUrl}
                        />
                    </TransformWrapper>
                </div>
            </div>

            {/* Vendor Stall Drawer */}
            <VendorDrawer isOpen={isDrawerOpen} onClose={clearSelection}>
                {selectedStallData && (
                    <VendorStallDrawer
                        stall={selectedStallData}
                        currentEstablishment={selectedEstablishment}
                        onStallSelect={(stallId) => {
                            onStallSelect(stallId);
                            onMapInteraction?.();
                        }}
                        onUpdateStallVisuals={updateStallSelectionVisuals}
                        selectedStall={selectedStall}
                        onClose={clearSelection}
                    />
                )}
            </VendorDrawer>
        </LoadingAndErrorState>
    );
};

export default StallSelectionStep;
