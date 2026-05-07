import { useCallback } from 'react';

import type { Stall } from '../types';

interface HandleStallClickProps {
    stallMap: Map<string, Stall>;
    onStallSelect?: (stallId: string) => void;
    setIsDrawerOpen: (open: boolean) => void;
    setSelectedStallData: (data: Stall | null) => void;
    setMarkerPos: (pos: { x: number; y: number } | null) => void;
    isBulkEditModeRef: React.RefObject<boolean>;
    toggleStallSelection?: (svgCellId: string) => void;
}

export function useHandleStallClick({
    stallMap,
    setIsDrawerOpen,
    setSelectedStallData,
    setMarkerPos,
    isBulkEditModeRef,
    toggleStallSelection,
}: HandleStallClickProps) {
    const handleStallClick = useCallback((event: MouseEvent, svgCellId: string, cellElement: Element) => {
        // Allow selection of all stalls regardless of status
        const stallData = stallMap.get(svgCellId);

        if (!stallData) {
            return; // Only return if stall data is not found
        }

        // Get position for marker
        const cellRect = cellElement.getBoundingClientRect();
        const containerRect = (event.target as SVGElement).closest('object')?.getBoundingClientRect();

        if (containerRect) {
            setMarkerPos({
                x: cellRect.left + cellRect.width / 2 - containerRect.left,
                y: cellRect.top - containerRect.top,
            });
        }

        // Handle stall selection
        if (isBulkEditModeRef.current && toggleStallSelection) {
            toggleStallSelection(svgCellId);
        } else {
            // IMPORTANT: Don't automatically select the stall when opening drawer
            // Only open the drawer for viewing - selection happens via button click
            setIsDrawerOpen(true);
            
            // Always set stall data for drawer display
            const clickedStallData = stallMap.get(svgCellId);
            
            // Set stall data for drawer display
            if (clickedStallData) {
                setSelectedStallData(clickedStallData);
            } else {
                // Create a basic stall object if not found in map
                setSelectedStallData({
                    id: parseInt(svgCellId) || 0,
                    name: `GYM-${svgCellId}`,
                    stall_number: `GYM-${svgCellId}`,
                    status: 'available',
                    rental_rate: 0,
                    establishment: 'public_gymnasium',
                    svg_cell_id: svgCellId,
                });
            }
        }
    }, [stallMap, toggleStallSelection, setIsDrawerOpen, setSelectedStallData, setMarkerPos, isBulkEditModeRef]);

    return {
        handleStallClick,
    };
}