import { usePage } from '@inertiajs/react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { queryKeys } from './useApiData';

export interface ReferenceData {
    establishments: unknown[] | null;
    sections: unknown[] | null;
    locations: Record<string, string>;
}

// Hardcoded locations (keep in sync with backend)
const LOCATIONS = {
    public_gymnasium: 'Public Gymnasium',
    lambago_cafe: 'Lambago Cafe',
};

export function useReferenceData() {
    const page = usePage<{ reference: ReferenceData }>();
    const queryClient = useQueryClient();

    // Hydrate React Query cache with initial data from Inertia props
    useEffect(() => {
        if (page.props.reference) {
            // Set establishments in cache
            queryClient.setQueryData(
                queryKeys.establishments,
                page.props.reference.establishments,
            );
            // Set sections in cache
            queryClient.setQueryData(
                queryKeys.sections,
                page.props.reference.sections,
            );
        }
    }, [page.props.reference, queryClient]);

    // Return data directly from props (instant)
    return {
        ...(page.props.reference || {
            establishments: [],
            sections: [],
        }),
        locations: LOCATIONS,
    };
}

export function useEstablishments() {
    const { establishments } = useReferenceData();
    return useQuery({
        queryKey: queryKeys.establishments,
        queryFn: () => Promise.resolve(establishments),
        initialData: establishments,
        staleTime: Infinity,
    });
}

export function useSections() {
    const { sections } = useReferenceData();
    return useQuery({
        queryKey: queryKeys.sections,
        queryFn: () => Promise.resolve(sections),
        initialData: sections,
        staleTime: Infinity,
    });
}

export function useLocations() {
    // Locations are hardcoded - no need for React Query
    return {
        data: LOCATIONS,
        isLoading: false,
        isError: false,
    };
}
