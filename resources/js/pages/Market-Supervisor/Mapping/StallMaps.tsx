import { Head } from '@inertiajs/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactZoomPanPinchContentRef } from 'react-zoom-pan-pinch';

import { useSidebar } from '@/components/ui/sidebar';
import { getEstablishmentDisplayName } from '@/consts/establishments';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import AssignStallsModal from './components/AssignStallsModal';
import BulkEditDrawer from './components/BulkEditDrawer';
import Drawer from './components/Drawer';
import DrawerForm from './components/DrawerForm';
import Header from './components/Header';
import MapContainer from './components/MapContainer';
import MapTooltip from './components/MapTooltip';
import OccupancySummaryBar from './components/OccupancySummaryBar';
import OverdueVendorAlert from './components/OverdueVendorAlert';
import StallDrawer from './components/StallDrawer';
import { useStallMapping } from './hooks/useStallMapping';
import type { BulkAssignStallsFormData, Section, Stall } from './types';
import { ESTABLISHMENT_MAPS, ESTABLISHMENT_SVG_DIMENSIONS } from './types';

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
    const transformRef = useRef<ReactZoomPanPinchContentRef | null>(null);

    useEffect(() => {
        setOpen(false);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    const [selectedEstablishment, setSelectedEstablishment] =
        useState<string>('public_gymnasium');

    // Filter stalls by selected establishment
    const filteredStalls = useMemo(() => {
        const effective =
            selectedEstablishment === 'all'
                ? 'public_gymnasium'
                : selectedEstablishment;
        return initialStalls.filter(
            (stall) => stall.establishment === effective,
        );
    }, [initialStalls, selectedEstablishment]);

    // Get current map + natural SVG dimensions based on selected establishment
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

    /**
     * Calculate the initial zoom and minimum zoom for the map container.
     *
     * For small SVGs (gymnasium ~2000px): start at scale 1, user zooms in for detail.
     * For large SVGs (public market ~15000px): start zoomed OUT to fit the full
     * overview in the container — exactly like Google Maps opening on a city.
     * Users can then zoom in to individual stalls.
     *
     * Container height is ~73vh ≈ 600px on most screens.
     * Container width is roughly window.innerWidth minus sidebar (~1000px).
     */
    const mapZoomParams = useMemo(() => {
        const effective =
            selectedEstablishment === 'all'
                ? 'public_gymnasium'
                : selectedEstablishment;
        const dims = ESTABLISHMENT_SVG_DIMENSIONS[effective];

        if (!dims) {
            // Unknown establishment — use safe defaults
            return {
                initialScale: 1,
                minScale: 0.1,
                svgNaturalWidth: undefined,
                svgNaturalHeight: undefined,
            };
        }

        // Estimate the visible container dimensions (sidebar ~56px, padding ~20px)
        const containerW = Math.max(
            600,
            (typeof window !== 'undefined' ? window.innerWidth : 1200) - 80,
        );
        const containerH = Math.max(
            400,
            typeof window !== 'undefined' ? window.innerHeight * 0.73 : 600,
        );

        // Scale needed to fit the FULL SVG into the container (fit-overview)
        const scaleToFitW = containerW / dims.width;
        const scaleToFitH = containerH / dims.height;
        const fitScale = Math.min(scaleToFitW, scaleToFitH);

        // For small maps (fit already >= 0.8): start at 1 (full detail)
        // For large maps: start at fitScale so user sees the whole floor plan first
        const initialScale =
            fitScale >= 0.8 ? 1 : parseFloat(fitScale.toFixed(3));

        // minScale = slightly smaller than fit so user can zoom out a bit more
        const minScale = parseFloat((fitScale * 0.6).toFixed(3));
        const maxScale = fitScale >= 0.8 ? 3.0 : 2.5;

        return {
            initialScale,
            minScale: Math.max(minScale, 0.02),
            maxScale,
            svgNaturalWidth: dims.width,
            svgNaturalHeight: dims.height,
        };
    }, [selectedEstablishment]);

    const [searchQuery, setSearchQuery] = useState<string>('');
    const [activeStatusFilter, setActiveStatusFilter] = useState<string | null>(
        null,
    );
    const [selectedSectionId, setSelectedSectionId] = useState<number | null>(
        null,
    );

    // Reset section filter when establishment changes
    useEffect(() => {
        setSelectedSectionId(null);
    }, [selectedEstablishment]);

    const {
        selectedStall,
        occupiedStalls,
        markerPos,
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
        isAssignStallsModalOpen,
        bulkFormData,
        isBulkSubmitting,
        bulkSubmitError,
        bulkSubmitSuccess,
        hoveredCellId,
        hoverPosition,
        mapRef,
        stallMap,
        svgElementsRef,
        clearSelection,
        initSvgInteraction,
        handleFormChange,
        handleFormSubmit,
        setIsEditMode,
        toggleBulkEditMode,
        clearBulkSelection,
        handleBulkFormChange,
        handleBulkFormSubmit,
        setIsBulkEditModalOpen,
        setIsAssignStallsModalOpen,
        saveBulkAssignStalls,
    } = useStallMapping({
        initialStalls: filteredStalls,
        currentEstablishment: selectedEstablishment,
        transformRef,
    });

    // Find all overdue stalls across ALL establishments
    const allOverdueStalls = useMemo(() => {
        return initialStalls.filter((stall) => {
            const isAssigned = Boolean(
                stall.stall_number && stall.stall_number.trim().length > 0,
            );
            return (
                isAssigned &&
                (stall.status === 'missed_payments' ||
                    stall.payment_status === 'overdue')
            );
        });
    }, [initialStalls]);

    const effectiveEstablishment =
        selectedEstablishment === 'all'
            ? 'public_gymnasium'
            : selectedEstablishment;

    // Overdue stalls in current facility (taking section filter into account)
    const currentOverdueStalls = useMemo(() => {
        return allOverdueStalls.filter((stall) => {
            const matchesEst = stall.establishment === effectiveEstablishment;
            const matchesSection =
                effectiveEstablishment !== 'public_market' ||
                !selectedSectionId ||
                stall.section_id === selectedSectionId;
            return matchesEst && matchesSection;
        });
    }, [allOverdueStalls, effectiveEstablishment, selectedSectionId]);

    // Overdue stalls in other facilities
    const otherOverdueStalls = useMemo(() => {
        return allOverdueStalls.filter(
            (stall) => stall.establishment !== effectiveEstablishment,
        );
    }, [allOverdueStalls, effectiveEstablishment]);

    // Primary other facility with overdue stalls
    const primaryOtherEstablishment = useMemo(() => {
        if (otherOverdueStalls.length === 0) return null;
        const targetKey = otherOverdueStalls[0].establishment || 'public_market';
        return {
            key: targetKey,
            name: getEstablishmentDisplayName(targetKey),
        };
    }, [otherOverdueStalls]);

    // 1-Click switch facility and locate overdue vendor
    const handleSwitchToOther = useCallback((targetKey: string) => {
        setSelectedEstablishment(targetKey);
        setActiveStatusFilter('missed_payments');
        if (targetKey !== 'public_market') {
            setSelectedSectionId(null);
        }
    }, []);

    // Auto-focus camera on target stall (zoom to stall)
    const zoomToStall = useCallback(
        (svgCellId: string, withDrawer: boolean = isDrawerOpen) => {
            if (!transformRef.current || !svgElementsRef.current) return;
            const cellEl = svgElementsRef.current.get(svgCellId);
            if (!cellEl) return;
            const rect = cellEl.querySelector('rect') as SVGRectElement | null;
            if (!rect) return;

            try {
                const bbox = rect.getBBox();
                const centerX = bbox.x + bbox.width / 2;
                const centerY = bbox.y + bbox.height / 2;

                const wrapperW = mapRef.current?.clientWidth || 1000;
                const wrapperH = mapRef.current?.clientHeight || 600;

                // When drawer is open (or opening), it occupies 450px on desktop (or 400px on sm) on the right side.
                // Center the stall in the visible open portion of the map so it is clearly visible!
                const drawerWidth = withDrawer
                    ? wrapperW >= 768
                        ? 450
                        : wrapperW >= 640
                          ? 400
                          : 0
                    : 0;
                const visibleCenterX = Math.max(
                    (wrapperW - drawerWidth) / 2,
                    200,
                );

                const currentZoom =
                    transformRef.current.instance?.transformState?.scale ||
                    mapZoomParams.initialScale ||
                    1;
                const targetScale = currentZoom < 0.7 ? 0.9 : currentZoom;

                const targetX = -(centerX * targetScale) + visibleCenterX;
                const targetY = -(centerY * targetScale) + wrapperH / 2;

                const isMobileScreen =
                    typeof window !== 'undefined' && window.innerWidth < 640;
                const animationDuration = isMobileScreen ? 0 : 350;

                transformRef.current.setTransform(
                    targetX,
                    targetY,
                    targetScale,
                    animationDuration,
                    'easeOut',
                );
            } catch (e) {
                console.warn('Failed to auto-focus camera on stall:', e);
            }
        },
        [mapRef, svgElementsRef, mapZoomParams.initialScale, isDrawerOpen],
    );

    // Auto-focus on selected stall when selectedStall changes
    useEffect(() => {
        if (selectedStall) {
            zoomToStall(selectedStall, true);
        }
    }, [selectedStall, zoomToStall]);

    // Keyboard navigation: Escape key dismisses stall details drawer and clear selection
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                if (isDrawerOpen) {
                    clearSelection();
                    setIsEditMode(false);
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isDrawerOpen, clearSelection, setIsEditMode]);

    // Hovered stall data lookup
    const hoveredStall = useMemo(() => {
        if (!hoveredCellId) return null;
        return stallMap.get(hoveredCellId) || null;
    }, [hoveredCellId, stallMap]);

    // Handle search query, status filter, and section filter on SVG elements
    useEffect(() => {
        if (!svgElementsRef.current) return;
        const query = searchQuery.trim().toLowerCase();
        const occupiedSet = new Set(occupiedStalls);
        const matchedCellIds: string[] = [];

        const isFiltering = Boolean(
            query ||
            activeStatusFilter ||
            (selectedEstablishment === 'public_market' && selectedSectionId),
        );

        svgElementsRef.current.forEach((el, id) => {
            // Guard against parent layer containers
            if (id === '0' || id === '1' || el.querySelector('[data-cell-id]'))
                return;

            const rect = el.querySelector('rect') as SVGRectElement | null;
            if (!rect) return;

            const svgEl = el as SVGElement;
            const stallData = stallMap.get(id);
            const isAssigned = Boolean(stallData && stallData.stall_number);

            const stallNum = stallData?.stall_number.toLowerCase() || '';
            const vendorName = stallData?.vendor?.name?.toLowerCase() || '';
            const businessName =
                stallData?.vendor?.business_name?.toLowerCase() || '';

            const isMatchSearch =
                !query ||
                (isAssigned &&
                    (stallNum.includes(query) ||
                        vendorName.includes(query) ||
                        businessName.includes(query)));

            const isOccupied =
                isAssigned &&
                (stallData?.status === 'occupied' ||
                    stallData?.status === 'missed_payments' ||
                    occupiedSet.has(id));

            const effectiveStatus = !isAssigned
                ? null
                : stallData?.status || (isOccupied ? 'occupied' : 'available');

            const isMatchStatus =
                !activeStatusFilter ||
                (isAssigned &&
                    (activeStatusFilter === 'occupied'
                        ? isOccupied
                        : effectiveStatus === activeStatusFilter));

            const isMatchSection =
                selectedEstablishment !== 'public_market' ||
                !selectedSectionId ||
                (isAssigned && stallData?.section_id === selectedSectionId);

            const isMatch = isMatchSearch && isMatchStatus && isMatchSection;

            if (!isFiltering) {
                // Normal state - all stalls visible at standard appearance
                svgEl.style.opacity = '1';
                svgEl.style.filter = '';
                svgEl.style.transition = 'opacity 0.2s ease';
                rect.style.opacity = '1';
                if (!isBulkEditMode) {
                    rect.style.filter = '';
                    rect.style.stroke = '#374151';
                    rect.style.strokeWidth = '1';
                }
            } else if (isMatch && isAssigned) {
                matchedCellIds.push(id);
                // Matched stall - clearly highlight it with bright outline and subtle single-pass glow
                svgEl.style.opacity = '1';
                svgEl.style.filter = '';
                svgEl.style.transition = 'opacity 0.2s ease';
                rect.style.opacity = '1';
                rect.style.stroke = '#3b82f6';
                rect.style.strokeWidth = '2.5px';
                rect.style.filter = 'drop-shadow(0 0 6px rgba(59, 130, 246, 0.75))';
            } else {
                // Non-matching stall - cleanly dimmed via GPU composite opacity (no multi-pass filter thrashing)
                svgEl.style.opacity = '0.35';
                svgEl.style.filter = '';
                svgEl.style.transition = 'opacity 0.2s ease';
                rect.style.opacity = '0.35';
                rect.style.stroke = 'rgba(30, 41, 59, 0.7)';
                rect.style.strokeWidth = '1px';
                rect.style.filter = '';
            }
        });

        // Auto-focus camera if exactly 1 stall matches search query or status filter (e.g. 1 overdue vendor)
        if ((query || activeStatusFilter) && matchedCellIds.length === 1) {
            zoomToStall(matchedCellIds[0]);
        }
    }, [
        searchQuery,
        activeStatusFilter,
        selectedSectionId,
        selectedEstablishment,
        stallMap,
        occupiedStalls,
        svgElementsRef,
        isBulkEditMode,
        zoomToStall,
    ]);

    // Wrapper function for bulk form submit to match expected signature
    const handleBulkSubmit = () => {
        handleBulkFormSubmit(selectedStalls, bulkFormData);
    };

    return (
        <>
            <Head title="Stall Mapping" />

            {/* Immersive Fullscreen Focus Mode on All Screen Sizes */}
            <div className="fixed inset-0 z-50 flex flex-col bg-slate-100 dark:bg-[#070A10] text-slate-900 dark:text-slate-100 transition-colors duration-300 overflow-hidden">
                {/* Top Brand Hairline Gradient */}
                <div className="absolute top-0 inset-x-0 h-[2.5px] bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500 z-50" />

                {/* Floating Header */}
                <Header
                    selectedEstablishment={selectedEstablishment}
                    setSelectedEstablishment={setSelectedEstablishment}
                    availableEstablishments={availableEstablishments}
                    isBulkEditMode={isBulkEditMode}
                    selectedStalls={selectedStalls}
                    toggleBulkEditMode={toggleBulkEditMode}
                    clearBulkSelection={clearBulkSelection}
                    setIsBulkEditModalOpen={setIsBulkEditModalOpen}
                    setIsAssignStallsModalOpen={setIsAssignStallsModalOpen}
                    searchQuery={searchQuery}
                    setSearchQuery={setSearchQuery}
                    sections={sections}
                    selectedSectionId={selectedSectionId}
                    setSelectedSectionId={setSelectedSectionId}
                />

                {/* Floating Overdue Vendor Alert (Top-Left) */}
                <OverdueVendorAlert
                    currentCount={currentOverdueStalls.length}
                    otherCount={otherOverdueStalls.length}
                    otherEstablishmentKey={primaryOtherEstablishment?.key}
                    otherEstablishmentName={primaryOtherEstablishment?.name}
                    isActive={activeStatusFilter === 'missed_payments'}
                    onToggleCurrent={() =>
                        setActiveStatusFilter((prev) =>
                            prev === 'missed_payments' ? null : 'missed_payments',
                        )
                    }
                    onSwitchToOther={handleSwitchToOther}
                />

                {/* Floating Occupancy KPI Summary Capsule (Bottom-Center) */}
                <OccupancySummaryBar
                    stalls={Array.from(stallMap.values())}
                    occupiedStalls={occupiedStalls}
                    activeStatusFilter={activeStatusFilter}
                    setActiveStatusFilter={setActiveStatusFilter}
                    currentEstablishment={selectedEstablishment}
                    selectedSectionId={selectedSectionId}
                />

                {/* Hover Tooltip */}
                <MapTooltip
                    hoveredCellId={hoveredCellId}
                    position={hoverPosition}
                    stall={hoveredStall}
                    isOccupied={
                        hoveredCellId
                            ? occupiedStalls.includes(hoveredCellId) ||
                              hoveredStall?.status === 'occupied' ||
                              hoveredStall?.status === 'missed_payments'
                            : false
                    }
                    sections={sections}
                />

                {/* Map Container with Loading and Error States */}
                <div className="w-full h-full flex-1 relative">
                    {isLoading ? (
                        <div className="flex items-center justify-center h-full bg-slate-900">
                            <div className="text-center">
                                <div className="animate-spin rounded-full h-8 w-8 border-3 border-blue-500 border-t-transparent mx-auto mb-2"></div>
                                <p className="text-xs text-gray-300 font-medium">
                                    Loading stall data...
                                </p>
                            </div>
                        </div>
                    ) : error ? (
                        <div className="flex items-center justify-center h-full bg-slate-900">
                            <div className="text-center max-w-sm mx-4">
                                <div className="text-red-500 mb-2">
                                    <svg
                                        className="w-8 h-8 mx-auto"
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
                                <p className="text-xs text-gray-300 font-medium">
                                    {error}
                                </p>
                            </div>
                        </div>
                    ) : (
                        <MapContainer
                            mapRef={mapRef}
                            currentMap={currentMap}
                            onSvgReady={initSvgInteraction}
                            markerPos={markerPos}
                            selectedStall={selectedStall}
                            initialScale={mapZoomParams.initialScale}
                            minScale={mapZoomParams.minScale}
                            maxScale={mapZoomParams.maxScale}
                            svgNaturalWidth={mapZoomParams.svgNaturalWidth}
                            svgNaturalHeight={mapZoomParams.svgNaturalHeight}
                            establishmentName={selectedEstablishment}
                            transformComponentRef={transformRef}
                            isDrawerOpen={isDrawerOpen}
                        />
                    )}
                </div>
            </div>

            {/* Stall Drawer */}
            <Drawer isOpen={isDrawerOpen} onClose={clearSelection}>
                {stall && !isEditMode ? (
                    /* View Mode - Show Stall Drawer */
                    <StallDrawer
                        stall={stall}
                        isFetchingStall={isFetchingStall}
                        sections={sections}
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
                establishments={availableEstablishments}
                isSubmitting={isBulkSubmitting}
                submitError={bulkSubmitError}
                submitSuccess={bulkSubmitSuccess}
                onClose={() => setIsBulkEditModalOpen(false)}
                onFormChange={handleBulkFormChange}
                onSubmit={handleBulkSubmit}
            />

            {/* Assign Stalls to Floor Plan Modal (Bulk Cell Mapping) */}
            <AssignStallsModal
                isOpen={isAssignStallsModalOpen}
                selectedStalls={
                    selectedStalls.size > 0
                        ? selectedStalls
                        : selectedStall
                          ? new Set([selectedStall])
                          : new Set()
                }
                stallMap={stallMap}
                currentEstablishment={selectedEstablishment}
                sections={sections}
                isSubmitting={isBulkSubmitting}
                submitError={bulkSubmitError}
                submitSuccess={bulkSubmitSuccess}
                onClose={() => setIsAssignStallsModalOpen(false)}
                onSubmit={(formData: BulkAssignStallsFormData) => {
                    saveBulkAssignStalls(formData);
                }}
            />

            {/* Animations */}
            <style>{`
                @keyframes markerPop {
                    0%   { transform: translate(-50%, -80%) scale(0.5); opacity: 0; }
                    100% { transform: translate(-50%, -100%) scale(1);  opacity: 1; }
                }
            `}</style>
        </>
    );
}

StallMap.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);
