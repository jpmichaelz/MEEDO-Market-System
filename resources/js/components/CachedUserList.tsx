import { useState } from 'react';
import { toast } from 'sonner';
import { queryKeys, useRefreshQuery } from '../hooks/useApiData';
import {
    useDeleteUser,
    useUpdateUser,
    useUser,
    useUserRoles,
    useUsers,
} from '../hooks/useUsers';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

/**
 * CachedUserList Component
 *
 * This component demonstrates the complete caching strategy:
 * - Paginated data fetching with caching
 * - Individual user data caching with localStorage
 * - CRUD operations with automatic cache invalidation
 * - Manual cache refresh capabilities
 * - Loading states and error handling
 */
export function CachedUserList() {
    const [selectedUserId, setSelectedUserId] = useState<number | null>(null);

    // Fetch paginated users with 2-minute cache
    const {
        data: usersData,
        isLoading,
        error,
        page,
        setPage,
        hasNextPage,
        hasPreviousPage,
    } = useUsers();

    // Fetch selected user details with 5-minute cache + localStorage
    const { data: selectedUser, isLoading: isLoadingUser } = useUser(
        selectedUserId || 0,
        !!selectedUserId,
    );

    // Fetch user roles with 30-minute cache + localStorage (rarely changes)
    const { data: userRoles } = useUserRoles();

    // Mutation hooks with automatic cache invalidation
    const updateUserMutation = useUpdateUser();
    const deleteUserMutation = useDeleteUser();

    // Manual cache refresh utilities
    const { refresh, refreshMultiple, clearCache } = useRefreshQuery();

    const users = usersData?.data || [];
    const pagination = usersData
        ? {
              current: usersData.current_page,
              last: usersData.last_page,
              total: usersData.total,
              perPage: usersData.per_page,
          }
        : null;

    // Handle user update with cache invalidation
    const handleUpdateUser = async (
        userId: number,
        updates: Partial<{ name: string; email: string; role: string }>,
    ) => {
        try {
            await updateUserMutation.execute({
                id: userId,
                name: updates.name || '',
                email: updates.email || '',
                role: updates.role || '',
            });

            toast.success('User updated successfully!');

            // The cache is automatically invalidated by the mutation hook
            // but we can also manually refresh if needed
            refresh([...queryKeys.user(userId)]);
        } catch {
            toast.error('Failed to update user');
        }
    };

    // Handle user deletion with cache invalidation
    const handleDeleteUser = async (userId: number) => {
        if (!confirm('Are you sure you want to delete this user?')) return;

        try {
            await deleteUserMutation.execute(userId);
            toast.success('User deleted successfully!');

            // Clear selected user if it was the deleted one
            if (selectedUserId === userId) {
                setSelectedUserId(null);
            }
        } catch {
            toast.error('Failed to delete user');
        }
    };

    // Manual cache refresh handlers
    const handleRefreshUsers = () => {
        refresh([...queryKeys.users]);
        toast.info('Refreshing users list...');
    };

    const handleRefreshAll = () => {
        refreshMultiple([[...queryKeys.users], ['user_roles']]);
        toast.info('Refreshing all cached data...');
    };

    const handleClearCache = () => {
        clearCache();
        toast.info('Cache cleared successfully!');
    };

    if (error) {
        return (
            <Card className="max-w-4xl mx-auto">
                <CardContent className="p-6">
                    <div className="text-center">
                        <p className="text-red-600 mb-4">
                            Failed to load users
                        </p>
                        <Button onClick={handleRefreshUsers}>Retry</Button>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className="max-w-6xl mx-auto p-6 space-y-6">
            {/* Header with cache controls */}
            <Card>
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <CardTitle>Users with Advanced Caching</CardTitle>
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleRefreshUsers}
                            >
                                Refresh Users
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleRefreshAll}
                            >
                                Refresh All
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleClearCache}
                            >
                                Clear Cache
                            </Button>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="text-sm text-gray-600 space-y-1">
                        <p>• Users list cached for 2 minutes</p>
                        <p>
                            • Individual users cached for 5 minutes +
                            localStorage (1 hour)
                        </p>
                        <p>
                            • User roles cached for 30 minutes + localStorage
                            (24 hours)
                        </p>
                        <p>
                            • Cache automatically invalidated on updates/deletes
                        </p>
                    </div>
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Users List */}
                <div className="lg:col-span-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>
                                Users ({pagination?.total || 0})
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {isLoading ? (
                                <div className="space-y-3">
                                    {[...Array(5)].map((_, i) => (
                                        <div
                                            key={i}
                                            className="h-16 bg-gray-100 rounded animate-pulse"
                                        />
                                    ))}
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {users.map((user) => (
                                        <div
                                            key={user.id}
                                            className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                                                selectedUserId === user.id
                                                    ? 'border-blue-500 bg-blue-50'
                                                    : 'border-gray-200 hover:border-gray-300'
                                            }`}
                                            onClick={() =>
                                                setSelectedUserId(user.id)
                                            }
                                        >
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <h3 className="font-medium">
                                                        {user.name}
                                                    </h3>
                                                    <p className="text-sm text-gray-600">
                                                        {user.email}
                                                    </p>
                                                </div>
                                                <Badge variant="secondary">
                                                    {user.role}
                                                </Badge>
                                            </div>
                                            <div className="mt-2 flex gap-2">
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleUpdateUser(
                                                            user.id,
                                                            {
                                                                name: `${user.name} (Updated)`,
                                                            },
                                                        );
                                                    }}
                                                >
                                                    Quick Update
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="destructive"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleDeleteUser(
                                                            user.id,
                                                        );
                                                    }}
                                                >
                                                    Delete
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Pagination */}
                            {pagination && (
                                <div className="flex justify-between items-center mt-6">
                                    <Button
                                        variant="outline"
                                        disabled={!hasPreviousPage}
                                        onClick={() => setPage(page - 1)}
                                    >
                                        Previous
                                    </Button>
                                    <span className="text-sm text-gray-600">
                                        Page {pagination.current} of{' '}
                                        {pagination.last}
                                    </span>
                                    <Button
                                        variant="outline"
                                        disabled={!hasNextPage}
                                        onClick={() => setPage(page + 1)}
                                    >
                                        Next
                                    </Button>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* User Details Sidebar */}
                <div>
                    <Card>
                        <CardHeader>
                            <CardTitle>User Details</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {selectedUserId ? (
                                isLoadingUser ? (
                                    <div className="space-y-3">
                                        <div className="h-4 bg-gray-100 rounded animate-pulse" />
                                        <div className="h-4 bg-gray-100 rounded animate-pulse" />
                                        <div className="h-4 bg-gray-100 rounded animate-pulse" />
                                    </div>
                                ) : selectedUser ? (
                                    <div className="space-y-4">
                                        <div>
                                            <label className="text-sm font-medium">
                                                Name
                                            </label>
                                            <p>{selectedUser.name}</p>
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium">
                                                Email
                                            </label>
                                            <p>{selectedUser.email}</p>
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium">
                                                Role
                                            </label>
                                            <p>{selectedUser.role}</p>
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium">
                                                Created
                                            </label>
                                            <p>
                                                {new Date(
                                                    selectedUser.created_at,
                                                ).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium">
                                                Updated
                                            </label>
                                            <p>
                                                {new Date(
                                                    selectedUser.updated_at,
                                                ).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>
                                ) : (
                                    <p className="text-gray-500">
                                        User not found
                                    </p>
                                )
                            ) : (
                                <p className="text-gray-500">
                                    Select a user to view details
                                </p>
                            )}
                        </CardContent>
                    </Card>

                    {/* Available Roles */}
                    {userRoles && (
                        <Card className="mt-4">
                            <CardHeader>
                                <CardTitle>Available Roles</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="flex flex-wrap gap-2">
                                    {userRoles.map((role) => (
                                        <Badge key={role} variant="outline">
                                            {role}
                                        </Badge>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    );
}
