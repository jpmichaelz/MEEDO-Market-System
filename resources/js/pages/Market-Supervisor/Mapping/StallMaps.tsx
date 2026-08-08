import { Head } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';

import { useSidebar } from '@/components/ui/sidebar';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import BulkEditDrawer from './components/BulkEditDrawer';
import Drawer from './components/Drawer';
import DrawerForm from './components/DrawerForm';
import Header from './components/Header';
import MapContainer from './components/MapContainer';
import MapTooltip from './components/MapTooltip';
import OccupancySummaryBar from './components/OccupancySummaryBar';
import StallDrawer from './components/StallDrawer';
import { useStallMapping } from './hooks/useStallMapping';
import type { Section, Stall } from './types';
import { ESTABLISHMENT_MAPS } from './types';

const breadcrumbs = [
    { title: 'Stall Mapping', href: '/market-supervisor/mapping' },
];

interface StallMapsProps {
    stalls: Stall[];
    establishments: string[];
    sections: Section[];
}

export default function StallMap({
    stalls: initialStalls,
    establishments: availableEstablishments,
    sections,
}: StallMapsProps) {
    const { setOpen } = useSidebar();

    useEffect(() => {
        setOpen(false);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    const [selectedEstablishment, setSelectedEstablishment] =
        useState<string>('all');

    // Filter stalls by selected establishment
    const filteredStalls = useMemo(() => {
        if (selectedEstablishment === 'all') {
            return initialStalls;
        }
        return initialStalls.filter(
            (stall) => stall.establishment === selectedEstablishment,
        );
    }, [initialStalls, selectedEstablishment]);

    // Get current map based on selected establishment
    const currentMap = useMemo(() => {
        if (selectedEstablishment === 'all') {
            return ESTABLISHMENT_MAPS.public_gymnasium; // Default to public gymnasium
        }
        return (
            ESTABLISHMENT_MAPS[
                selectedEstablishment as keyof typeof ESTABLISHMENT_MAPS
            ] || ESTABLISHMENT_MAPS.public_gymnasium
        );
    }, [selectedEstablishment]);

    const [searchQuery, setSearchQuery] = useState<string>('');
    const [activeStatusFilter, setActiveStatusFilter] = useState<string | null>(
        null,
    );

    const {
        selectedStall,
        occupiedStalls,
        markerPos,
        currentScale,
        isLoading,
        error,
        isDrawerOpen,
        isEditMode,
        isFetchingStall,
        isSubmitting,
        submitError,
        submitSuccess,
        selectedStallData: stall,
        formData,
        isBulkEditMode,
        selectedStalls,
        isBulkEditModalOpen,
        bulkFormData,
        isBulkSubmitting,
        bulkSubmitError,
        bulkSubmitSuccess,
        hoveredCellId,
        hoverPosition,
        mapRef,
        stallMap,
        svgElementsRef,
        setCurrentScale,
        clearSelection,
        handleSvgLoad,
        handleFormChange,
        handleFormSubmit,
        setIsEditMode,
        toggleBulkEditMode,
        clearBulkSelection,
        handleBulkFormChange,
        handleBulkFormSubmit,
        setIsBulkEditModalOpen,
    } = useStallMapping({
        initialStalls: filteredStalls,
        currentEstablishment: selectedEstablishment,
    });

    // Hovered stall data lookup
    const hoveredStall = useMemo(() => {
        if (!hoveredCellId) return null;
        return stallMap.get(hoveredCellId) || null;
    }, [hoveredCellId, stallMap]);

    // Handle search query and status filter on SVG elements
    useMemo(() => {
        if (!svgElementsRef.current) return;
        const query = searchQuery.trim().toLowerCase();
        const occupiedSet = new Set(occupiedStalls);

        svgElementsRef.current.forEach((el, id) => {
            const rect = el.querySelector('rect') as SVGRectElement | null;
            if (!rect) return;

            const stallData = stallMap.get(id);
            const stallNum =
                stallData?.stall_number.toLowerCase() || id.toLowerCase();
            const vendorName = stallData?.vendor?.name?.toLowerCase() || '';
            const businessName =
                stallData?.vendor?.business_name?.toLowerCase() || '';

            const isMatchSearch =
                !query ||
                stallNum.includes(query) ||
                vendorName.includes(query) ||
                businessName.includes(query);

            const isOccupied =
                occupiedSet.has(id) || stallData?.status === 'occupied';
            const effectiveStatus = isOccupied
                ? 'occupied'
                : stallData?.status || 'available';

            const isMatchStatus =
                !activeStatusFilter || effectiveStatus === activeStatusFilter;

            if (isMatchSearch && isMatchStatus) {
                rect.style.opacity = '1';
                if (query || activeStatusFilter) {
                    rect.style.filter =
                        'drop-shadow(0 0 6px rgba(59, 130, 246, 0.9))';
                    rect.style.strokeWidth = '2';
                } else if (!isBulkEditMode) {
                    rect.style.filter = '';
                }
            } else {
                rect.style.opacity = '0.25';
                rect.style.filter = '';
            }
        });
    }, [
        searchQuery,
        activeStatusFilter,
        stallMap,
        occupiedStalls,
        svgElementsRef,
        isBulkEditMode,
    ]);

    // Wrapper function for bulk form submit to match expected signature
    const handleBulkSubmit = () => {
        handleBulkFormSubmit(selectedStalls, bulkFormData);
    };

    return (
        <>
            <Head title="Stall Mapping" />

            {/* Hover Tooltip Overlay */}
            <MapTooltip
                hoveredCellId={hoveredCellId}
                position={hoverPosition}
                stall={hoveredStall}
                isOccupied={
                    hoveredCellId
                        ? occupiedStalls.includes(hoveredCellId)
                        : false
                }
            />

            <div className="p-1.5 sm:p-2 md:p-2.5 bg-gray-50 dark:bg-gray-900 min-h-screen transition-colors duration-300">
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xs border border-gray-200 dark:border-gray-700 overflow-hidden transition-all duration-300">
                    {/* Header */}
                    <Header
                        selectedEstablishment={selectedEstablishment}
                        setSelectedEstablishment={setSelectedEstablishment}
                        availableEstablishments={availableEstablishments}
                        isBulkEditMode={isBulkEditMode}
                        selectedStalls={selectedStalls}
                        toggleBulkEditMode={toggleBulkEditMode}
                        clearBulkSelection={clearBulkSelection}
                        setIsBulkEditModalOpen={setIsBulkEditModalOpen}
                        searchQuery={searchQuery}
                        setSearchQuery={setSearchQuery}
                    />

                    {/* Occupancy KPI Summary Bar */}
                    <div className="px-2.5 sm:px-3 pt-2">
                        <OccupancySummaryBar
                            stalls={filteredStalls}
                            occupiedStalls={occupiedStalls}
                            activeStatusFilter={activeStatusFilter}
                            setActiveStatusFilter={setActiveStatusFilter}
                        />
                    </div>

                    {/* Map Container with Loading and Error States */}
                    <div className="p-2 sm:p-2.5 relative min-h-[300px] md:min-h-[350px]">
                        {isLoading ? (
                            <div className="flex items-center justify-center h-[300px] md:h-[350px] bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
                                <div className="text-center">
                                    <div className="animate-spin rounded-full h-7 w-7 border-3 border-blue-600 border-t-transparent mx-auto mb-2"></div>
                                    <p className="text-xs text-gray-600 dark:text-gray-400 font-medium">
                                        Loading stall data...
                                    </p>
                                </div>
                            </div>
                        ) : error ? (
                            <div className="flex items-center justify-center h-[300px] md:h-[350px] bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
                                <div className="text-center max-w-sm mx-4">
                                    <div className="text-red-600 mb-2">
                                        <svg
                                            className="w-7 h-7 mx-auto"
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
                                    <p className="text-xs text-gray-600 dark:text-gray-400 font-medium">
                                        {error}
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <MapContainer
                                mapRef={mapRef}
                                currentMap={currentMap}
                                currentScale={currentScale}
                                setCurrentScale={setCurrentScale}
                                handleSvgLoad={handleSvgLoad}
                                markerPos={markerPos}
                                selectedStall={selectedStall}
                            />
                        )}
                    </div>
                </div>
            </div>

            {/* Stall Drawer */}
            <Drawer isOpen={isDrawerOpen} onClose={clearSelection}>
                {stall && !isEditMode ? (
                    /* View Mode - Show Stall Drawer */
                    <StallDrawer
                        stall={stall}
                        isFetchingStall={isFetchingStall}
                        onEditStall={() => setIsEditMode(true)}
                        onClose={clearSelection}
                    />
                ) : (
                    /* Edit/Create Mode - Show Stall Form */
                    <DrawerForm
                        stall={stall}
                        formData={formData}
                        isFetchingStall={isFetchingStall}
                        isSubmitting={isSubmitting}
                        submitError={submitError}
                        submitSuccess={submitSuccess}
                        occupiedStalls={occupiedStalls}
                        availableEstablishments={availableEstablishments}
                        currentEstablishment={selectedEstablishment}
                        sections={sections}
                        onClose={() => {
                            clearSelection();
                            setIsEditMode(false);
                        }}
                        onFormChange={handleFormChange}
                        onSubmit={handleFormSubmit}
                    />
                )}
            </Drawer>

            {/* Bulk Edit Modal */}
            <BulkEditDrawer
                isOpen={isBulkEditModalOpen}
                selectedCount={selectedStalls.size}
                formData={bulkFormData}
                isSubmitting={isBulkSubmitting}
                submitError={bulkSubmitError}
                submitSuccess={bulkSubmitSuccess}
                establishments={availableEstablishments}
                onClose={() => setIsBulkEditModalOpen(false)}
                onFormChange={handleBulkFormChange}
                onSubmit={handleBulkSubmit}
            />

            {/* Animations */}
            <style>{`
                @keyframes markerPop {
                    0%   { transform: translate(-50%, -80%) scale(0.5); opacity: 0; }
                    100% { transform: translate(-50%, -100%) scale(1);  opacity: 1; }
                }
                @keyframes fadeIn {
                    0% { opacity: 0; transform: translateY(10px); }
                    100% { opacity: 1; transform: translateY(0); }
                }
                @keyframes slideIn {
                    0% { opacity: 0; transform: translateX(20px); }
                    100% { opacity: 1; transform: translateX(0); }
                }
                @keyframes fadeInDown {
                    0% { opacity: 0; transform: translateY(-10px); }
                    100% { opacity: 1; transform: translateY(0); }
                }
                .animate-fadeIn {
                    animation: fadeIn 0.3s ease-out;
                }
                .animate-slideIn {
                    animation: slideIn 0.4s ease-out;
                }
                .animate-fadeInDown {
                    animation: fadeInDown 0.3s ease-out;
                }
            `}</style>
        </>
    );
}

StallMap.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);
