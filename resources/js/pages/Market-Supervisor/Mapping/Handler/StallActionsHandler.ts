import axios from 'axios';
import { useCallback } from 'react';

import type { Stall } from '../types';

export interface StallFormData {
    stall_number: string;
    status: 'available' | 'occupied' | 'reserved' | 'maintenance';
    rental_rate?: number;
    establishment: string;
    section_id?: number;
}

export const useStallActionsHandler = (
    stallMap: Map<string, Stall>,
    setIsFetchingStall: (fetching: boolean) => void,
    setSubmitError: (error: string | null) => void,
    setIsSubmitting: (submitting: boolean) => void,
    setSubmitSuccess: (success: boolean) => void,
    currentEstablishment: string,
    setFormData: (data: StallFormData | ((prev: StallFormData) => StallFormData)) => void,
    setSubmitErrorFromForm: (error: string | null) => void,
    setSubmitSuccessFromForm: (success: boolean) => void,
    selectedStallData: Stall | null
) => {
    // Stall data operations
    const fetchStallData = useCallback(
        async (svgCellId: string): Promise<Stall | null> => {
            try {
                setIsFetchingStall(true);
                setSubmitError(null);

                const url = currentEstablishment === 'all' 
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
                setSubmitError(err instanceof Error ? err.message : 'Failed to fetch stall data');
                return null;
            } finally {
                setIsFetchingStall(false);
            }
        },
        [currentEstablishment, setIsFetchingStall, setSubmitError],
    );

    const saveStallData = useCallback(
        async (data: StallFormData, svgCellId: string): Promise<Stall> => {
            setIsSubmitting(true);
            setSubmitError(null);
            setSubmitSuccess(false);

            const existingStall = stallMap.get(svgCellId);
            const isUpdate = !!existingStall;

            try {

                const url = isUpdate ? `/api/stalls/${existingStall.id}` : '/api/stalls';
                const method = isUpdate ? 'put' : 'post';

                const payload = {
                    ...data,
                    svg_cell_id: svgCellId,
                    ...(isUpdate && { stall_id: existingStall.id }),
                };

                const response = await axios({
                    url,
                    method,
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                        'Accept': 'application/json',
                    },
                    withCredentials: true,
                    data: payload,
                });

                const savedStall = response.data;
                setSubmitSuccess(true);
                return savedStall;
            } catch (err: unknown) {
                console.error('Error saving stall data:', err);

                let message = `Failed to ${isUpdate ? 'update' : 'create'} stall`;
                
                if (err && typeof err === 'object' && 'response' in err) {
                    const axiosError = err as { response?: { data?: { message?: string } } };
                    message = axiosError.response?.data?.message || message;
                } else if (err instanceof Error) {
                    message = err.message || message;
                }

                setSubmitError(message);
                throw err;
            } finally {
                setIsSubmitting(false);
            }
        },
        [stallMap, setIsSubmitting, setSubmitError, setSubmitSuccess],
    );

    // Stall form operations
    const getAutoSectionId = (establishment: string): number => {
        const sectionMap: { [key: string]: number } = {
            'public_market': 1,    // Default to Meat Section for public market
            'public_gymnasium': 4, // Gymnasium
            'bus_terminal': 1,     // Default to Meat Section for bus terminal
            'lambago_cafe': 1,     // Default to Meat Section for lambago cafe
        };
        // Handle 'all' case by defaulting to public_gymnasium
        const effectiveEstablishment = establishment === 'all' ? 'public_gymnasium' : establishment;
        return sectionMap[effectiveEstablishment] || 1; // Default to Meat Section (ID: 1)
    };

    // Helper function to get stall number prefix based on establishment
    const getStallNumberPrefix = (establishment: string): string => {
        const prefixMap: { [key: string]: string } = {
            'public_gymnasium': 'GYM-',
            'lambago_cafe': 'Lambago-',
            'public_market': 'PM-',
            'bus_terminal': 'BT-'
        };
        // Handle 'all' case by defaulting to public_gymnasium
        const effectiveEstablishment = establishment === 'all' ? 'public_gymnasium' : establishment;
        return prefixMap[effectiveEstablishment] || '';
    };

    const handleFormChange = useCallback((field: keyof StallFormData, value: string | number | undefined) => {
        setFormData((prev: StallFormData) => ({ ...prev, [field]: value }));
        setSubmitErrorFromForm(null);
        setSubmitSuccessFromForm(false);

        // Auto-assign section and stall number prefix when establishment changes in create mode
        if (field === 'establishment' && !selectedStallData) {
            const autoSectionId = getAutoSectionId(value as string);
            const stallPrefix = getStallNumberPrefix(value as string);
            setFormData((prev: StallFormData) => ({ 
                ...prev, 
                section_id: autoSectionId,
                stall_number: stallPrefix
            }));
        }
    }, [setFormData, setSubmitErrorFromForm, setSubmitSuccessFromForm, selectedStallData]);

    return {
        fetchStallData,
        saveStallData,
        handleFormChange,
        getAutoSectionId,
    };
};
