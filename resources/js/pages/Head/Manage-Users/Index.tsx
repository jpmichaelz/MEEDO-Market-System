import { Head, router, usePage } from '@inertiajs/react';
import { UserPlus } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Swal from 'sweetalert2';

import { Button } from '@/components/ui/button';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';
import { CreateUserModal } from './Create';
import { EditUserModal } from './Edit';
import type { Filters, PaginatedUsers, User } from './types';
import UserFilter from './UserFilter';
import UserTableList from './UserTableList';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Manage Users', href: '/head/manage-users' },
];

export default function ManageUsers() {
    const page = usePage<{ initialUsers?: PaginatedUsers }>();
    const initialUsers = useMemo(
        () => page.props.initialUsers?.data || [],
        [page.props.initialUsers],
    );

    // Get URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const initialRole = urlParams.get('role') || '';

    const [filters, setFilters] = useState<Filters>({
        search: '',
        role: initialRole,
        supervisor_id: '',
    });
    const [loading, setLoading] = useState(false);
    const [users, setUsers] = useState<User[]>(initialUsers);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);

    const fetchFilteredUsers = useCallback(async () => {
        const hasFilters = Object.values(filters).some(Boolean);
        if (!hasFilters) {
            setUsers(initialUsers);
            return;
        }

        setLoading(true);
        try {
            const params = new URLSearchParams(
                Object.entries(filters).filter(([, v]) => !!v) as [
                    string,
                    string,
                ][],
            ).toString();

            const response = await fetch(`/head/manage-users?${params}`, {
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                },
            });

            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const data: PaginatedUsers = await response.json();
            setUsers(data.data);
        } catch (err) {
            console.error('Failed to load users:', err);
            setUsers([]);
        } finally {
            setLoading(false);
        }
    }, [filters, initialUsers]);

    useEffect(() => {
        fetchFilteredUsers();
    }, [filters, fetchFilteredUsers]);

    const updateFilter = (key: keyof Filters, value: string) => {
        setFilters((prev) => ({ ...prev, [key]: value }));
    };

    const handleEditUser = async (user: User) => {
        try {
            const response = await fetch(`/head/users/${user.user_id}/edit`, {
                headers: {
                    Accept: 'application/json',
                },
            });

            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const userData: User = await response.json();
            setEditingUser(userData);
            setIsEditModalOpen(true);
        } catch (err) {
            console.error('Failed to fetch user data:', err);
            // Fallback to using the user data from the table if fetch fails
            setEditingUser(user);
            setIsEditModalOpen(true);
        }
    };

    const handleCloseEditModal = () => {
        setEditingUser(null);
        setIsEditModalOpen(false);
    };

    const handleDeleteUser = async (user: User, event?: React.MouseEvent) => {
        // Prevent any default behavior
        if (event) {
            event.preventDefault();
            event.stopPropagation();
        }

        Swal.fire({
            title: 'Are you sure?',
            text: `You are about to delete ${user.first_name} ${user.last_name}.`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#dc2626', // red-600
            cancelButtonColor: '#6b7280', // gray-500
            confirmButtonText: 'Yes, delete it!',
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(`/head/users/${user.user_id}`, {
                    preserveScroll: true,

                    onStart: () => {
                        Swal.fire({
                            title: 'Deleting...',
                            text: 'Please wait',
                            allowOutsideClick: false,
                            didOpen: () => {
                                Swal.showLoading();
                            },
                        });
                    },

                    onSuccess: () => {
                        Swal.fire({
                            icon: 'success',
                            title: 'Deleted!',
                            text: 'User has been deleted successfully.',
                            confirmButtonColor: '#16a34a',
                        });
                    },

                    onError: (errors) => {
                        Swal.fire({
                            icon: 'error',
                            title: 'Delete Failed',
                            text: 'Something went wrong.',
                            confirmButtonColor: '#dc2626',
                        });

                        console.error(errors);
                    },
                });
            }
        });
    };

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Manage Users" />

            <div className="p-4 lg:p-6">
                <div className="mx-auto max-w-7xl space-y-4">
                    {/* Main unified container – everything list-related */}
                    <div className="rounded-xl border bg-white shadow-sm overflow-hidden">
                        {/* Header section inside card */}
                        <div className="border-b bg-gradient-to-r from-blue-600 to-blue-500 px-6 py-5 rounded-t-lg">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                {/* Title + Subtext */}
                                <div className="flex flex-col">
                                    <h1 className="text-2xl font-semibold tracking-tight text-white">
                                        User Management
                                    </h1>
                                    <p className="mt-1 text-sm text-blue-100">
                                        Create your supervisor account to manage
                                        operations efficiently
                                    </p>
                                </div>

                                {/* Action Button */}
                                <Button
                                    className="gap-2 shadow-sm bg-white text-blue-700 hover:bg-blue-50 border-blue-200 transition-colors"
                                    onClick={() => setIsCreateModalOpen(true)}
                                >
                                    <UserPlus size={16} />
                                    Add User
                                </Button>

                                {/* Modals */}
                                <CreateUserModal
                                    open={isCreateModalOpen}
                                    onOpenChange={setIsCreateModalOpen}
                                />
                                <EditUserModal
                                    open={isEditModalOpen}
                                    onOpenChange={handleCloseEditModal}
                                    user={editingUser}
                                />
                            </div>
                        </div>

                        <UserFilter
                            filters={filters}
                            users={users}
                            onFilterChange={updateFilter}
                        />

                        <UserTableList
                            users={users}
                            loading={loading}
                            handleEditUser={handleEditUser}
                            handleDeleteUser={handleDeleteUser}
                        />
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
