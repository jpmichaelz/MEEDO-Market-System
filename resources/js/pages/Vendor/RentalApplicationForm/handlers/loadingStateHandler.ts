import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Stall } from '../types';
import { STALL_STATUS } from '../types';
import { isStallInList } from './utils';

export interface LoadingStateHandlerProps {
    onDataLoadStart?: () => void;
    onDataLoadComplete?: () => void;
    onSvgLoadStart?: () => void;
    onSvgLoadComplete?: () => void;
    onSvgProcessingStart?: () => void;
    onSvgProcessingComplete?: () => void;
}

export interface LoadingState {
    isLoading: boolean;
    isSvgLoaded: boolean;
    isSvgProcessed: boolean;
    isFullyLoaded: boolean;
    error: string | null;
}

export interface LoadingStateActions {
    startDataLoading: () => void;
    completeDataLoading: () => void;
    startSvgLoading: () => void;
    completeSvgLoading: () => void;
    startSvgProcessing: () => void;
    completeSvgProcessing: () => void;
    setError: (error: string | null) => void;
    clearError: () => void;
    resetLoadingStates: () => void;
}

/**
 * Custom hook to manage all loading states for the rental application form
 * Handles data fetching, SVG loading, and SVG processing states
 */
export function useLoadingStateHandler(
    props: LoadingStateHandlerProps = {},
): LoadingState & LoadingStateActions {
    // Destructure props to avoid useCallback dependency issues
    const {
        onDataLoadStart,
        onDataLoadComplete,
        onSvgLoadStart,
        onSvgLoadComplete,
        onSvgProcessingStart,
        onSvgProcessingComplete,
    } = props;

    // Individual loading states
    const [isLoading, setIsLoading] = useState(false);
    const [isSvgLoaded, setIsSvgLoaded] = useState(false);
    const [isSvgProcessed, setIsSvgProcessed] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Global loading timeout to prevent infinite loading
    useEffect(() => {
        const timeout = setTimeout(() => {
            // Check if SVG is actually rendered before forcing completion
            const svgObject = document.querySelector(
                'object[data*="Public_Gymnasium_Floor_Plan.svg"]',
            ) as HTMLObjectElement;
            const svgDoc = svgObject?.contentDocument;
            const hasElements =
                svgDoc?.querySelectorAll('[data-cell-id]').length || 0;

            // Only force completion if SVG is rendered and has elements, or if no SVG is found
            if (svgDoc && hasElements > 0) {
                setIsSvgLoaded(true);
                setIsSvgProcessed(true);
            } else if (!svgDoc) {
                // If SVG document is not accessible, force completion anyway
                setIsSvgLoaded(true);
                setIsSvgProcessed(true);
            }
            // If SVG exists but has no elements, wait for normal processing
        }, 3000); // 3 second global timeout

        return () => clearTimeout(timeout);
    }, []); // Empty dependency array - run only once

    // Combined loading state - waits for all processes to complete
    const isFullyLoaded = useMemo(() => {
        return !isLoading && isSvgLoaded && isSvgProcessed;
    }, [isLoading, isSvgLoaded, isSvgProcessed]);

    // Data loading actions
    const startDataLoading = useCallback(() => {
        setIsLoading(true);
        setError(null);
        onDataLoadStart?.();
    }, [onDataLoadStart]);

    const completeDataLoading = useCallback(() => {
        setIsLoading(false);
        onDataLoadComplete?.();
    }, [onDataLoadComplete]);

    // SVG loading actions
    const startSvgLoading = useCallback(() => {
        setIsSvgLoaded(false);
        onSvgLoadStart?.();
    }, [onSvgLoadStart]);

    const completeSvgLoading = useCallback(() => {
        setIsSvgLoaded(true);
        onSvgLoadComplete?.();
    }, [onSvgLoadComplete]);

    // SVG processing actions
    const startSvgProcessing = useCallback(() => {
        setIsSvgProcessed(false);
        onSvgProcessingStart?.();
    }, [onSvgProcessingStart]);

    const completeSvgProcessing = useCallback(() => {
        setIsSvgProcessed(true);
        onSvgProcessingComplete?.();
    }, [onSvgProcessingComplete]);

    // Error handling
    const setErrorState = useCallback((newError: string | null) => {
        setError(newError);
    }, []);

    const clearError = useCallback(() => {
        setError(null);
    }, []);

    // Reset all loading states
    const resetLoadingStates = useCallback(() => {
        setIsLoading(false);
        setIsSvgLoaded(false);
        setIsSvgProcessed(false);
        setError(null);
    }, []);

    return {
        // State
        isLoading,
        isSvgLoaded,
        isSvgProcessed,
        isFullyLoaded,
        error,

        // Actions
        startDataLoading,
        completeDataLoading,
        startSvgLoading,
        completeSvgLoading,
        startSvgProcessing,
        completeSvgProcessing,
        setError: setErrorState,
        clearError,
        resetLoadingStates,
    };
}

