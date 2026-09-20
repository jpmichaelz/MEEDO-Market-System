import { useCallback, useState } from 'react';

import { getNextStallNumber, getStallNumberPrefix } from '@/consts/establishments';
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
    const {
        map: mapRef,
        svgElements: svgElementsRef,
        stallMap: stallMapRef,
        occupiedSet: occupiedSetRef,
        isBulkEditMode: isBulkEditModeRef,
        isDrawerOpen: isDrawerOpenRef,
        transformRef,
    } = refs;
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

            // Set initial cursor style on the SVG root
            if (svgDoc.documentElement) {
                svgDoc.documentElement.style.cursor = 'grab';
            }

            let hasDragged = false;

            const onMouseDown = (event: MouseEvent) => {
                // If drawer is currently open, completely block map panning/dragging
                if (isDrawerOpenRef?.current) {
                    return;
                }

                // Only handle primary (left) mouse button
                if (event.button !== 0) return;

                const wrapper = mapRef.current?.querySelector('.react-transform-component') as HTMLElement | null;
                const overlay = mapRef.current?.querySelector('[data-pan-overlay]') as HTMLElement | null;

                if (!wrapper || !overlay) return;

                const target = event.target as SVGElement | null;
                const isStallTarget =
                    target?.tagName?.toLowerCase() === 'rect' &&
                    Boolean(target.closest('[data-cell-id]'));

                // In bulk edit mode, clicking a stall cell should immediately toggle selection without triggering map pan/drag
                if (isBulkEditModeRef.current && isStallTarget) {
                    hasDragged = false;
                    return;
                }

                hasDragged = false;
                const startX = event.screenX;
                const startY = event.screenY;

                const onGlobalMouseMove = (moveEvt: MouseEvent) => {
                    // Only activate pan and drag overlay once the cursor has genuinely moved beyond threshold
                    if (!hasDragged && Math.hypot(moveEvt.screenX - startX, moveEvt.screenY - startY) > 8) {
                        hasDragged = true;
                        if (setHoveredCellId) setHoveredCellId(null);

                        // Enable overlay so subsequent mousemove/mouseup go directly to react-zoom-pan-pinch wrapper
                        overlay.style.pointerEvents = 'auto';
                        if (svgDoc.documentElement) {
                            svgDoc.documentElement.style.cursor = 'grabbing';
                        }

                        // Dispatch mousedown to wrapper to start native pan
                        const syntheticDown = new MouseEvent('mousedown', {
                            bubbles: true,
                            cancelable: true,
                            clientX: moveEvt.clientX,
                            clientY: moveEvt.clientY,
                            screenX: moveEvt.screenX,
                            screenY: moveEvt.screenY,
                            button: 0,
                            buttons: 1,
                        });
                        wrapper.dispatchEvent(syntheticDown);
                    }
                };

                const onGlobalMouseUp = () => {
                    overlay.style.pointerEvents = 'none';
                    if (svgDoc.documentElement) {
                        svgDoc.documentElement.style.cursor = 'grab';
                    }
                    window.removeEventListener('mousemove', onGlobalMouseMove);
                    window.removeEventListener('mouseup', onGlobalMouseUp);
                };

                window.addEventListener('mousemove', onGlobalMouseMove);
                window.addEventListener('mouseup', onGlobalMouseUp);
            };

            const onMouseMove = (event: MouseEvent) => {
                if (isDrawerOpenRef?.current) {
                    if (setHoveredCellId) setHoveredCellId(null);
                    return;
                }

                // Hover listener when moving mouse over stalls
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
            };

            svgDoc.addEventListener('mousedown', onMouseDown);
            svgDoc.addEventListener('mousemove', onMouseMove);

            svgDoc.addEventListener('mouseleave', () => {
                if (setHoveredCellId) setHoveredCellId(null);
            });

            // Click listener — strictly restrict interaction to <rect> shapes
            svgDoc.addEventListener('click', async (event) => {
                // If user was dragging / panning, suppress the click event
                if (hasDragged) {
                    event.stopPropagation();
                    event.preventDefault();
                    hasDragged = false;
                    return;
                }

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

                // Compute exact SVG coordinate marker position matching contentStyle coordinate space
                try {
                    const bbox = rect.getBBox();
                    setMarkerPos({
                        x: bbox.x + bbox.width / 2,
                        y: bbox.y,
                    });
                } catch (e) {
                    console.warn('Could not get stall bbox for marker:', e);
                }

                setSelectedStall(svgCellId);
                setIsDrawerOpen(true);

                const currentStallMap = stallMapRef.current;
                const stallData = currentStallMap ? currentStallMap.get(svgCellId) : undefined;
                setSelectedStallData(stallData || null);

                if (stallData) {
                    setFormData({
                        stall_number: stallData.stall_number,
                        title: stallData.title ?? null,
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
                } else {
                    const effectiveEstablishment =
                        currentEstablishment === 'all'
                            ? 'public_gymnasium'
                            : currentEstablishment;
                    const autoSectionId = getAutoSectionId(
                        effectiveEstablishment,
                    );
                    const nextStallNumber = getNextStallNumber(
                        effectiveEstablishment,
                        stallMapRef.current,
                        autoSectionId,
                    );
                    setFormData({
                        stall_number: nextStallNumber,
                        title: null,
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
                    if (!id || id === '0' || id === '1') return;

                    // Skip parent/layer containers that wrap other cells
                    if (el.querySelector('[data-cell-id]')) return;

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
                            stallData.title,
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
            transformRef,
        ],
    );

    return {
        handleSvgLoad,
    };
};
