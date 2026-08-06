import { useCallback, useState } from 'react';
import { getStallStatusSvg, STALL_STATUS, applyStallStyling } from '../types';

export interface VendorStallFormData {
    stall_number: string;
    status: 'available' | 'occupied' | 'reserved' | 'maintenance';
    rental_rate?: number;
    establishment: string;
    section_id?: number | null;
}

export const useVendorVisualHandler = () => {
    const [hoveredCellId, setHoveredCellId] = useState<string | null>(null);
    const [hoverPosition, setHoverPosition] = useState<{ x: number; y: number } | null>(null);

    // Get SVG path for stall status - memoized
    const getStallStatusPath = useCallback((status: string, isOccupied: boolean): string =>
        getStallStatusSvg(status, isOccupied), []);

    // Apply selected stall styling specifically
    const applySelectedStallStyling = useCallback((el: Element, stallNumber?: string) => {
        applyStallStyling(el, STALL_STATUS.stall_selected, stallNumber);
    }, []);

    // Reset stall to its original status styling
    const resetStallStyling = useCallback((el: Element, status: string, isOccupied: boolean, stallNumber?: string) => {
        const originalSvgPath = getStallStatusSvg(status, isOccupied);
        applyStallStyling(el, originalSvgPath, stallNumber);
    }, []);

    return {
        getStallStatusPath,
        applyStallStyling,
        applySelectedStallStyling,
        resetStallStyling,
        hoveredCellId,
        setHoveredCellId,
        hoverPosition,
        setHoverPosition,
    };
};


