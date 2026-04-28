import { useCallback } from 'react';
import type { Stall } from '../types';
import { getStallStatusSvg } from '../types';

export interface VendorStallFormData {
    stall_number: string;
    status: 'available' | 'occupied' | 'reserved' | 'maintenance';
    rental_rate?: number;
    establishment: string;
    section_id?: number;
}

export const useVendorVisualHandler = () => {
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

export const useVendorSvgInteractionHandler = (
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
    setFormData: (data: VendorStallFormData | ((prev: VendorStallFormData) => VendorStallFormData)) => void,
    setIsEditMode: (edit: boolean) => void,
    getAutoSectionId: (establishment: string) => number,
    applyStallStyling: (el: Element, svgPath: string) => void,
    getStallStatusPath: (status: string, isOccupied: boolean) => string,
    onStallSelect: (stallId: string) => void,
    availableStalls: Stall[]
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

            // Wait for SVG to be fully loaded
            setTimeout(() => {
                // Add click listener to SVG document
                svgDoc.addEventListener('click', async (event) => {
                    event.stopPropagation();

                    const target = event.target as SVGElement;
                    
                    // Try multiple selectors to find stall elements
                    let cellElement = target.closest('[data-cell-id^="gym_"]');
                    if (!cellElement) {
                        cellElement = target.closest('g[data-cell-id]');
                    }
                    if (!cellElement) {
                        // Try to find parent with rect
                        let parent = target.parentElement;
                        while (parent && parent !== svgDoc.documentElement) {
                            const rect = parent.querySelector('rect');
                            if (rect && parent.getAttribute('data-cell-id')) {
                                cellElement = parent;
                                break;
                            }
                            parent = parent.parentElement;
                        }
                    }

                    if (!cellElement) return;

                    const dataCellId = cellElement.getAttribute('data-cell-id');
                    if (!dataCellId) return;

                    // Extract stall ID from various formats
                    let svgCellId = dataCellId;
                    if (dataCellId.startsWith('gym_')) {
                        svgCellId = dataCellId.replace('gym_', '');
                    } else if (dataCellId.includes('gym_')) {
                        const match = dataCellId.match(/gym_(\d+)/);
                        svgCellId = match ? match[1] : dataCellId;
                    }

                    // Store element reference
                    if (!svgElementsRef.current) {
                        svgElementsRef.current = new Map();
                    }
                    svgElementsRef.current.set(svgCellId, cellElement);

                    // In vendor mode, only allow selection of available stalls
                    const isAvailable = availableStalls.some(
                        (stall) =>
                            stall.id.toString() === svgCellId ||
                            stall.stall_number === `GYM-${svgCellId}` ||
                            stall.stall_number === svgCellId ||
                            (stall.name && stall.name.includes(svgCellId || '')),
                    );

                    if (!isAvailable) {
                        return; // Don't allow selection of unavailable stalls
                    }

                    // Get position for marker
                    const rect = cellElement.getBoundingClientRect();
                    const containerRect = (e.target as HTMLObjectElement).getBoundingClientRect();
                    
                    setMarkerPos({
                        x: rect.left + rect.width / 2 - containerRect.left,
                        y: rect.top - containerRect.top,
                    });

                    // Handle stall selection
                    if (isBulkEditModeRef.current) {
                        toggleStallSelection(svgCellId);
                    } else {
                        setSelectedStall(svgCellId);
                        setIsDrawerOpen(true);
                        onStallSelect(svgCellId);
                        
                        // Set form data for the selected stall
                        const stallData = stallMap.get(svgCellId);
                        if (stallData) {
                            setSelectedStallData(stallData);
                            setFormData({
                                stall_number: stallData.stall_number || `${getStallNumberPrefix(currentEstablishment)}${svgCellId}`,
                                status: stallData.status || 'available',
                                rental_rate: stallData.rental_rate || 0,
                                establishment: stallData.establishment || currentEstablishment,
                            });
                            setIsEditMode(false);
                        }
                    }
                });

                // Initial styling of all stalls - try multiple selectors
                const gymElements = svgDoc.querySelectorAll('[data-cell-id^="gym_"]');
                const gElements = svgDoc.querySelectorAll('g[data-cell-id]');
                
                // Combine all stall elements
                const stallElements = [...gymElements, ...gElements];

                stallElements.forEach((element) => {
                    if (!element) return;
                    const dataCellId = element.getAttribute('data-cell-id');
                    if (!dataCellId) return;

                    // Extract stall ID from various formats
                    let svgCellId = dataCellId;
                    if (dataCellId.startsWith('gym_')) {
                        svgCellId = dataCellId.replace('gym_', '');
                    } else if (dataCellId.includes('gym_')) {
                        const match = dataCellId.match(/gym_(\d+)/);
                        svgCellId = match ? match[1] : dataCellId;
                    }
                    
                    // Store element reference
                    if (!svgElementsRef.current) {
                        svgElementsRef.current = new Map();
                    }
                    svgElementsRef.current.set(svgCellId, element);

                    // Apply initial styling
                    const stallData = stallMap.get(svgCellId);
                    if (stallData) {
                        const rect = element.querySelector('rect');
                        if (rect) {
                            const isOccupied = occupiedSet.has(svgCellId) || stallData.status === 'occupied';
                            const svgPath = getStallStatusPath(stallData.status || 'available', isOccupied);
                            applyStallStyling(rect, svgPath);
                        }
                    }
                });
            }, 100); // Small delay to ensure SVG is fully rendered
        },
        [
            svgElementsRef,
            stallMap,
            occupiedSet,
            isBulkEditModeRef,
            toggleStallSelection,
            setMarkerPos,
            setSelectedStall,
            setIsDrawerOpen,
            setSelectedStallData,
            setFormData,
            setIsEditMode,
            getStallNumberPrefix,
            currentEstablishment,
            applyStallStyling,
            getStallStatusPath,
            onStallSelect,
            availableStalls,
        ]
    );

    return {
        handleSvgLoad,
    };
};
