import { Head, router, usePage } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { SweetAlertResult } from 'sweetalert2';
import Swal from 'sweetalert2';

import { Button } from '@/components/ui/button';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { manageUsers } from '@/routes/head';
import { destroy, edit } from '@/routes/head/users';
import type { BreadcrumbItem } from '@/types';
import { CreateUserModal } from './Create';
import { EditUserModal } from './Edit';
import type { Filters, PaginatedUsers, User } from './types';
import UserFilter from './UserFilter';
import UserTableList from './UserTableList';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Manage Users', href: manageUsers().url },
];

export default function ManageUsers() {
    const page = usePage<{ initialUsers?: PaginatedUsers }>();
    const initialUsers = useMemo(
        () => page.props.initialUsers?.data || [],
        [page.props.initialUsers],
    );

    const [filters, setFilters] = useState<Filters>({
        search: '',
        role: '',
        supervisor_id: '',
    });
    const [loading, setLoading] = useState(false);
    const [users, setUsers] = useState<User[]>(initialUsers);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);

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

            const response = await fetch(`${manageUsers().url}?${params}`, {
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
            const response = await fetch(edit({ user: user.user_id }).url, {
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
        }).then((result: SweetAlertResult) => {
            if (result.isConfirmed) {
                router.delete(destroy({ user_id: user.user_id }).url, {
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

            <div className="w-full bg-slate-100/80 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 p-3 md:p-5 pb-24 sm:pb-28 md:pb-3 transition-colors duration-300 min-w-0">
                <div className="mx-auto max-w-7xl space-y-4 w-full min-w-0">
                    {/* Main unified container – everything list-related */}
                    <div className="rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-lg dark:shadow-2xl overflow-hidden transition-colors duration-300 w-full min-w-0">
                        {/* Header section inside card */}
                        <div className="relative border-b border-blue-500/20 dark:border-blue-400/30 bg-blue-50/40 dark:bg-blue-900/10 px-4 py-3.5 backdrop-blur-xl transition-colors duration-300">
                            <div className="flex flex-col gap-3">
                                <h1 className="text-xl font-bold tracking-tight text-blue-900 dark:text-blue-100 flex items-center gap-2">
                                    Users
                                </h1>
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                    <div className="text-xs sm:text-sm font-medium text-blue-700/80 dark:text-blue-300/80">
                                        Manage system users and their roles
                                    </div>
                                    <Button
                                        className="bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-xs hover:shadow-md transition-all gap-2 text-xs sm:text-sm h-9 px-3.5"
                                        onClick={() =>
                                            setIsCreateModalOpen(true)
                                        }
                                    >
                                        <Plus size={16} />
                                        Add User
                                    </Button>
                                </div>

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
                            filters={filters}
                            handleEditUser={handleEditUser}
                            handleDeleteUser={handleDeleteUser}
                            handleViewUser={() => {}}
                            currentPage={currentPage}
                            rowsPerPage={rowsPerPage}
                            onPageChange={setCurrentPage}
                            onRowsPerPageChange={setRowsPerPage}
                        />
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
