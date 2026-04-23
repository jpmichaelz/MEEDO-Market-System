import { useCallback } from 'react';

import type { Stall } from '../types';
import { getStallStatusSvg } from '../types';

export interface StallFormData {
    stall_number: string;
    status: 'available' | 'occupied' | 'reserved' | 'maintenance';
    rental_rate?: number;
    establishment: string;
    section_id?: number;
}

export const useVisualHandler = () => {
    // Get SVG path for stall status - memoized
    const getStallStatusPath = useCallback((status: string, isOccupied: boolean): string =>
        getStallStatusSvg(status, isOccupied), []);

    // Apply stall styling - memoized with optimization to prevent unnecessary DOM changes
    const applyStallStyling = useCallback((el: Element, svgPath: string) => {
        const rect = el as SVGRectElement;
        
        // Check if the same image is already applied to avoid unnecessary DOM manipulation
        const existingImage = rect.parentElement?.querySelector('image.stall-status-image');
        if (existingImage && existingImage.getAttribute('href') === svgPath) {
            return; // Skip if same image is already applied
        }
        
        // Remove existing image if different
        if (existingImage) {
            existingImage.remove();
        }
        
        // Get the rect's dimensions and position
        const rectBBox = rect.getBBox();
        
        // Create image element
        const image = document.createElementNS('http://www.w3.org/2000/svg', 'image');
        image.setAttribute('href', svgPath);
        image.setAttribute('x', rectBBox.x.toString());
        image.setAttribute('y', rectBBox.y.toString());
        image.setAttribute('width', rectBBox.width.toString());
        image.setAttribute('height', rectBBox.height.toString());
        image.setAttribute('class', 'stall-status-image');
        image.style.pointerEvents = 'none';
        
        // Insert the image after the rect
        rect.parentNode?.insertBefore(image, rect.nextSibling);
        
        // Hide the original rect fill
        rect.style.fill = 'transparent';
        rect.style.stroke = '#374151';
        rect.style.strokeWidth = '1';
    }, []);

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
    setFormData: (data: StallFormData | ((prev: StallFormData) => StallFormData)) => void,
    setIsEditMode: (edit: boolean) => void,
    getAutoSectionId: (establishment: string) => number,
    applyStallStyling: (el: Element, svgPath: string) => void,
    getStallStatusPath: (status: string, isOccupied: boolean) => string
) => {
    // Helper function to get stall number prefix based on establishment
    const getStallNumberPrefix = (establishment: string): string => {
        const prefixMap: { [key: string]: string } = {
            'public_gymnasium': 'GYM-',
            'lambago_cafe': 'Lambago-',
            'public_market': 'PM-',
            'bus_terminal': 'BT-'
        };
        // Handle 'all' case by defaulting to public_gymnasium
        const effectiveEstablishment = establishment === 'all' ? 'public_gymnasium' : establishment;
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

                console.log('SVG stall clicked:', svgCellId);
                setSelectedStall(svgCellId);
                setIsDrawerOpen(true);
                console.log('Drawer should be opening now');

                // Use cached stall data first, no API call needed for initial display
                const stallData = stallMap.get(svgCellId);
                setSelectedStallData(stallData || null);

                // Initialize form data immediately with cached data
                if (stallData) {
                    // Update mode - pre-fill form with existing data
                    setFormData({
                        stall_number: stallData.stall_number,
                        status: stallData.status,
                        rental_rate: stallData.rental_rate || 0,
                        establishment: stallData.establishment,
                        section_id: stallData.section_id,
                    });
                    setIsEditMode(false); // Show view mode first
                } else {
                    // Create mode - empty form with defaults and auto-assigned section
                    const effectiveEstablishment = currentEstablishment === 'all' ? 'public_gymnasium' : currentEstablishment;
                    const autoSectionId = getAutoSectionId(effectiveEstablishment);
                    const stallPrefix = getStallNumberPrefix(effectiveEstablishment);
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
                    applyStallStyling(rect, getStallStatusPath(stallData.status ?? 'available', occupiedSet.has(id)));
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
