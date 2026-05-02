import { useCallback, useRef, useState } from 'react';

import type { Stall } from '../types';
import { getStallStatusSvg } from '../types';

export const useVendorSvgHandler = (
    stalls: Stall[],
    onStallSelect: (stallId: string) => void
) => {
    const mapRef = useRef<HTMLDivElement>(null);
    const svgElementsRef = useRef<Map<string, Element> | null>(new Map());
    const [selectedStall, setSelectedStall] = useState<string | null>(null);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [selectedStallData, setSelectedStallData] = useState<Stall | null>(null);
    const [markerPos, setMarkerPos] = useState<{ x: number; y: number } | null>(null);

    // Create stall map for quick lookup
    const stallMap = new Map(stalls.map(stall => [stall.stall_number, stall]));
    const occupiedSet = new Set(stalls.filter(stall => stall.status === 'occupied').map(stall => stall.stall_number));

    // Apply stall styling - simplified from market supervisor
    const applyStallStyling = useCallback((el: Element, svgPath: string) => {
        const rect = el as SVGRectElement;
        
        // Check if the same image is already applied
        const existingImage = rect.parentElement?.querySelector('image.stall-status-image');
        if (existingImage && existingImage.getAttribute('href') === svgPath) {
            return;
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

    // Get SVG path for stall status
    const getStallStatusPath = useCallback((status: string, isOccupied: boolean): string =>
        getStallStatusSvg(status, isOccupied), []);

    // Handle SVG load and click events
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
                    setSelectedStall(null);
                    setIsDrawerOpen(false);
                    return;
                }

                // Only respond to elements that contain a <rect> (stall shapes)
                const rect = cellElement.querySelector('rect');
                if (!rect) {
                    setSelectedStall(null);
                    setIsDrawerOpen(false);
                    return;
                }

                const svgCellId = cellElement.getAttribute('data-cell-id');
                if (!svgCellId) return;

                // Calculate position for marker
                const svgObject = mapRef.current?.querySelector('object');
                const objectRect = svgObject?.getBoundingClientRect();
                const stallRect = cellElement.getBoundingClientRect();
                const mapRect = mapRef.current?.getBoundingClientRect();

                if (objectRect && mapRect) {
                    setMarkerPos({
                        x: stallRect.left + stallRect.width / 2,
                        y: stallRect.top,
                    });
                }

                console.log('SVG stall clicked:', svgCellId);
                setSelectedStall(svgCellId);
                setIsDrawerOpen(true);

                // Get stall data
                const stallData = stallMap.get(svgCellId);
                setSelectedStallData(stallData || null);

                // Call parent handler for stall selection
                if (stallData && stallData.status === 'available') {
                    onStallSelect(svgCellId);
                }
            });

            // Cache and style all clickable stall elements
            svgElementsRef.current?.clear();
            svgDoc.querySelectorAll('[data-cell-id]').forEach((el) => {
                const id = el.getAttribute('data-cell-id');
                if (!id) return;

                // Only cache elements that have a rect child (stall shapes)
                const rect = el.querySelector('rect');
                if (!rect) return;

                svgElementsRef.current?.set(id, el);
                (el as HTMLElement).style.cursor = 'pointer';

                // Apply stall styling
                const stallData = stallMap.get(id);
                if (stallData) {
                    applyStallStyling(rect, getStallStatusPath(stallData.status ?? 'available', occupiedSet.has(id)));
                }
            });
        },
        [stallMap, occupiedSet, onStallSelect, applyStallStyling, getStallStatusPath]
    );

    // Close drawer
    const closeDrawer = useCallback(() => {
        setIsDrawerOpen(false);
        setSelectedStall(null);
        setSelectedStallData(null);
        setMarkerPos(null);
    }, []);

    return {
        mapRef,
        selectedStall,
        isDrawerOpen,
        selectedStallData,
        markerPos,
        handleSvgLoad,
        closeDrawer,
    };
};
