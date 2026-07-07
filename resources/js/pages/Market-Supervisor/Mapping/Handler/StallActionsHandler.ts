import { useCallback } from 'react';

import type { Stall } from '../types';

export interface StallFormData {
    stall_number: string;
    status: 'available' | 'occupied' | 'reserved' | 'maintenance';
    rental_rate?: number;
    establishment: string;
    section_id?: number | null;
}

export const useStallActionsHandler = (
    stallMap: Map<string, Stall>,
    setIsFetchingStall: (fetching: boolean) => void,
    setSubmitError: (error: string | null) => void,
    setIsSubmitting: (submitting: boolean) => void,
    setSubmitSuccess: (success: boolean) => void,
    currentEstablishment: string,
    setFormData: (
        data: StallFormData | ((prev: StallFormData) => StallFormData),
    ) => void,
    setSubmitErrorFromForm: (error: string | null) => void,
    setSubmitSuccessFromForm: (success: boolean) => void,
    selectedStallData: Stall | null,
) => {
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
                        // Stall doesn't exist yet - create mode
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

    // Stall form operations
    const getAutoSectionId = (establishment: string): number | null => {
        const sectionMap: { [key: string]: number | null } = {
            public_market: 14, // Default to Meat Section (section_id: 14) for public market
            public_gymnasium: null, // No section needed
            bus_terminal: null, // No section needed
            lambago_cafe_barangay_6: null, // No section needed
            lambago_cafe_barangay_3: null, // No section needed
            lambago_cafe: null, // No section needed
        };
        // Handle 'all' case by defaulting to public_gymnasium
        const effectiveEstablishment =
            establishment === 'all' ? 'public_gymnasium' : establishment;
        return (
            sectionMap[effectiveEstablishment] ??
            (effectiveEstablishment === 'public_market' ? 14 : null)
        );
    };

    // Helper function to get stall number prefix based on establishment
    const getStallNumberPrefix = (establishment: string): string => {
        const prefixMap: { [key: string]: string } = {
            public_gymnasium: 'GYM-',
            lambago_cafe_barangay_6: 'Lambago-',
            lambago_cafe_barangay_3: 'Lambago-',
            lambago_cafe: 'Lambago-',
            public_market: 'PM-',
            bus_terminal: 'BT-',
        };
        // Handle 'all' case by defaulting to public_gymnasium
        const effectiveEstablishment =
            establishment === 'all' ? 'public_gymnasium' : establishment;
        return prefixMap[effectiveEstablishment] || '';
    };

    const handleFormChange = useCallback(
        (
            field: keyof StallFormData,
            value: string | number | null | undefined,
        ) => {
            // If we're changing the stall number, enforce the prefix
            if (field === 'stall_number') {
                setFormData((prev: StallFormData) => {
                    const currentEstablishment = prev.establishment;
                    const prefix = getStallNumberPrefix(currentEstablishment);
                    let newValue = value as string;
                    
                    // If there's a prefix, ensure the value starts with it
                    if (prefix) {
                        if (!newValue.startsWith(prefix)) {
                            // If user deleted the prefix, add it back
                            newValue = prefix + newValue.replace(/^.*?(?=\d|$)/, '');
                        }
                    }
                    
                    return { ...prev, [field]: newValue };
                });
            } else {
                setFormData((prev: StallFormData) => ({ ...prev, [field]: value }));
            }

            setSubmitErrorFromForm(null);
            setSubmitSuccessFromForm(false);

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
            setSubmitErrorFromForm,
            setSubmitSuccessFromForm,
            selectedStallData,
        ],
    );

    return {
        fetchStallData,
        handleFormChange,
        getAutoSectionId,
    };
};