/**
 * Enhanced SVG load handler that integrates with loading state management
 * Tracks SVG element processing and completion
 */
export interface SvgLoadHandlerProps {
    svgElementsRef: React.RefObject<Map<string, Element> | null>;
    stallMap: Map<string, Stall>;
    occupiedSet: Set<string>;
    applyStallStyling: (el: Element, svgPath: string, stallNumber?: string) => void;
    getStallStatusSvg: (status: string, isOccupied: boolean) => string;
    completeSvgLoading: () => void;
    completeSvgProcessing: () => void;
    onClickHandler: (
        event: MouseEvent,
        svgCellId: string,
        cellElement: Element,
    ) => void;
    selectedStallsRef?: React.RefObject<string[]>;
    mapRef?: React.RefObject<HTMLDivElement | null>;
    transformRef?: React.RefObject<any>;
    setHoveredCellId?: (id: string | null) => void;
    setHoverPosition?: (pos: { x: number; y: number } | null) => void;
}

export function useSvgLoadHandler({
    svgElementsRef,
    stallMap,
    occupiedSet,
    applyStallStyling,
    getStallStatusSvg,
    completeSvgLoading,
    completeSvgProcessing,
    onClickHandler,
    selectedStallsRef,
    mapRef,
    transformRef,
    setHoveredCellId,
    setHoverPosition,
}: SvgLoadHandlerProps) {
    const onClickHandlerRef = useRef(onClickHandler);
    useEffect(() => {
        onClickHandlerRef.current = onClickHandler;
    }, [onClickHandler]);

    const stallMapRef = useRef(stallMap);
    useEffect(() => {
        stallMapRef.current = stallMap;
    }, [stallMap]);

    const occupiedSetRef = useRef(occupiedSet);
    useEffect(() => {
        occupiedSetRef.current = occupiedSet;
    }, [occupiedSet]);
    const handleSvgLoad = useCallback(
        (e: React.SyntheticEvent<HTMLObjectElement>) => {
            const svgDoc = (e.target as HTMLObjectElement).contentDocument;
            if (!svgDoc) {
                return;
            }

            // Mark SVG as loaded
            completeSvgLoading();

            // Set initial cursor style on the SVG root
            if (svgDoc.documentElement) {
                svgDoc.documentElement.style.cursor = 'grab';
            }

            let hasDragged = false;

            const onMouseDown = (event: MouseEvent) => {
                if (event.button !== 0) return;

                hasDragged = false;
                const startX = event.screenX;
                const startY = event.screenY;
                let lastScreenX = event.screenX;
                let lastScreenY = event.screenY;
                let animFrameId: number | null = null;
                let pendingDx = 0;
                let pendingDy = 0;

                const panOverlay = mapRef?.current?.querySelector<HTMLElement>('[data-pan-overlay]');

                const applyPendingTransform = () => {
                    animFrameId = null;
                    if (!transformRef?.current || (pendingDx === 0 && pendingDy === 0)) {
                        return;
                    }
                    const { positionX, positionY, scale } =
                        transformRef.current.instance.transformState;
                    transformRef.current.setTransform(
                        positionX + pendingDx,
                        positionY + pendingDy,
                        scale,
                        0,
                    );
                    pendingDx = 0;
                    pendingDy = 0;
                };

                const onGlobalMouseMove = (moveEvt: MouseEvent) => {
                    // Primary button must still be held down
                    if (moveEvt.buttons !== 1) {
                        onGlobalMouseUp();
                        return;
                    }

                    const dx = moveEvt.screenX - lastScreenX;
                    const dy = moveEvt.screenY - lastScreenY;
                    lastScreenX = moveEvt.screenX;
                    lastScreenY = moveEvt.screenY;

                    const dist = Math.hypot(
                        moveEvt.screenX - startX,
                        moveEvt.screenY - startY,
                    );

                    if (!hasDragged && dist > 4) {
                        hasDragged = true;
                        if (setHoveredCellId) setHoveredCellId(null);
                        if (svgDoc.documentElement) {
                            svgDoc.documentElement.style.cursor = 'grabbing';
                        }
                        if (panOverlay) {
                            panOverlay.style.pointerEvents = 'all';
                            panOverlay.style.cursor = 'grabbing';
                        }
                    }

                    if (hasDragged) {
                        pendingDx += dx;
                        pendingDy += dy;
                        if (animFrameId === null) {
                            animFrameId = requestAnimationFrame(applyPendingTransform);
                        }
                    }
                };

                const onGlobalMouseUp = () => {
                    if (animFrameId !== null) {
                        cancelAnimationFrame(animFrameId);
                        applyPendingTransform();
                    }
                    if (svgDoc.documentElement) {
                        svgDoc.documentElement.style.cursor = 'grab';
                    }
                    if (panOverlay) {
                        panOverlay.style.pointerEvents = 'none';
                        panOverlay.style.cursor = '';
                    }
                    window.removeEventListener('mousemove', onGlobalMouseMove, true);
                    window.removeEventListener('mouseup', onGlobalMouseUp, true);
                };

                // Listen only on window in capture phase to reliably track cursor across iframe & window boundaries without duplicate firing
                window.addEventListener('mousemove', onGlobalMouseMove, true);
                window.addEventListener('mouseup', onGlobalMouseUp, true);
            };

            svgDoc.addEventListener('mousedown', onMouseDown);

            // Hover listener
            svgDoc.addEventListener('mousemove', (event: MouseEvent) => {
                const target = event.target as SVGElement;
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
                    const svgObject = mapRef?.current?.querySelector('object');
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

            // Wait for SVG to be fully rendered
            setTimeout(() => {
                // Add click & keyboard listeners to SVG document
                const onStallTrigger = (event: Event, targetEl: Element) => {
                    const cellElement = targetEl.closest('[data-cell-id]');
                    if (!cellElement) return;
                    const rect = cellElement.querySelector('rect');
                    if (!rect) return;
                    const svgCellId = cellElement.getAttribute('data-cell-id');
                    if (!svgCellId) return;

                    onClickHandler(event as any, svgCellId, cellElement);
                };

                svgDoc.addEventListener('click', async (event: MouseEvent) => {
                    if (hasDragged) {
                        event.stopPropagation();
                        event.preventDefault();
                        hasDragged = false;
                        return;
                    }
                    event.stopPropagation();
                    onStallTrigger(event, event.target as Element);
                });

                svgDoc.addEventListener('keydown', (event: KeyboardEvent) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        event.stopPropagation();
                        onStallTrigger(event, event.target as Element);
                    }
                });

                // Unwrap dummy draw.io layer wrappers (data-cell-id="0" and data-cell-id="1")
                ['1', '0'].forEach((layerId) => {
                    const layer = svgDoc.querySelector(`[data-cell-id="${layerId}"]`);
                    if (layer && layer.parentNode) {
                        while (layer.firstChild) {
                            layer.parentNode.insertBefore(layer.firstChild, layer);
                        }
                        layer.remove();
                    }
                });

                // Strip any remaining draw.io drop-shadow filters that cause drag lag
                svgDoc.querySelectorAll('*').forEach((node) => {
                    const el = node as HTMLElement;
                    if (
                        el.style?.filter &&
                        el.style.filter.includes('drop-shadow')
                    ) {
                        el.style.filter = 'none';
                    }
                });

                // Process and cache all clickable stall elements
                svgElementsRef.current?.clear();
                let processedCount = 0;
                const totalElements =
                    svgDoc.querySelectorAll('[data-cell-id]').length;

                svgDoc.querySelectorAll('[data-cell-id]').forEach((el) => {
                    const id = el.getAttribute('data-cell-id');
                    if (!id || id === '0' || id === '1' || el.querySelector('[data-cell-id]')) return;

                    // Only cache elements that have a rect child (stall shapes)
                    const rect = el.querySelector('rect');
                    if (!rect) return;

                    svgElementsRef.current?.set(id, el);
                    (el as HTMLElement).style.cursor = 'pointer';

                    const stallData = stallMap.get(id);
                    const stallNum = stallData?.stall_number || id;
                    const statusText = stallData?.status || 'available';

                    // Accessibility enhancements: keyboard navigation & screen readers
                    el.setAttribute('role', 'button');
                    el.setAttribute('tabindex', '0');
                    el.setAttribute(
                        'aria-label',
                        `Stall ${stallNum} (${statusText})`,
                    );

                    let titleEl = el.querySelector<SVGTitleElement>('title');
                    if (!titleEl) {
                        titleEl = document.createElementNS('http://www.w3.org/2000/svg', 'title') as SVGTitleElement;
                        el.insertBefore(titleEl, el.firstChild);
                    }
                    if (titleEl) {
                        titleEl.textContent = `Stall ${stallNum} (${statusText})`;
                    }

                    // If this SVG element is linked to a stall, apply styling
                    if (stallData) {
                        const statusImagePath = getStallStatusSvg(
                            stallData.status,
                            occupiedSet.has(id),
                        );
                        applyStallStyling(
                            rect,
                            statusImagePath,
                            stallData.stall_number,
                        );
                    }

                    processedCount++;

                    // Mark as processed when all elements are handled
                    if (processedCount === totalElements) {
                        completeSvgProcessing();
                    }
                });

                // If no elements found, mark as processed anyway
                if (totalElements === 0) {
                    completeSvgProcessing();
                }

                // Add a timeout fallback to prevent infinite loading
                setTimeout(() => {
                    // Check if processing is still incomplete after 2 seconds
                    const currentProcessed = svgElementsRef.current?.size || 0;
                    if (
                        currentProcessed < totalElements ||
                        totalElements === 0
                    ) {
                        completeSvgProcessing();
                    }
                }, 2000); // 2 second timeout
            }, 100); // Small delay to ensure SVG is fully rendered
        },
        [
            svgElementsRef,
            stallMap,
            occupiedSet,
            applyStallStyling,
            getStallStatusSvg,
            completeSvgLoading,
            completeSvgProcessing,
            onClickHandler,
        ],
    );

    /**
     * Initializes interactive listeners on an inline <svg> element.
     * Allows react-zoom-pan-pinch to pan and pinch-to-zoom natively on mobile
     * without being blocked by cross-document event boundaries.
     */
    const initSvgInteraction = useCallback(
        (svgEl: SVGSVGElement): (() => void) => {
            completeSvgLoading();

            let hasDragged = false;
            let startX = 0;
            let startY = 0;
            let currentHoveredCellId: string | null = null;

            const onPointerDown = (e: PointerEvent) => {
                if (e.pointerType === 'mouse' && e.button !== 0) return;
                hasDragged = false;
                startX = e.clientX;
                startY = e.clientY;
            };

            const onPointerMove = (e: PointerEvent) => {
                if (e.pointerType === 'mouse' && e.buttons !== 1) return;
                const dist = Math.hypot(e.clientX - startX, e.clientY - startY);
                if (dist > 5) {
                    hasDragged = true;
                    if (currentHoveredCellId !== null) {
                        currentHoveredCellId = null;
                        if (setHoveredCellId) setHoveredCellId(null);
                    }
                }
            };

            svgEl.style.cursor = 'grab';

            // Hover listener
            const onMouseMove = (event: MouseEvent) => {
                // If user is currently dragging/panning the map, suppress all hover calculations & React re-renders!
                if (hasDragged || event.buttons !== 0) {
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

                // Deduplicate: If cursor is still inside the same stall, avoid layout measurement & React re-render!
                if (svgCellId === currentHoveredCellId) return;

                currentHoveredCellId = svgCellId;
                if (setHoveredCellId && setHoverPosition) {
                    const stallRect = rect.getBoundingClientRect();
                    setHoveredCellId(svgCellId);
                    setHoverPosition({
                        x: stallRect.left + stallRect.width / 2,
                        y: stallRect.top,
                    });
                }
            };

            const onMouseLeave = () => {
                currentHoveredCellId = null;
                if (setHoveredCellId) setHoveredCellId(null);
            };

            // Click listener
            const onClick = async (event: MouseEvent) => {
                if (hasDragged) {
                    hasDragged = false;
                    event.stopPropagation();
                    event.preventDefault();
                    return;
                }

                event.stopPropagation();

                const target = event.target as SVGElement;
                if (target.tagName.toLowerCase() !== 'rect') {
                    return;
                }

                const cellElement = target.closest('[data-cell-id]');
                if (!cellElement) return;

                const rect = cellElement.querySelector('rect');
                if (!rect) return;

                const svgCellId = cellElement.getAttribute('data-cell-id');
                if (!svgCellId) return;

                onClickHandlerRef.current(event, svgCellId, cellElement);
            };

            // Unwrap dummy draw.io layer wrappers (data-cell-id="0" and data-cell-id="1")
            ['1', '0'].forEach((layerId) => {
                const layer = svgEl.querySelector(`[data-cell-id="${layerId}"]`);
                if (layer && layer.parentNode) {
                    while (layer.firstChild) {
                        layer.parentNode.insertBefore(layer.firstChild, layer);
                    }
                    layer.remove();
                }
            });

            // Strip any remaining draw.io drop-shadow filters that cause drag lag
            svgEl.querySelectorAll('*').forEach((node) => {
                const el = node as HTMLElement;
                if (
                    el.style?.filter &&
                    el.style.filter.includes('drop-shadow')
                ) {
                    el.style.filter = 'none';
                }
            });

            // Process and cache all clickable stall elements
            svgElementsRef.current?.clear();
            const elements = svgEl.querySelectorAll('[data-cell-id]');
            let processedCount = 0;
            const totalElements = elements.length;

            const currentStallMap = stallMapRef.current;
            const currentOccupiedSet = occupiedSetRef.current;
            const currentSelected = selectedStallsRef?.current || [];

            elements.forEach((el) => {
                const id = el.getAttribute('data-cell-id');
                if (!id || id === '0' || id === '1' || el.querySelector('[data-cell-id]')) return;

                const rect = el.querySelector('rect');
                if (!rect) return;

                svgElementsRef.current?.set(id, el);
                (el as HTMLElement).style.cursor = 'pointer';

                const stallData = currentStallMap.get(id);
                const stallNum = stallData?.stall_number || id;
                const statusText = stallData?.status || 'available';

                // Accessibility enhancements: keyboard navigation & screen readers
                el.setAttribute('role', 'button');
                el.setAttribute('tabindex', '0');
                el.setAttribute(
                    'aria-label',
                    `Stall ${stallNum} (${statusText})`,
                );

                let titleEl = el.querySelector<SVGTitleElement>('title');
                if (!titleEl) {
                    titleEl = document.createElementNS('http://www.w3.org/2000/svg', 'title') as SVGTitleElement;
                    el.insertBefore(titleEl, el.firstChild);
                }
                if (titleEl) {
                    titleEl.textContent = `Stall ${stallNum} (${statusText})`;
                }

                if (stallData) {
                    const isSelected = isStallInList(
                        stallData,
                        id,
                        currentSelected,
                    );
                    if (isSelected) {
                        applyStallStyling(
                            rect,
                            STALL_STATUS.stall_selected,
                            stallData.stall_number,
                        );
                    } else {
                        const isOccupied =
                            currentOccupiedSet.has(id) ||
                            stallData.status === 'occupied';
                        const statusImagePath = getStallStatusSvg(
                            stallData.status,
                            isOccupied,
                        );
                        applyStallStyling(
                            rect,
                            statusImagePath,
                            stallData.stall_number,
                        );
                    }
                }

                processedCount++;
                if (processedCount === totalElements) {
                    completeSvgProcessing();
                }
            });

            if (totalElements === 0) {
                completeSvgProcessing();
            }

            const onKeyDown = (event: KeyboardEvent) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    const target = event.target as SVGElement;
                    const cellElement = target.closest('[data-cell-id]');
                    if (!cellElement) return;
                    const rect = cellElement.querySelector('rect');
                    if (!rect) return;
                    const svgCellId = cellElement.getAttribute('data-cell-id');
                    if (!svgCellId) return;

                    event.preventDefault();
                    event.stopPropagation();
                    const fakeMouseEvent = new MouseEvent('click', {
                        bubbles: true,
                        cancelable: true,
                    });
                    onClickHandlerRef.current(fakeMouseEvent, svgCellId, cellElement);
                }
            };

            svgEl.addEventListener('pointerdown', onPointerDown, { passive: true });
            svgEl.addEventListener('pointermove', onPointerMove, { passive: true });
            svgEl.addEventListener('mousemove', onMouseMove, { passive: true });
            svgEl.addEventListener('mouseleave', onMouseLeave, { passive: true });
            svgEl.addEventListener('click', onClick);
            svgEl.addEventListener('keydown', onKeyDown);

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
            completeSvgLoading,
            setHoveredCellId,
            setHoverPosition,
            svgElementsRef,
            getStallStatusSvg,
            applyStallStyling,
            completeSvgProcessing,
            selectedStallsRef,
        ],
    );

    return {
        handleSvgLoad,
        initSvgInteraction,
    };
}

/**
 * Data fetching handler that integrates with loading state management
 */
export interface DataFetchHandlerProps {
    startDataLoading: () => void;
    completeDataLoading: () => void;
    setError: (error: string | null) => void;
}

export function useDataFetchHandler({
    startDataLoading,
    completeDataLoading,
    setError,
}: DataFetchHandlerProps) {
    const fetchOccupiedStalls = useCallback(async () => {
        try {
            startDataLoading();
            setError(null);

            const response = await fetch('/api/stalls/occupied');
            if (!response.ok) {
                throw new Error('Failed to fetch occupied stalls');
            }

            const data = await response.json();
            const ids = (Object.values(data) as { svg_cell_id: string }[]).map(
                (s) => s.svg_cell_id,
            );

            return ids;
        } catch (err) {
            const errorMessage =
                err instanceof Error ? err.message : 'Unknown error occurred';
            setError(errorMessage);
            console.error('Error fetching occupied stalls:', err);
            throw err;
        } finally {
            completeDataLoading();
        }
    }, [startDataLoading, completeDataLoading, setError]);

    return {
        fetchOccupiedStalls,
    };
}
