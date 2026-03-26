import axios from 'axios';
import { useApiQuery, usePaginatedQuery, useApiMutation, queryKeys } from './useApiData';
import type { PaginatedResponse } from './useApiData';

// User type definition
export interface User {
    id: number;
    name: string;
    email: string;
    role: string;
    created_at: string;
    updated_at: string;
}

// API fetcher functions
const fetchUsers = async (page: number, perPage: number): Promise<PaginatedResponse<User>> => {
    const response = await axios.get(`/head/manage-users?page=${page}&per_page=${perPage}`);
    return response.data;
};

const fetchUser = async (id: number | string): Promise<User> => {
    const response = await axios.get(`/head/users/${id}`);
    return response.data.data;
};

const updateUser = async (userData: { id: number; name: string; email: string; role: string }): Promise<User> => {
    const response = await axios.put(`/head/users/${userData.id}`, userData);
    return response.data.data;
};

const deleteUser = async (id: number): Promise<void> => {
    await axios.delete(`/head/users/${id}`);
};

/**
 * Hook for fetching paginated users with caching
 * 
 * Features:
 * - 2-minute stale time for paginated data
 * - Keeps previous data while loading new pages
 * - Automatic pagination state management
 */
export function useUsers() {
    return usePaginatedQuery(
        queryKeys.users,
        fetchUsers,
        {
            staleTime: 2 * 60 * 1000, // 2 minutes - shorter for list data that changes more often
        }
    );
}

/**
 * Hook for fetching a single user with caching
 * 
 * Features:
 * - 5-minute stale time for individual user data
 * - localStorage caching for 1 hour (rarely changes)
 * - Automatic cache invalidation when user data changes
 */
export function useUser(id: number | string, enabled: boolean = true) {
    return useApiQuery(
        queryKeys.user(id),
        () => fetchUser(id),
        {
            staleTime: 5 * 60 * 1000, // 5 minutes
            enabled,
            localStorageKey: `user_${id}`, // Cache in localStorage for 1 hour
            localStorageTtl: 60,
        }
    );
}

/**
 * Hook for updating user with automatic cache invalidation
 * 
 * Features:
 * - Optimistic updates (can be enhanced)
 * - Automatic cache invalidation for affected queries
 * - localStorage cleanup
 * - Loading state management
 */
export function useUpdateUser() {
    return useApiMutation(
        updateUser,
        {
            // Invalidate all user-related queries after successful update
            invalidateQueries: [
                queryKeys.users,
                (variables: { id: number }) => queryKeys.user(variables.id),
            ],
            // Remove specific user from localStorage
            localStorageKeysToRemove: (variables: { id: number }) => [`user_${variables.id}`],
            onSuccess: (data, variables) => {
                console.log(`User ${variables.id} updated successfully`);
                // You could show a success toast here
            },
            onError: (error) => {
                console.error('Failed to update user:', error);
                // You could show an error toast here
            },
        }
    );
}

/**
 * Hook for deleting user with automatic cache invalidation
 */
export function useDeleteUser() {
    return useApiMutation(
        deleteUser,
        {
            invalidateQueries: [
                queryKeys.users,
            ],
            // Remove deleted user from localStorage
            localStorageKeysToRemove: (variables: number) => [`user_${variables}`],
            onSuccess: (_, variables) => {
                console.log(`User ${variables} deleted successfully`);
            },
            onError: (error) => {
                console.error('Failed to delete user:', error);
            },
        }
    );
}

/**
 * Hook for fetching user roles (example of rarely changing data)
 * 
 * Features:
 * - 30-minute stale time (roles rarely change)
 * - localStorage caching for 24 hours
 * - No automatic refetch on window focus
 */
export function useUserRoles() {
    const fetchRoles = async (): Promise<string[]> => {
        // This would typically be an API call
        // For demo purposes, returning static data
        return ['admin', 'supervisor', 'staff', 'vendor'];
    };

    return useApiQuery(
        ['user_roles'],
        fetchRoles,
        {
            staleTime: 30 * 60 * 1000, // 30 minutes - roles rarely change
            localStorageKey: 'user_roles',
            localStorageTtl: 24 * 60, // 24 hours in localStorage
        }
    );
}
