import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

// Types for API responses
export interface ApiResponse<T> {
    data: T;
    message?: string;
    status: number;
}

export interface PaginatedResponse<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
}

// Cache key factory for consistent query keys
export const queryKeys = {
    users: ['users'] as const,
    user: (id: number | string) => ['users', id] as const,
    stalls: ['stalls'] as const,
    stall: (id: number | string) => ['stalls', id] as const,
    vendors: ['vendors'] as const,
    vendor: (id: number | string) => ['vendors', id] as const,
    rentals: ['rentals'] as const,
    rental: (id: number | string) => ['rentals', id] as const,
    establishments: ['reference', 'establishments'] as const,
    sections: ['reference', 'sections'] as const,
    dashboard: ['dashboard'] as const,
    dashboardStats: ['dashboard', 'stats'] as const,
};

/**
 * Generic hook for fetching data with caching
 *
 * @param queryKey - Unique key for the query cache
 * @param fetcher - Function that returns a promise with the data
 * @param options - Additional query options
 */
export function useApiQuery<T>(
    queryKey: readonly unknown[],
    fetcher: () => Promise<T>,
    options: {
        staleTime?: number;
        gcTime?: number;
        enabled?: boolean;
    } = {},
) {
    const {
        staleTime = 5 * 60 * 1000, // 5 minutes default
        gcTime = 10 * 60 * 1000, // 10 minutes default
        enabled = true,
    } = options;

    return useQuery({
        queryKey,
        queryFn: fetcher,
        staleTime,
        gcTime,
        enabled,
        retry: 3,
        retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    });
}

/**
 * Hook for fetching paginated data
 */
export function usePaginatedQuery<T>(
    queryKey: readonly unknown[],
    fetcher: (page: number, perPage: number) => Promise<PaginatedResponse<T>>,
    options: {
        staleTime?: number;
        enabled?: boolean;
    } = {},
) {
    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(10);

    const {
        staleTime = 2 * 60 * 1000, // 2 minutes default for paginated data
        enabled = true,
    } = options;

    const query = useQuery({
        queryKey: [...queryKey, page, perPage],
        queryFn: () => fetcher(page, perPage),
        staleTime,
        enabled,
        placeholderData: (previousData) => previousData, // Keep previous data while fetching new page
    });

    return {
        ...query,
        page,
        perPage,
        setPage,
        setPerPage,
        hasNextPage: query.data
            ? query.data.current_page < query.data.last_page
            : false,
        hasPreviousPage: page > 1,
    };
}

/**
 * Hook for mutations with automatic cache invalidation
 */
export function useApiMutation<T, V>(
    mutationFn: (variables: V) => Promise<T>,
    options: {
        invalidateQueries?: (
            | readonly unknown[]
            | ((variables: V) => readonly unknown[])
        )[];
        onSuccess?: (data: T, variables: V) => void;
        onError?: (error: Error) => void;
    } = {},
) {
    const queryClient = useQueryClient();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const mutation = useMutation({
        mutationFn,
        onSuccess: (data, variables) => {
            // Invalidate specified queries to refetch fresh data
            options.invalidateQueries?.forEach((queryKeyOrFn) => {
                if (typeof queryKeyOrFn === 'function') {
                    queryClient.invalidateQueries({
                        queryKey: queryKeyOrFn(variables),
                    });
                } else {
                    queryClient.invalidateQueries({ queryKey: queryKeyOrFn });
                }
            });

            // Call custom onSuccess callback
            options.onSuccess?.(data, variables);
        },
        onError: (error) => {
            console.error('Mutation error:', error);
            options.onError?.(error);
        },
        onSettled: () => {
            setIsSubmitting(false);
        },
    });

    const execute = async (variables: V) => {
        setIsSubmitting(true);
        return mutation.mutateAsync(variables);
    };

    return {
        ...mutation,
        execute,
        isSubmitting,
    };
}

/**
 * Hook for manual cache refresh
 */
export function useRefreshQuery() {
    const queryClient = useQueryClient();

    const refresh = (queryKey: readonly unknown[]) => {
        queryClient.invalidateQueries({ queryKey });
    };

    const refreshMultiple = (queryKeys: readonly unknown[][]) => {
        queryKeys.forEach((queryKey) => {
            queryClient.invalidateQueries({ queryKey });
        });
    };

    const clearCache = () => {
        queryClient.clear();
    };

    return { refresh, refreshMultiple, clearCache };
}

/**
 * Hook for prefetching data (useful for optimistic loading)
 */
export function usePrefetchQuery() {
    const queryClient = useQueryClient();

    const prefetch = <T>(
        queryKey: readonly unknown[],
        fetcher: () => Promise<T>,
        options: {
            staleTime?: number;
        } = {},
    ) => {
        queryClient.prefetchQuery({
            queryKey,
            queryFn: fetcher,
            staleTime: options.staleTime || 5 * 60 * 1000,
        });
    };

    return { prefetch };
}
