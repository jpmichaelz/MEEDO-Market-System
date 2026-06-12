import { useCallback } from 'react';

import type { Stall } from '../types';
import { applyStallStyling, getStallStatusSvg } from '../types';

export interface StallFormData {
    stall_number: string;
    status: 'available' | 'occupied' | 'reserved' | 'maintenance';
    rental_rate?: number;
    establishment: string;
    section_id?: number | null;
}

export const useVisualHandler = () => {
    // Get SVG path for stall status - memoized
    const getStallStatusPath = useCallback(
        (status: string, isOccupied: boolean): string =>
            getStallStatusSvg(status, isOccupied),
        [],
    );

    return {
        getStallStatusPath,
        applyStallStyling,
    };
};

export const useSvgInteractionHandler = (
    mapRef: React.RefObject<HTMLDivElement | null>,
    svgElementsRef: React.RefObject<Map<string, Element> | null>,
    stallMap: Map<string, Stall>,
    occupiedSet: Set<string>,
    clearSelection: () => void,
    currentEstablishment: string,
    toggleStallSelection: (svgCellId: string) => void,
    isBulkEditModeRef: React.RefObject<boolean>,
    setMarkerPos: (pos: { x: number; y: number } | null) => void,
    setSelectedStall: (stall: string | null) => void,
    setIsDrawerOpen: (open: boolean) => void,
    setSelectedStallData: (data: Stall | null) => void,
    setFormData: (
        data: StallFormData | ((prev: StallFormData) => StallFormData),
    ) => void,
    setIsEditMode: (edit: boolean) => void,
    getAutoSectionId: (establishment: string) => number | null,
    applyStallStyling: (
        el: Element,
        svgPath: string,
        stallNumber?: string,
    ) => void,
    getStallStatusPath: (status: string, isOccupied: boolean) => string,
) => {
    // Helper function to get stall number prefix based on establishment
    const getStallNumberPrefix = (establishment: string): string => {
        const prefixMap: { [key: string]: string } = {
            public_gymnasium: 'GYM-',
            lambago_cafe_barangay_6: 'Lambago-',
            lambago_cafe_barangay_3: 'Lambago-',
            lambago_cafe: 'Lambago-',
            public_market: 'PM-',
            bus_terminal: 'BT-',
        };
        // Handle 'all' case by defaulting to public_gymnasium
        const effectiveEstablishment =
            establishment === 'all' ? 'public_gymnasium' : establishment;
        return prefixMap[effectiveEstablishment] || '';
    };
    const handleSvgLoad = useCallback(
        (e: React.SyntheticEvent<HTMLObjectElement>) => {
            const svgDoc = (e.target as HTMLObjectElement).contentDocument;
            if (!svgDoc) return;

            svgDoc.addEventListener('click', async (event) => {
                event.stopPropagation();

                // Find the closest element with a data-cell-id
                const target = event.target as SVGElement;
                const cellElement = target.closest('[data-cell-id]');

                if (!cellElement) {
                    if (!isBulkEditModeRef.current) {
                        clearSelection();
                    }
                    return;
                }

                // Only respond to elements that contain a <rect> (stall shapes)
                const rect = cellElement.querySelector('rect');
                if (!rect) {
                    if (!isBulkEditModeRef.current) {
                        clearSelection();
                    }
                    return;
                }

                const svgCellId = cellElement.getAttribute('data-cell-id');
                if (!svgCellId) return;

                // Handle bulk selection mode
                if (isBulkEditModeRef.current) {
                    toggleStallSelection(svgCellId);
                    return;
                }

                // Normal stall selection mode
                const svgObject = mapRef.current?.querySelector('object');
                const objectRect = svgObject?.getBoundingClientRect();
                const stallRect = cellElement.getBoundingClientRect();
                const mapRect = mapRef.current?.getBoundingClientRect();

                if (objectRect && mapRect) {
                    // Drawer doesn't need positioning - it slides in from the right

                    // Marker position (SVG-content-local)
                    setMarkerPos({
                        x: stallRect.left + stallRect.width / 2,
                        y: stallRect.top,
                    });
                }

                setSelectedStall(svgCellId);
                setIsDrawerOpen(true);

                // Use cached stall data first, but also fetch fresh data to ensure consistency
                const stallData = stallMap.get(svgCellId);
                setSelectedStallData(stallData || null);

                // Initialize form data immediately with cached data
                if (stallData) {
                    // Update mode - pre-fill form with existing data
                    setFormData({
                        stall_number: stallData.stall_number,
                        status: stallData.status,
                        rental_rate: Number(stallData.rental_rate) || 0,
                        establishment:
                            stallData.establishment ||
                            (currentEstablishment === 'all'
                                ? 'public_gymnasium'
                                : currentEstablishment),
                        section_id: stallData.section_id,
                    });
                    setIsEditMode(false); // Show view mode first

                    // FALLBACK: Fetch fresh data to ensure we have the latest assignment info
                    // This handles cases where the cache might be stale
                    const fetchFreshData = async () => {
                        try {
                            const url =
                                currentEstablishment === 'all'
                                    ? `/api/stalls/by-svg-cell/${encodeURIComponent(svgCellId)}`
                                    : `/api/stalls/by-svg-cell/${encodeURIComponent(svgCellId)}?establishment=${encodeURIComponent(currentEstablishment)}`;
                            const response = await fetch(url);
                            if (response.ok) {
                                const freshData = await response.json();
                                setSelectedStallData(freshData);
                                // Always update the form with fresh data to ensure consistency
                                setFormData({
                                    stall_number: freshData.stall_number,
                                    status: freshData.status,
                                    rental_rate:
                                        Number(freshData.rental_rate) || 0,
                                    establishment:
                                        freshData.establishment ||
                                        (currentEstablishment === 'all'
                                            ? 'public_gymnasium'
                                            : currentEstablishment),
                                    section_id: freshData.section_id,
                                });
                            }
                        } catch (err) {
                            console.warn(
                                'Failed to fetch fresh stall data:',
                                err,
                            );
                            // Continue with cached data if fetch fails
                        }
                    };
                    fetchFreshData();
                } else {
                    // Create mode - empty form with defaults and auto-assigned section
                    const effectiveEstablishment =
                        currentEstablishment === 'all'
                            ? 'public_gymnasium'
                            : currentEstablishment;
                    const autoSectionId = getAutoSectionId(
                        effectiveEstablishment,
                    );
                    const stallPrefix = getStallNumberPrefix(
                        effectiveEstablishment,
                    );
                    setFormData({
                        stall_number: stallPrefix,
                        status: 'available',
                        rental_rate: 0,
                        establishment: effectiveEstablishment,
                        section_id: autoSectionId,
                    });
                    setIsEditMode(true); // Show create form immediately
                }
            });

            // Cache + color all clickable stall elements
            svgElementsRef.current?.clear();
            svgDoc.querySelectorAll('[data-cell-id]').forEach((el) => {
                const id = el.getAttribute('data-cell-id');
                if (!id) return;

                // Only cache elements that have a rect child (stall shapes)
                const rect = el.querySelector('rect');
                if (!rect) return;

                svgElementsRef.current?.set(id, el);
                (el as HTMLElement).style.cursor = 'pointer';

                // If this SVG element is linked to a stall, apply SVG image
                const stallData = stallMap.get(id);
                if (stallData) {
                    applyStallStyling(
                        rect,
                        getStallStatusPath(
                            stallData.status ?? 'available',
                            occupiedSet.has(id),
                        ),
                        stallData.stall_number,
                    );
                }
            });
        },
        [
            stallMap,
            occupiedSet,
            clearSelection,
            currentEstablishment,
            toggleStallSelection,
            mapRef,
            setMarkerPos,
            setSelectedStall,
            setIsDrawerOpen,
            setSelectedStallData,
            setFormData,
            setIsEditMode,
            getAutoSectionId,
            applyStallStyling,
            getStallStatusPath,
            isBulkEditModeRef,
            svgElementsRef,
        ],
    );

    return {
        handleSvgLoad,
    };
};
