import axios from 'axios';
import { useCallback } from 'react';

import { getSecureHeaders } from '@/lib/csrf';
import type { Stall } from '../types';
import type { StallFormData } from './StallActionsHandler';

export const useUpdateStallHandler = (
    stallMap: Map<string, Stall>,
    setIsSubmitting: (submitting: boolean) => void,
    setSubmitError: (error: string | null) => void,
    setSubmitSuccess: (success: boolean) => void,
    setDynamicStallMap: (map: Map<string, Stall> | ((prev: Map<string, Stall>) => Map<string, Stall>)) => void,
    svgElementsRef: React.MutableRefObject<Map<string, Element>>,
    applyStallStyling: (rect: Element, statusPath: string) => void,
    getStallStatusPath: (status: string, isOccupied: boolean) => string,
    setOccupiedStalls: (stalls: string[] | ((prev: string[]) => string[])) => void
) => {
    const updateStall = useCallback(
        async (data: StallFormData, svgCellId: string): Promise<Stall> => {
            setIsSubmitting(true);
            setSubmitError(null);
            setSubmitSuccess(false);

            const existingStall = stallMap.get(svgCellId);
            
            // Only allow updates, not creation
            if (!existingStall) {
                const error = 'Stall does not exist. Cannot update a non-existent stall.';
                setSubmitError(error);
                setIsSubmitting(false);
                throw new Error(error);
            }

            try {
                const url = `/api/stalls/${existingStall.id}`;
                const method = 'put';

                // Debug CSRF token
                const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
                console.log('CSRF Token being used:', csrfToken);
                console.log('Request URL:', url);

                const payload = {
                    ...data,
                    svg_cell_id: svgCellId,
                    stall_id: existingStall.id,
                };

                console.log('Request payload:', payload);

                const response = await axios({
                    url,
                    method,
                    headers: getSecureHeaders(),
                    withCredentials: true,
                    data: payload,
                });

                const savedStall = response.data;
                setSubmitSuccess(true);

                // Update stallMap to prevent stale cache
                // This ensures the next click shows updated data
                setDynamicStallMap(prevMap => {
                    const updatedMap = new Map(prevMap);
                    updatedMap.set(svgCellId, savedStall);
                    return updatedMap;
                });

                // Update visual styling
                const el = svgElementsRef.current.get(svgCellId);
                if (el) {
                    const rect = el.querySelector('rect');
                    if (rect) {
                        applyStallStyling(rect, getStallStatusPath(savedStall.status, false));
                    }
                }

                // Refresh occupied stalls list if status changed to/from occupied
                if (savedStall.status === 'occupied' || data.status === 'occupied') {
                    const fetchOccupiedStalls = async () => {
                        try {
                            const response = await fetch('/api/stalls/occupied');
                            if (response.ok) {
                                const responseData = await response.json();
                                const ids = (Object.values(responseData) as { svg_cell_id: string }[]).map((s) => s.svg_cell_id);
                                setOccupiedStalls(ids);
                            }
                        } catch (err) {
                            console.error('Error refreshing occupied stalls:', err);
                        }
                    };
                    fetchOccupiedStalls();
                }

                return savedStall;
            } catch (err: unknown) {
                console.error('Error updating stall data:', err);

                let message = 'Failed to update stall';
                
                if (err && typeof err === 'object' && 'response' in err) {
                    const axiosError = err as { response?: { data?: { message?: string }, status?: number } };
                    
                    // Handle specific authorization errors
                    if (axiosError.response?.status === 401) {
                        message = 'Your session has expired. Please refresh the page and log in again.';
                    } else if (axiosError.response?.status === 403) {
                        message = 'You do not have permission to update stalls. Market Supervisor role required.';
                    } else {
                        message = axiosError.response?.data?.message || message;
                    }
                } else if (err instanceof Error) {
                    message = err.message || message;
                }

                setSubmitError(message);
                throw err;
            } finally {
                setIsSubmitting(false);
            }
        },
        [stallMap, setIsSubmitting, setSubmitError, setSubmitSuccess, setDynamicStallMap, svgElementsRef, applyStallStyling, getStallStatusPath, setOccupiedStalls],
    );

    return {
        updateStall,
    };
};