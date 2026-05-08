import { useCallback } from 'react';
import { getStallStatusSvg, STALL_STATUS, applyStallStyling } from '../types';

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

    
    // Apply selected stall styling specifically
    const applySelectedStallStyling = useCallback((el: Element) => {
        applyStallStyling(el, STALL_STATUS.stall_selected);
    }, []);

    // Reset stall to its original status styling
    const resetStallStyling = useCallback((el: Element, status: string, isOccupied: boolean) => {
        const originalSvgPath = getStallStatusSvg(status, isOccupied);
        applyStallStyling(el, originalSvgPath);
    }, []);

    return {
        getStallStatusPath,
        applyStallStyling,
        applySelectedStallStyling,
        resetStallStyling,
    };
};

