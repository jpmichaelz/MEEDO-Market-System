import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import type { ReactNode } from 'react';

/**
 * React Query Client Configuration
 *
 * This configuration provides:
 * - Default stale time of 5 minutes (data considered fresh for 5 minutes)
 * - Cache time of 10 minutes (data kept in memory for 10 minutes after becoming inactive)
 * - Retry mechanism for failed requests
 * - Refetch on window focus disabled (reduces unnecessary API calls)
 * - Refetch on reconnect enabled (good for offline/online scenarios)
 */
const createQueryClient = () => {
    return new QueryClient({
        defaultOptions: {
            queries: {
                // Data is considered fresh for 5 minutes
                staleTime: 5 * 60 * 1000, // 5 minutes in milliseconds

                // Data stays in cache for 10 minutes after becoming inactive
                gcTime: 10 * 60 * 1000, // 10 minutes in milliseconds

                // Retry failed requests up to 3 times
                retry: 3,

                // Don't refetch on window focus (reduces unnecessary API calls)
                refetchOnWindowFocus: false,

                // Refetch when reconnecting to the internet
                refetchOnReconnect: true,

                // Don't refetch on component mount if data is fresh
                refetchOnMount: false,

                // Retry delay with exponential backoff
                retryDelay: (attemptIndex) =>
                    Math.min(1000 * 2 ** attemptIndex, 30000),
            },
            mutations: {
                // Retry mutations once on failure
                retry: 1,

                // Retry delay for mutations
                retryDelay: 1000,
            },
        },
    });
};

// Create a singleton query client instance
let queryClient: QueryClient;

const getQueryClient = () => {
    if (!queryClient) {
        queryClient = createQueryClient();
    }
    return queryClient;
};

interface QueryProviderProps {
    children: ReactNode;
}

/**
 * QueryProvider Component - Wraps app with React Query and shows TanStack DevTools in development only.
 */
export function QueryProvider({ children }: QueryProviderProps) {
    const queryClientInstance = getQueryClient();

    return (
        <QueryClientProvider client={queryClientInstance}>
            {children}
            {/* Tanstack DevTools Icon only shows in development but hidden or removed in production - dev only */}
            {import.meta.env.DEV && (
                <ReactQueryDevtools initialIsOpen={false} position="bottom" />
            )}
        </QueryClientProvider>
    );
}

// Export the query client instance for direct access when needed
export { getQueryClient };
