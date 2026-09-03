import axios from 'axios';
import { useCallback, useRef } from 'react';
import { toast } from 'sonner';
import { route } from 'ziggy-js';

import type {
    BulkAssignStallsFormData,
    BulkEditFormData,
    Stall,
} from '../types';
import type { BulkActionsConfig } from './HandlerTypes';

export const useBulkActionsHandler = (config: BulkActionsConfig) => {
    const { actions, refs, styling } = config;
    const {
        clearSelection,
        setSelectedStalls,
        setBulkSubmitError,
        setBulkSubmitSuccess,
        setIsBulkEditModalOpen,
        setIsAssignStallsModalOpen,
        setIsBulkEditMode,
        setBulkFormData,
        setIsBulkSubmitting,
        setDynamicStallMap,
        setOccupiedStalls,
    } = actions;
    const { svgElements: svgElementsRef } = refs;
    const { applyStallStyling, getStallStatusPath } = styling;

    const isBulkEditModeRef = useRef(false);

    // Bulk edit mode management
    const toggleBulkEditMode = useCallback(() => {
        const currentMode = isBulkEditModeRef.current;

        if (!currentMode) {
            // Enter bulk mode
            clearSelection();
            setSelectedStalls(new Set());
            setBulkSubmitError(null);
            setBulkSubmitSuccess(false);
            isBulkEditModeRef.current = true;
            setIsBulkEditMode(true);
        } else {
            // Exit bulk mode
            setBulkSubmitError(null);
            setBulkSubmitSuccess(false);
            setIsBulkEditModalOpen(false);
            isBulkEditModeRef.current = false;
            setIsBulkEditMode(false);
            setSelectedStalls(new Set());
        }
    }, [
        clearSelection,
        setBulkSubmitError,
        setBulkSubmitSuccess,
        setIsBulkEditModalOpen,
        setSelectedStalls,
        setIsBulkEditMode,
    ]);

    const toggleStallSelection = useCallback(
        (svgCellId: string) => {
            if (!isBulkEditModeRef.current) return;

            setSelectedStalls((prev: Set<string>) => {
                const newSet = new Set(prev);
                if (newSet.has(svgCellId)) {
                    newSet.delete(svgCellId);
                } else {
                    newSet.add(svgCellId);
                }
                return newSet;
            });
        },
        [setSelectedStalls],
    );

    const clearBulkSelection = useCallback(() => {
        setSelectedStalls(new Set());
        setBulkSubmitError(null);
        setBulkSubmitSuccess(false);
    }, [setSelectedStalls, setBulkSubmitError, setBulkSubmitSuccess]);

    // Bulk form operations
    const handleBulkFormChange = useCallback(
        (
            field: keyof BulkEditFormData,
            value: string | number | undefined | null,
        ) => {
            setBulkFormData((prev: BulkEditFormData) => ({
                ...prev,
                [field]: value,
            }));
            setBulkSubmitError(null);
            setBulkSubmitSuccess(false);
        },
        [setBulkFormData, setBulkSubmitError, setBulkSubmitSuccess],
    );

    const saveBulkStallData = useCallback(
        async (
            data: BulkEditFormData,
            stallIds: string[],
        ): Promise<void> => {
            try {
                setIsBulkSubmitting(true);
                setBulkSubmitError(null);
                setBulkSubmitSuccess(false);

                const response = await axios.put(route('stalls.bulk-update'), {
                    stall_ids: Array.from(stallIds),
                    updates: data,
                });

                if (response.status < 200 || response.status >= 300) {
                    throw new Error(
                        response.data?.message || 'Failed to update stalls',
                    );
                }

                setBulkSubmitSuccess(true);

                // Update local stall map
                const updatedStalls: Stall[] = response.data?.updated || [];
                if (updatedStalls.length > 0) {
                    setDynamicStallMap((prevMap) => {
                        const updatedMap = new Map(prevMap);
                        updatedStalls.forEach((updatedStall: Stall) => {
                            updatedMap.set(updatedStall.svg_cell_id, updatedStall);
                        });
                        return updatedMap;
                    });
                    toast.success(
                        `${updatedStalls.length} stall${updatedStalls.length !== 1 ? 's' : ''} updated successfully!`,
                    );
                }

                // Update SVG styles
                updatedStalls.forEach((updatedStall: Stall) => {
                    const el = svgElementsRef.current?.get(
                        updatedStall.svg_cell_id,
                    );
                    if (el) {
                        const rect = el.querySelector('rect');
                        if (rect) {
                            applyStallStyling(
                                rect,
                                getStallStatusPath(updatedStall.status, false),
                                updatedStall.stall_number,
                            );
                        }
                    }
                });

                // Clear selection after successful update
                setTimeout(() => {
                    clearBulkSelection();
                    setIsBulkEditModalOpen(false);
                    setBulkSubmitSuccess(false);
                }, 1500);
            } catch (err: unknown) {
                console.error('Error saving bulk stall data:', err);
                const message =
                    err && typeof err === 'object' && 'response' in err
                        ? (err as { response?: { data?: { message?: string } } }).response?.data?.message || 'Failed to update stalls'
                        : err instanceof Error
                          ? err.message
                          : 'Failed to update stalls';
                setBulkSubmitError(message);
                toast.error(message);
                throw err;
            } finally {
                setIsBulkSubmitting(false);
            }
        },
        [
            setIsBulkSubmitting,
            setBulkSubmitError,
            setBulkSubmitSuccess,
            clearBulkSelection,
            setIsBulkEditModalOpen,
            setDynamicStallMap,
            svgElementsRef,
            applyStallStyling,
            getStallStatusPath,
        ],
    );

    const handleBulkFormSubmit = useCallback(
        async (
            selectedStalls: Set<string>,
            bulkFormData: BulkEditFormData,
        ) => {
            if (selectedStalls.size === 0) return;

            try {
                await saveBulkStallData(
                    bulkFormData,
                    Array.from(selectedStalls),
                );
            } catch {
                // Error is already handled in saveBulkStallData
            }
        },
        [saveBulkStallData],
    );

    const saveBulkAssignStalls = useCallback(
        async (data: BulkAssignStallsFormData): Promise<void> => {
            try {
                setIsBulkSubmitting(true);
                setBulkSubmitError(null);
                setBulkSubmitSuccess(false);

                const response = await axios.post(
                    route('stalls.bulk-assign-stalls'),
                    data,
                );

                if (response.status < 200 || response.status >= 300) {
                    throw new Error(
                        response.data?.message || 'Failed to assign stalls to map',
                    );
                }

                setBulkSubmitSuccess(true);

                const assignedStalls: Stall[] = response.data?.stalls || [];

                // Update dynamic stall map
                if (assignedStalls.length > 0) {
                    setDynamicStallMap((prevMap) => {
                        const updatedMap = new Map(prevMap);
                        assignedStalls.forEach((assignedStall: Stall) => {
                            updatedMap.set(
                                assignedStall.svg_cell_id,
                                assignedStall,
                            );
                        });
                        return updatedMap;
                    });

                    toast.success(
                        `${assignedStalls.length} stall${assignedStalls.length !== 1 ? 's' : ''} assigned successfully!`,
                    );
                }

                // Update visual styling on SVG
                assignedStalls.forEach((assignedStall: Stall) => {
                    const el = svgElementsRef.current?.get(
                        assignedStall.svg_cell_id,
                    );
                    if (el) {
                        const rect = el.querySelector('rect');
                        if (rect) {
                            applyStallStyling(
                                rect,
                                getStallStatusPath(
                                    assignedStall.status,
                                    false,
                                ),
                                assignedStall.stall_number,
                            );
                        }
                    }
                });

                // Clear selection and close modal after successful assign
                setTimeout(() => {
                    clearBulkSelection();
                    if (setIsAssignStallsModalOpen) {
                        setIsAssignStallsModalOpen(false);
                    }
                    setBulkSubmitSuccess(false);
                }, 1200);
            } catch (err: unknown) {
                console.error('Error saving bulk stall assignment:', err);
                const message =
                    err && typeof err === 'object' && 'response' in err
                        ? (err as { response?: { data?: { message?: string } } }).response?.data?.message || 'Failed to assign stalls'
                        : err instanceof Error
                          ? err.message
                          : 'Failed to assign stalls';
                setBulkSubmitError(message);
                toast.error(message);
                throw err;
            } finally {
                setIsBulkSubmitting(false);
            }
        },
        [
            setIsBulkSubmitting,
            setBulkSubmitError,
            setBulkSubmitSuccess,
            clearBulkSelection,
            setDynamicStallMap,
            svgElementsRef,
            applyStallStyling,
            getStallStatusPath,
        ],
    );

    return {
        isBulkEditModeRef,
        toggleBulkEditMode,
        toggleStallSelection,
        clearBulkSelection,
        handleBulkFormChange,
        handleBulkFormSubmit,
        saveBulkStallData,
        saveBulkAssignStalls,
    };
};
