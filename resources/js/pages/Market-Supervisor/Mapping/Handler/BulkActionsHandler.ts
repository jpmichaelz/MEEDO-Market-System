import axios from 'axios';
import { useCallback, useRef } from 'react';
import { route } from 'ziggy-js';

import type { BulkEditFormData, Stall } from '../types';
import type { BulkActionsConfig } from './HandlerTypes';

export const useBulkActionsHandler = (config: BulkActionsConfig) => {
    const { actions, refs, styling } = config;
    const {
        clearSelection,
        setSelectedStalls,
        setBulkSubmitError,
        setBulkSubmitSuccess,
        setIsBulkEditModalOpen,
        setIsBulkEditMode,
        setBulkFormData,
        setIsBulkSubmitting,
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
            value: string | number | undefined,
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

                // Update local stall data
                const updatedStalls = response.data;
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
                }, 2000);
            } catch (err) {
                console.error('Error saving bulk stall data:', err);
                setBulkSubmitError(
                    err instanceof Error
                        ? err.message
                        : 'Failed to update stalls',
                );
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

    return {
        isBulkEditModeRef,
        toggleBulkEditMode,
        toggleStallSelection,
        clearBulkSelection,
        handleBulkFormChange,
        handleBulkFormSubmit,
        saveBulkStallData,
    };
};
