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

// ─── localStorage helpers ────────────────────────────────────────────────────

interface CacheEntry<T> {
    data: T;
    expiry: number; // Unix ms timestamp
}

function lsGet<T>(key: string): T | null {
    try {
        const raw = localStorage.getItem(key);
        if (!raw) return null;
        const entry: CacheEntry<T> = JSON.parse(raw);
        if (Date.now() > entry.expiry) {
            localStorage.removeItem(key);
            return null;
        }
        return entry.data;
    } catch {
        return null;
    }
}

function lsSet<T>(key: string, data: T, ttlMinutes: number): void {
    try {
        const entry: CacheEntry<T> = {
            data,
            expiry: Date.now() + ttlMinutes * 60 * 1000,
        };
        localStorage.setItem(key, JSON.stringify(entry));
    } catch {
        // Silently fail (e.g. private browsing quota exceeded)
    }
}

function lsRemove(keys: string[]): void {
    keys.forEach((k) => localStorage.removeItem(k));
}

// ─── useApiQuery ─────────────────────────────────────────────────────────────

export function useApiQuery<T>(
    queryKey: readonly unknown[],
    fetcher: () => Promise<T>,
    options: {
        staleTime?: number;
        gcTime?: number;
        enabled?: boolean;
        localStorageKey?: string;
        localStorageTtl?: number; // minutes
    } = {},
) {
    const {
        staleTime = 5 * 60 * 1000,
        gcTime = 10 * 60 * 1000,
        enabled = true,
        localStorageKey,
        localStorageTtl = 60,
    } = options;

    return useQuery({
        queryKey,
        queryFn: async () => {
            // 1. Return from localStorage if still fresh
            if (localStorageKey) {
                const cached = lsGet<T>(localStorageKey);
                if (cached !== null) return cached;
            }

            // 2. Fetch from network
            const data = await fetcher();

            // 3. Persist to localStorage
            if (localStorageKey) {
                lsSet(localStorageKey, data, localStorageTtl);
            }

            return data;
        },
        staleTime,
        gcTime,
        enabled,
        retry: 3,
        retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    });
}

// ─── usePaginatedQuery ───────────────────────────────────────────────────────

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

    const { staleTime = 2 * 60 * 1000, enabled = true } = options;

    const query = useQuery({
        queryKey: [...queryKey, page, perPage],
        queryFn: () => fetcher(page, perPage),
        staleTime,
        enabled,
        placeholderData: (previousData) => previousData,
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

// ─── useApiMutation ──────────────────────────────────────────────────────────

export function useApiMutation<T, V>(
    mutationFn: (variables: V) => Promise<T>,
    options: {
        invalidateQueries?: (
            | readonly unknown[]
            | ((variables: V) => readonly unknown[])
        )[];
        localStorageKeysToRemove?: string[] | ((variables: V) => string[]);
        onSuccess?: (data: T, variables: V) => void;
        onError?: (error: Error) => void;
    } = {},
) {
    const queryClient = useQueryClient();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const mutation = useMutation({
        mutationFn,
        onSuccess: (data, variables) => {
            // Invalidate React Query cache
            options.invalidateQueries?.forEach((queryKeyOrFn) => {
                if (typeof queryKeyOrFn === 'function') {
                    queryClient.invalidateQueries({
                        queryKey: queryKeyOrFn(variables),
                    });
                } else {
                    queryClient.invalidateQueries({ queryKey: queryKeyOrFn });
                }
            });

            // Clear related localStorage entries
            if (options.localStorageKeysToRemove) {
                const keys =
                    typeof options.localStorageKeysToRemove === 'function'
                        ? options.localStorageKeysToRemove(variables)
                        : options.localStorageKeysToRemove;
                lsRemove(keys);
            }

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

// ─── useRefreshQuery ─────────────────────────────────────────────────────────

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

// ─── usePrefetchQuery ────────────────────────────────────────────────────────

export function usePrefetchQuery() {
    const queryClient = useQueryClient();

    const prefetch = <T>(
        queryKey: readonly unknown[],
        fetcher: () => Promise<T>,
        options: { staleTime?: number } = {},
    ) => {
        queryClient.prefetchQuery({
            queryKey,
            queryFn: fetcher,
            staleTime: options.staleTime ?? 5 * 60 * 1000,
        });
    };

    return { prefetch };
}