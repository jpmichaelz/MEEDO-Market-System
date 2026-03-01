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
import { ViewUserModal } from './View';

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
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [viewingUser, setViewingUser] = useState<User | null>(null);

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

    const handleViewModal = (user: User) => {
        setViewingUser(user);
        setIsViewModalOpen(true);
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

            <div className="p-2">
                <div className="mx-auto max-w-7xl space-y-2">
                    {/* Main unified container – everything list-related */}
                    <div className="rounded-xl border bg-white shadow-sm overflow-hidden">
                        {/* Header section - Tinted Glassmorphism */}
                        <div className="relative border-b border-blue-500/10 bg-blue-50/40 px-5 py-3.5 backdrop-blur-xl dark:bg-blue-950/20">
                            {/* The 'Sheen' - makes it look like polished glass */}
                            <div className="absolute inset-0 bg-gradient-to-b from-white/20 to-transparent pointer-events-none" />

                            <div className="relative flex items-center justify-between gap-4">
                                {/* Title + Subtext */}
                                <div className="flex flex-col">
                                    <div className="flex items-center gap-2">
                                        <h1 className="text-[15px] font-bold tracking-tight text-blue-950 dark:text-blue-100">
                                            User Management
                                        </h1>
                                        <span className="rounded-md bg-blue-600/10 border border-blue-600/20 px-1.5 py-0.5 text-[10px] font-bold text-blue-700 dark:text-blue-300">
                                            {users.length}
                                        </span>
                                    </div>
                                    <p className="text-[11px] text-blue-900/60 dark:text-blue-300/50 font-medium">
                                        Manage accounts and access levels.
                                    </p>
                                </div>

                                {/* Action Button - High Contrast Glass */}
                                <Button
                                    size="sm"
                                    className="h-8 gap-1.5 bg-blue-600 px-3 text-[11px] font-bold text-white shadow-[0_4px_12px_-2px_rgba(37,99,235,0.4)] hover:bg-blue-700 transition-all active:scale-95"
                                    onClick={() => setIsCreateModalOpen(true)}
                                >
                                    <UserPlus size={14} strokeWidth={2.5} />
                                    Add User
                                </Button>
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
                            handleViewUser={handleViewModal}
                        />
                    </div>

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
                    <ViewUserModal
                        open={isViewModalOpen}
                        onOpenChange={setIsViewModalOpen}
                        user={viewingUser}
                    />
                </div>
            </div>
        </AppSidebarLayout>
    );
}
