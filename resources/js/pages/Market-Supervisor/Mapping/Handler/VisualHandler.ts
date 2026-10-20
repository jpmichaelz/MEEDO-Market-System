import { useCallback, useState } from 'react';

import { getNextStallNumber } from '@/consts/establishments';
import { applyStallStyling, getStallStatusSvg } from '../types';
import type { SvgInteractionConfig } from './HandlerTypes';

export interface StallFormData {
    stall_number: string;
    status: 'available' | 'occupied' | 'reserved' | 'maintenance';
    rental_rate?: number;
    establishment: string;
    section_id?: number | null;
}

export interface StallHoverPosition {
    x: number;
    y: number;
    top: number;
    bottom: number;
}

export const useVisualHandler = () => {
    const [hoveredCellId, setHoveredCellId] = useState<string | null>(null);
    const [hoverPosition, setHoverPosition] = useState<StallHoverPosition | null>(null);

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
        svgElements: svgElementsRef,
        stallMap: stallMapRef,
        occupiedSet: occupiedSetRef,
        isBulkEditMode: isBulkEditModeRef,
        isDrawerOpen: isDrawerOpenRef,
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

    /**
     * Called once the inline SVG element is mounted in the parent DOM.
     * Registers all interaction handlers (click, hover) directly on the SVGSVGElement.
     * Drag/pan is handled natively by react-zoom-pan-pinch — no manual setTransform needed.
     *
     * Returns a cleanup function that removes all listeners.
     */
    const initSvgInteraction = useCallback(
        (svgEl: SVGSVGElement): (() => void) => {
            // Drag state — used only to suppress click-after-drag
            let hasDragged = false;
            let startX = 0;
            let startY = 0;
            let currentHoveredCellId: string | null = null;

            // ── Drag threshold tracker ────────────────────────────────────────
            // RZPP handles actual panning. We only track whether the user dragged
            // (vs clicked) so we can suppress the click event on stall release.
            const onPointerDown = (e: PointerEvent) => {
                if (e.button !== 0) return;
                hasDragged = false;
                startX = e.clientX;
                startY = e.clientY;
            };

            const onPointerMove = (e: PointerEvent) => {
                if (e.buttons !== 1) return;
                const dist = Math.hypot(e.clientX - startX, e.clientY - startY);
                if (dist > 4) hasDragged = true;
            };

            // ── Cursor ────────────────────────────────────────────────────────
            svgEl.style.cursor = isDrawerOpenRef?.current ? 'default' : 'grab';

            // ── Hover ─────────────────────────────────────────────────────────
            const onMouseMove = (event: MouseEvent) => {
                if (isDrawerOpenRef?.current) {
                    if (currentHoveredCellId !== null) {
                        currentHoveredCellId = null;
                        if (setHoveredCellId) setHoveredCellId(null);
                    }
                    return;
                }

                const target = event.target as SVGElement;
                if (target.tagName.toLowerCase() !== 'rect') {
                    if (currentHoveredCellId !== null) {
                        currentHoveredCellId = null;
                        if (setHoveredCellId) setHoveredCellId(null);
                    }
                    return;
                }

                const cellElement = target.closest('[data-cell-id]');
                if (!cellElement) {
                    if (currentHoveredCellId !== null) {
                        currentHoveredCellId = null;
                        if (setHoveredCellId) setHoveredCellId(null);
                    }
                    return;
                }

                const rect = cellElement.querySelector('rect');
                if (!rect) {
                    if (currentHoveredCellId !== null) {
                        currentHoveredCellId = null;
                        if (setHoveredCellId) setHoveredCellId(null);
                    }
                    return;
                }

                const svgCellId = cellElement.getAttribute('data-cell-id');
                if (!svgCellId) return;

                // If cursor is still inside the same stall, avoid layout measurement & React re-render
                if (svgCellId === currentHoveredCellId) return;

                currentHoveredCellId = svgCellId;
                if (setHoveredCellId && setHoverPosition) {
                    const stallRect = rect.getBoundingClientRect();
                    setHoveredCellId(svgCellId);
                    setHoverPosition({
                        x: stallRect.left + stallRect.width / 2,
                        y: stallRect.bottom,
                        top: stallRect.top,
                        bottom: stallRect.bottom,
                    });
                }
            };

            const onMouseLeave = () => {
                currentHoveredCellId = null;
                if (setHoveredCellId) setHoveredCellId(null);
            };

            // ── Click ─────────────────────────────────────────────────────────
            const onClick = async (event: MouseEvent) => {
                // Suppress click if the user was panning
                if (hasDragged) {
                    hasDragged = false;
                    event.stopPropagation();
                    event.preventDefault();
                    return;
                }

                event.stopPropagation();

                const target = event.target as SVGElement;
                const cellElement = target.closest('[data-cell-id]') || (target.getAttribute?.('data-cell-id') ? target : null);
                if (!cellElement) {
                    if (!isBulkEditModeRef.current) clearSelection();
                    return;
                }

                const rect = cellElement.querySelector('rect') || (target.tagName?.toLowerCase() === 'rect' ? target : null);
                if (!rect) {
                    if (!isBulkEditModeRef.current) clearSelection();
                    return;
                }

                const svgCellId = cellElement.getAttribute('data-cell-id');
                if (!svgCellId) return;

                if (isBulkEditModeRef.current) {
                    toggleStallSelection(svgCellId);
                    return;
                }

                // Compute SVG-coordinate marker position
                try {
                    const bbox = (rect as SVGRectElement).getBBox();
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
                    const autoSectionId = getAutoSectionId(effectiveEstablishment);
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
            };

            // ── Cache + color stall elements ──────────────────────────────────
            // ── Unwrap dummy draw.io layer wrappers (data-cell-id="0" and data-cell-id="1")
            ['1', '0'].forEach((layerId) => {
                const layer = svgEl.querySelector(`[data-cell-id="${layerId}"]`);
                if (layer && layer.parentNode) {
                    while (layer.firstChild) {
                        layer.parentNode.insertBefore(layer.firstChild, layer);
                    }
                    layer.remove();
                }
            });

            // ── Cache + color stall elements ──────────────────────────────────
            if (svgElementsRef.current) {
                svgElementsRef.current.clear();
                const currentStallMap = stallMapRef.current;
                const currentOccupiedSet = occupiedSetRef.current;

                svgEl.querySelectorAll('[data-cell-id]').forEach((el) => {
                    const id = el.getAttribute('data-cell-id');
                    if (!id || id === '0' || id === '1') return;

                    // Skip parent/layer containers that wrap other cells
                    if (el.querySelector('[data-cell-id]')) return;

                    const rect = el.querySelector('rect');
                    if (!rect) return;

                    svgElementsRef.current?.set(id, el);
                    (rect as HTMLElement & SVGRectElement).style.cursor = 'pointer';

                    const stallData = currentStallMap ? currentStallMap.get(id) : undefined;
                    const stallNum = stallData?.stall_number || id;
                    const statusText = stallData?.status || (currentOccupiedSet?.has(id) ? 'occupied' : 'available');
                    const vendorLabel = stallData?.vendor?.name ? ` - ${stallData.vendor.name}` : '';
                    const labelText = `Stall ${stallNum} (${statusText}${vendorLabel})`;

                    // Accessibility enhancements: screen reader labels and keyboard focus
                    el.setAttribute('role', 'button');
                    el.setAttribute('tabindex', '0');
                    el.setAttribute('aria-label', labelText);

                    let titleEl = el.querySelector<SVGTitleElement>('title');
                    if (!titleEl) {
                        titleEl = document.createElementNS('http://www.w3.org/2000/svg', 'title') as SVGTitleElement;
                        el.insertBefore(titleEl, el.firstChild);
                    }
                    if (titleEl) {
                        titleEl.textContent = labelText;
                    }

                    if (stallData) {
                        applyStallStyling(
                            rect as SVGRectElement,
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

            const onKeyDown = (e: KeyboardEvent) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    const target = e.target as Element | null;
                    const cellElement = target?.closest('[data-cell-id]');
                    if (cellElement) {
                        e.preventDefault();
                        (cellElement as HTMLElement).click();
                    }
                }
            };

            // Register all listeners on the inline SVG element (same DOM, no cross-doc)
            svgEl.addEventListener('pointerdown', onPointerDown);
            svgEl.addEventListener('pointermove', onPointerMove);
            svgEl.addEventListener('mousemove', onMouseMove);
            svgEl.addEventListener('mouseleave', onMouseLeave);
            svgEl.addEventListener('click', onClick);
            svgEl.addEventListener('keydown', onKeyDown);

            // Cleanup function
            return () => {
                svgEl.removeEventListener('pointerdown', onPointerDown);
                svgEl.removeEventListener('pointermove', onPointerMove);
                svgEl.removeEventListener('mousemove', onMouseMove);
                svgEl.removeEventListener('mouseleave', onMouseLeave);
                svgEl.removeEventListener('click', onClick);
                svgEl.removeEventListener('keydown', onKeyDown);
            };
        },
        [
            stallMapRef,
            occupiedSetRef,
            clearSelection,
            currentEstablishment,
            toggleStallSelection,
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
            isDrawerOpenRef,
        ],
    );

    return { initSvgInteraction };
};
