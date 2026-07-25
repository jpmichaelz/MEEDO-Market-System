import { useCallback } from 'react';

import { getAutoSectionId, getStallNumberPrefix } from '@/consts/establishments';
import type { Stall } from '../types';
import type { StallActionsConfig } from './HandlerTypes';

export interface StallFormData {
    stall_number: string;
    status: 'available' | 'occupied' | 'reserved' | 'maintenance';
    rental_rate?: number;
    establishment: string;
    section_id?: number | null;
}

export const useStallActionsHandler = (config: StallActionsConfig) => {
    const { data, actions } = config;
    const { currentEstablishment, selectedStallData } = data;
    const {
        setIsFetchingStall,
        setSubmitError,
        setFormData,
    } = actions;

    // Stall data operations
    const fetchStallData = useCallback(
        async (svgCellId: string): Promise<Stall | null> => {
            try {
                setIsFetchingStall(true);
                setSubmitError(null);

                const url =
                    currentEstablishment === 'all'
                        ? `/api/stalls/by-svg-cell/${encodeURIComponent(svgCellId)}`
                        : `/api/stalls/by-svg-cell/${encodeURIComponent(svgCellId)}?establishment=${encodeURIComponent(currentEstablishment)}`;
                const response = await fetch(url);
                if (!response.ok) {
                    if (response.status === 404) {
                        return null;
                    }
                    throw new Error('Failed to fetch stall data');
                }

                return await response.json();
            } catch (err) {
                console.error('Error fetching stall data:', err);
                setSubmitError(
                    err instanceof Error
                        ? err.message
                        : 'Failed to fetch stall data',
                );
                return null;
            } finally {
                setIsFetchingStall(false);
            }
        },
        [currentEstablishment, setIsFetchingStall, setSubmitError],
    );

    const handleFormChange = useCallback(
        (
            field: keyof StallFormData,
            value: string | number | null | undefined,
        ) => {
            // If we're changing the stall number, enforce the prefix
            if (field === 'stall_number') {
                setFormData((prev: StallFormData) => {
                    const est = prev.establishment;
                    const prefix = getStallNumberPrefix(est);
                    let newValue = value as string;

                    if (prefix) {
                        if (!newValue.startsWith(prefix)) {
                            newValue = prefix + newValue.replace(/^.*?(?=\d|$)/, '');
                        }
                    }

                    return { ...prev, [field]: newValue };
                });
            } else {
                setFormData((prev: StallFormData) => ({ ...prev, [field]: value }));
            }

            setSubmitError(null);

            // Auto-assign section and stall number prefix when establishment changes in create mode
            if (field === 'establishment' && !selectedStallData) {
                const autoSectionId = getAutoSectionId(value as string);
                const stallPrefix = getStallNumberPrefix(value as string);
                setFormData((prev: StallFormData) => ({
                    ...prev,
                    section_id: autoSectionId,
                    stall_number: stallPrefix,
                }));
            }
        },
        [
            setFormData,
            setSubmitError,
            selectedStallData,
        ],
    );

    return {
        fetchStallData,
        handleFormChange,
        getAutoSectionId,
    };
};
