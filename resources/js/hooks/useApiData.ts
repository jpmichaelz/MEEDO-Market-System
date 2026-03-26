import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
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
};

// LocalStorage cache utilities for rarely changing data
class LocalStorageCache {
    private prefix = 'meedo_cache_';

    set<T>(key: string, data: T, ttlMinutes: number = 60): void {
        const item = {
            data,
            timestamp: Date.now(),
            ttl: ttlMinutes * 60 * 1000, // Convert to milliseconds
        };
        localStorage.setItem(this.prefix + key, JSON.stringify(item));
    }

    get<T>(key: string): T | null {
        const item = localStorage.getItem(this.prefix + key);
        if (!item) return null;

        try {
            const parsed = JSON.parse(item);
            const now = Date.now();
            
            // Check if item is expired
            if (now - parsed.timestamp > parsed.ttl) {
                localStorage.removeItem(this.prefix + key);
                return null;
            }
            
            return parsed.data;
        } catch {
            localStorage.removeItem(this.prefix + key);
            return null;
        }
    }

    remove(key: string): void {
        localStorage.removeItem(this.prefix + key);
    }

    clear(): void {
        const keys = Object.keys(localStorage);
        keys.forEach(key => {
            if (key.startsWith(this.prefix)) {
                localStorage.removeItem(key);
            }
        });
    }
}

export const localStorageCache = new LocalStorageCache();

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
        cacheTime?: number;
        enabled?: boolean;
        localStorageKey?: string;
        localStorageTtl?: number;
    } = {}
) {
    const {
        staleTime = 5 * 60 * 1000, // 5 minutes default
        cacheTime = 10 * 60 * 1000, // 10 minutes default
        enabled = true,
        localStorageKey,
        localStorageTtl = 60, // 1 hour default for localStorage
    } = options;

    return useQuery({
        queryKey,
        queryFn: async () => {
            // Try localStorage first if key is provided
            if (localStorageKey) {
                const cachedData = localStorageCache.get<T>(localStorageKey);
                if (cachedData) {
                    return cachedData;
                }
            }

            // Fetch from API if not in localStorage or expired
            const data = await fetcher();
            
            // Store in localStorage if key is provided
            if (localStorageKey) {
                localStorageCache.set(localStorageKey, data, localStorageTtl);
            }

            return data;
        },
        staleTime,
        gcTime: cacheTime,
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
    } = {}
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
        hasNextPage: query.data ? query.data.current_page < query.data.last_page : false,
        hasPreviousPage: page > 1,
    };
}

/**
 * Hook for mutations with automatic cache invalidation
 */
export function useApiMutation<T, V>(
    mutationFn: (variables: V) => Promise<T>,
    options: {
        invalidateQueries?: (readonly unknown[] | ((variables: V) => readonly unknown[]))[];
        onSuccess?: (data: T, variables: V) => void;
        onError?: (error: Error) => void;
        localStorageKeysToRemove?: string[] | ((variables: V) => string[]);
    } = {}
) {
    const queryClient = useQueryClient();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const mutation = useMutation({
        mutationFn,
        onSuccess: (data, variables) => {
            // Invalidate specified queries to refetch fresh data
            options.invalidateQueries?.forEach(queryKeyOrFn => {
                if (typeof queryKeyOrFn === 'function') {
                    queryClient.invalidateQueries({ queryKey: queryKeyOrFn(variables) });
                } else {
                    queryClient.invalidateQueries({ queryKey: queryKeyOrFn });
                }
            });

            // Remove specified localStorage keys
            const keysToRemove = typeof options.localStorageKeysToRemove === 'function' 
                ? options.localStorageKeysToRemove(variables)
                : options.localStorageKeysToRemove;
            
            keysToRemove?.forEach(key => {
                localStorageCache.remove(key);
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
        queryKeys.forEach(queryKey => {
            queryClient.invalidateQueries({ queryKey });
        });
    };

    const clearCache = () => {
        queryClient.clear();
        localStorageCache.clear();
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
        } = {}
    ) => {
        queryClient.prefetchQuery({
            queryKey,
            queryFn: fetcher,
            staleTime: options.staleTime || 5 * 60 * 1000,
        });
    };

    return { prefetch };
}
