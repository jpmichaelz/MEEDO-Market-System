import axios from 'axios';
import { useCallback } from 'react';
import type { Stall } from '../types';
import type { StallFormData } from './StallActionsHandler';

export const useUpdateStallHandler = (
    stallMap: Map<string, Stall>,
    setIsSubmitting: (submitting: boolean) => void,
    setSubmitError: (error: string | null) => void,
    setSubmitSuccess: (success: boolean) => void,
    setDynamicStallMap: (
        map:
            | Map<string, Stall>
            | ((prev: Map<string, Stall>) => Map<string, Stall>),
    ) => void,
    svgElementsRef: React.MutableRefObject<Map<string, Element>>,
    applyStallStyling: (
        rect: Element,
        statusPath: string,
        stallNumber?: string,
    ) => void,
    getStallStatusPath: (status: string, isOccupied: boolean) => string,
    setOccupiedStalls: (
        stalls: string[] | ((prev: string[]) => string[]),
    ) => void,
) => {
    const updateStall = useCallback(
        async (data: StallFormData, svgCellId: string): Promise<Stall> => {
            setIsSubmitting(true);
            setSubmitError(null);
            setSubmitSuccess(false);

            const existingStall = stallMap.get(svgCellId);

            if (!existingStall) {
                const error =
                    'Stall does not exist. Cannot update a non-existent stall.';
                setSubmitError(error);
                setIsSubmitting(false);
                throw new Error(error);
            }

            try {
                const url = `/api/stalls/${existingStall.id}`;
                const payload = {
                    ...data,
                    svg_cell_id: svgCellId,
                    stall_id: existingStall.id,
                };

                const response = await axios.put(url, payload);
                const savedStall = response.data;
                setSubmitSuccess(true);

                setDynamicStallMap((prevMap) => {
                    const updatedMap = new Map(prevMap);
                    updatedMap.set(svgCellId, savedStall);
                    return updatedMap;
                });

                const el = svgElementsRef.current.get(svgCellId);
                if (el) {
                    const rect = el.querySelector('rect');
                    if (rect) {
                        applyStallStyling(
                            rect,
                            getStallStatusPath(savedStall.status, false),
                            savedStall.stall_number,
                        );
                    }
                }

                if (
                    savedStall.status === 'occupied' ||
                    data.status === 'occupied'
                ) {
                    const fetchOccupiedStalls = async () => {
                        try {
                            const response = await fetch(
                                '/api/stalls/occupied',
                            );
                            if (response.ok) {
                                const responseData = await response.json();
                                const ids = (
                                    Object.values(responseData) as {
                                        svg_cell_id: string;
                                    }[]
                                ).map((s) => s.svg_cell_id);
                                setOccupiedStalls(ids);
                            }
                        } catch (err) {
                            console.error(
                                'Error refreshing occupied stalls:',
                                err,
                            );
                        }
                    };
                    fetchOccupiedStalls();
                }

                return savedStall;
            } catch (err: unknown) {
                console.error('Error updating stall data:', err);

                let message = 'Failed to update stall';

                if (err && typeof err === 'object' && 'response' in err) {
                    const axiosError = err as {
                        response?: {
                            data?: {
                                message?: string;
                                errors?: Record<string, string[]>;
                            };
                            status?: number;
                        };
                    };

                    console.error(
                        'Validation errors:',
                        axiosError.response?.data?.errors,
                    );

                    if (axiosError.response?.status === 401) {
                        message =
                            'Your session has expired. Please refresh the page and log in again.';
                    } else if (axiosError.response?.status === 403) {
                        message =
                            'You do not have permission to update stalls. Market Supervisor role required.';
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
        [
            stallMap,
            setIsSubmitting,
            setSubmitError,
            setSubmitSuccess,
            setDynamicStallMap,
            svgElementsRef,
            applyStallStyling,
            getStallStatusPath,
            setOccupiedStalls,
        ],
    );

    return {
        updateStall,
    };
};
