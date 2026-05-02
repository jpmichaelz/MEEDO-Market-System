import { useCallback } from 'react';
import { getStallStatusSvg, STALL_STATUS } from '../types';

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

    // Apply selected stall styling specifically
    const applySelectedStallStyling = useCallback((el: Element) => {
        applyStallStyling(el, STALL_STATUS.stall_selected);
    }, [applyStallStyling]);

    // Reset stall to its original status styling
    const resetStallStyling = useCallback((el: Element, status: string, isOccupied: boolean) => {
        const originalSvgPath = getStallStatusSvg(status, isOccupied);
        applyStallStyling(el, originalSvgPath);
    }, [applyStallStyling]);

    return {
        getStallStatusPath,
        applyStallStyling,
        applySelectedStallStyling,
        resetStallStyling,
    };
};

