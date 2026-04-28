import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';

import type { Stall } from '../types';
import { useVendorVisualHandler, useVendorSvgInteractionHandler } from './VendorVisualHandler';

interface UseMapHandlersProps {
    stalls: Stall[];
    selectedStall?: string;
    onStallSelect: (stallId: string) => void;
}

interface MarkerPosition {
    x: number;
    y: number;
}

export function useMapHandlers({ 
    stalls, 
    selectedStall, 
    onStallSelect 
}: UseMapHandlersProps) {
    // Essential state
    const [markerPos, setMarkerPos] = useState<MarkerPosition | null>(null);
    const [currentScale, setCurrentScale] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [checkingStall, setCheckingStall] = useState<string | null>(null);
    const [occupiedStalls, setOccupiedStalls] = useState<string[]>([]);

    // Refs
    const mapRef = useRef<HTMLDivElement>(null);
    const svgElementsRef = useRef<Map<string, Element>>(new Map());
    const isBulkEditModeRef = useRef(false);

    // Filter available stalls
    const availableStalls = useMemo(() => 
        stalls.filter((stall) => stall.status === 'available'),
        [stalls]
    );

    // Computed values
    const stallMap = useMemo(() => {
        const map = new Map<string, Stall>();
        stalls.forEach((stall) => {
            // Use multiple keys to match different stall identification methods
            const keys = [
                stall.id.toString(),
                stall.stall_number,
                stall.name,
                stall.stall_number?.replace('GYM-', ''),
            ].filter(Boolean);
            
            keys.forEach(key => {
                if (key) map.set(key, stall);
            });
        });
        return map;
    }, [stalls]);

    const occupiedSet = useMemo(() => new Set(occupiedStalls), [occupiedStalls]);

    // Initialize visual handler
    const visualHandler = useVendorVisualHandler();
    const { getStallStatusPath, applyStallStyling } = visualHandler;

    // Clear selection helper
    const clearSelection = useCallback(() => {
        setMarkerPos(null);
        setCheckingStall(null);
    }, []);

    // Helper functions
    const getStallNumberPrefix = useCallback((establishment: string): string => {
        const prefixMap: { [key: string]: string } = {
            'public_gymnasium': 'GYM-',
            'lambago_cafe': 'Lambago-',
            'public_market': 'PM-',
            'bus_terminal': 'BT-'
        };
        const effectiveEstablishment = establishment === 'all' ? 'public_gymnasium' : establishment;
        return prefixMap[effectiveEstablishment] || '';
    }, []);

    const getAutoSectionId = useCallback((establishment: string): number => {
        // Default section ID logic for vendor
        return 1;
    }, []);

    const toggleStallSelection = useCallback((svgCellId: string) => {
        // Vendor mode doesn't support bulk selection, so just select the stall
        onStallSelect(svgCellId);
    }, [onStallSelect]);

    // Initialize SVG interaction handler
    const svgInteractionHandler = useVendorSvgInteractionHandler(
        mapRef,
        svgElementsRef,
        stallMap,
        occupiedSet,
        clearSelection,
        'public_gymnasium', // Default establishment for vendors
        toggleStallSelection,
        isBulkEditModeRef,
        setMarkerPos,
        (stall) => onStallSelect(stall || ''),
        () => {}, // setIsDrawerOpen - not needed for vendor
        () => {}, // setSelectedStallData - not needed for vendor
        () => {}, // setFormData - not needed for vendor
        () => {}, // setIsEditMode - not needed for vendor
        getAutoSectionId,
        applyStallStyling,
        getStallStatusPath,
        onStallSelect,
        availableStalls
    );
    const { handleSvgLoad } = svgInteractionHandler;

    // Real-time Stall Availability Check
    const checkStallAvailability = useCallback(async (
        stallId: string,
    ): Promise<boolean> => {
        try {
            setCheckingStall(stallId);

            // Find the actual stall record to get the correct ID
            const stallRecord = stalls.find(
                (s) =>
                    s.id.toString() === stallId ||
                    s.name?.includes(stallId) ||
                    s.stall_number === `GYM-${stallId}` ||
                    s.stall_number === stallId,
            );

            if (!stallRecord) {
                return false;
            }

            const response = await fetch(`/api/stalls/${stallRecord.id}/availability`);
            
            if (!response.ok) {
                throw new Error('Failed to check availability');
            }

            const data = await response.json();
            
            if (data.success && data.available) {
                return true;
            } else {
                toast.error('Stall No Longer Available', {
                    description: data.message || 'This stall has been taken by another vendor.',
                    duration: 5000,
                });
                return false;
            }
        } catch (error: unknown) {
            console.error('Error checking stall availability:', error);
            toast.error('Connection Error', {
                description: 'Unable to verify stall availability. Please try again.',
                duration: 5000,
            });
            return false;
        } finally {
            setCheckingStall(null);
        }
    }, [stalls]);

    // Effects
    useEffect(() => {
        const fetchOccupiedStalls = async () => {
            try {
                setIsLoading(true);
                setError(null);
                const response = await fetch('/api/stalls/occupied');
                if (!response.ok) {
                    throw new Error('Failed to fetch occupied stalls');
                }
                const data = await response.json();
                const ids = (Object.values(data) as { svg_cell_id: string }[]).map((s) => s.svg_cell_id);
                setOccupiedStalls(ids);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Unknown error occurred');
                console.error('Error fetching occupied stalls:', err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchOccupiedStalls();
    }, []);

    // Memoize the stall styling logic
    const updateStallVisuals = useCallback(() => {
        svgElementsRef.current.forEach((el, id) => {
            const rect = el.querySelector('rect');
            if (!rect) return;
            const stallData = stallMap.get(id);
            if (stallData) {
                applyStallStyling(rect, getStallStatusPath(stallData.status ?? 'available', occupiedSet.has(id)));
            }
        });
    }, [occupiedSet, stallMap, applyStallStyling, getStallStatusPath]);

    // Re-color stalls when occupied list changes
    useEffect(() => {
        updateStallVisuals();
    }, [updateStallVisuals]);

    return {
        // State
        markerPos,
        currentScale,
        isLoading,
        error,
        checkingStall,
        occupiedStalls,
        availableStalls,

        // Refs
        mapRef,
        svgElementsRef,

        // Data
        stallMap,
        occupiedSet,

        // Actions
        setCurrentScale,
        clearSelection,
        handleSvgLoad,
        checkStallAvailability,
        getStallStatusPath,
    };
}
