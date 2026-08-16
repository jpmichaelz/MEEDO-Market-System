import { useCallback, useState } from 'react';

import { getStallNumberPrefix } from '@/consts/establishments';
import type { Stall } from '../types';
import { applyStallStyling, getStallStatusSvg } from '../types';
import type { SvgInteractionConfig } from './HandlerTypes';

export interface StallFormData {
    stall_number: string;
    status: 'available' | 'occupied' | 'reserved' | 'maintenance';
    rental_rate?: number;
    establishment: string;
    section_id?: number | null;
}

export const useVisualHandler = () => {
    const [hoveredCellId, setHoveredCellId] = useState<string | null>(null);
    const [hoverPosition, setHoverPosition] = useState<{ x: number; y: number } | null>(null);

    // Get SVG path for stall status - memoized
    const getStallStatusPath = useCallback(
        (status: string, isOccupied: boolean): string =>
            getStallStatusSvg(status, isOccupied),
        [],
    );

    return {
        getStallStatusPath,
        applyStallStyling,
        hoveredCellId,
        setHoveredCellId,
        hoverPosition,
        setHoverPosition,
    };
};

export const useSvgInteractionHandler = (config: SvgInteractionConfig) => {
    const { refs, data, actions, styling } = config;
    const { map: mapRef, svgElements: svgElementsRef, stallMap: stallMapRef, occupiedSet: occupiedSetRef, isBulkEditMode: isBulkEditModeRef } = refs;
    const { currentEstablishment } = data;
    const {
        clearSelection,
        toggleStallSelection,
        setMarkerPos,
        setSelectedStall,
        setIsDrawerOpen,
        setSelectedStallData,
        setFormData,
        setIsEditMode,
        getAutoSectionId,
        setHoveredCellId,
        setHoverPosition,
    } = actions;
    const { applyStallStyling, getStallStatusPath } = styling;

    const handleSvgLoad = useCallback(
        (e: React.SyntheticEvent<HTMLObjectElement>) => {
            const svgDoc = (e.target as HTMLObjectElement).contentDocument;
            if (!svgDoc) return;

            // Hover listener
            svgDoc.addEventListener('mousemove', (event) => {
                const target = event.target as SVGElement;
                if (target.tagName.toLowerCase() !== 'rect') {
                    if (setHoveredCellId) setHoveredCellId(null);
                    return;
                }

                const cellElement = target.closest('[data-cell-id]');
                if (!cellElement) {
                    if (setHoveredCellId) setHoveredCellId(null);
                    return;
                }

                const rect = cellElement.querySelector('rect');
                if (!rect) {
                    if (setHoveredCellId) setHoveredCellId(null);
                    return;
                }

                const svgCellId = cellElement.getAttribute('data-cell-id');
                if (svgCellId && setHoveredCellId && setHoverPosition) {
                    const svgObject = mapRef.current?.querySelector('object');
                    const objectRect = svgObject?.getBoundingClientRect();

                    if (objectRect) {
                        const svgDocEl = svgDoc.documentElement;
                        const svgRect = svgDocEl.getBoundingClientRect();

                        const scaleX =
                            svgRect.width > 0
                                ? objectRect.width / svgRect.width
                                : 1;
                        const scaleY =
                            svgRect.height > 0
                                ? objectRect.height / svgRect.height
                                : 1;

                        const stallRect = rect.getBoundingClientRect();
                        const cellCenterX =
                            stallRect.left - svgRect.left + stallRect.width / 2;
                        const cellTopY = stallRect.top - svgRect.top;

                        setHoveredCellId(svgCellId);
                        setHoverPosition({
                            x: objectRect.left + cellCenterX * scaleX,
                            y: objectRect.top + cellTopY * scaleY,
                        });
                    } else {
                        setHoveredCellId(svgCellId);
                        setHoverPosition({
                            x: event.clientX,
                            y: event.clientY,
                        });
                    }
                }
            });

            svgDoc.addEventListener('mouseleave', () => {
                if (setHoveredCellId) setHoveredCellId(null);
            });

            // Click listener — strictly restrict interaction to <rect> shapes
            svgDoc.addEventListener('click', async (event) => {
                event.stopPropagation();

                const target = event.target as SVGElement;
                if (target.tagName.toLowerCase() !== 'rect') {
                    if (!isBulkEditModeRef.current) {
                        clearSelection();
                    }
                    return;
                }

                const cellElement = target.closest('[data-cell-id]');

                if (!cellElement) {
                    if (!isBulkEditModeRef.current) {
                        clearSelection();
                    }
                    return;
                }

                const rect = cellElement.querySelector('rect');
                if (!rect) {
                    if (!isBulkEditModeRef.current) {
                        clearSelection();
                    }
                    return;
                }

                const svgCellId = cellElement.getAttribute('data-cell-id');
                if (!svgCellId) return;

                if (isBulkEditModeRef.current) {
                    toggleStallSelection(svgCellId);
                    return;
                }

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

                setSelectedStall(svgCellId);
                setIsDrawerOpen(true);

                const currentStallMap = stallMapRef.current;
                const stallData = currentStallMap ? currentStallMap.get(svgCellId) : undefined;
                setSelectedStallData(stallData || null);

                if (stallData) {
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
                    setIsEditMode(false);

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
                        }
                    };
                    fetchFreshData();
                } else {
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
                    setIsEditMode(true);
                }
            });

            // Cache + color elements
            if (svgElementsRef.current) {
                svgElementsRef.current.clear();
                const currentStallMap = stallMapRef.current;
                const currentOccupiedSet = occupiedSetRef.current;

                svgDoc.querySelectorAll('[data-cell-id]').forEach((el) => {
                    const id = el.getAttribute('data-cell-id');
                    if (!id) return;

                    const rect = el.querySelector('rect');
                    if (!rect) return;

                    svgElementsRef.current?.set(id, el);
                    (rect as unknown as HTMLElement).style.cursor = 'pointer';

                    const stallData = currentStallMap ? currentStallMap.get(id) : undefined;
                    if (stallData) {
                        applyStallStyling(
                            rect,
                            getStallStatusPath(
                                stallData.status ?? 'available',
                                currentOccupiedSet ? currentOccupiedSet.has(id) : false,
                            ),
                            stallData.stall_number,
                        );
                    }
                });
            }
        },
        [
            stallMapRef,
            occupiedSetRef,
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
            setHoveredCellId,
            setHoverPosition,
        ],
    );

    return {
        handleSvgLoad,
    };
};
