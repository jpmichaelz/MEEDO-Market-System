import { Head, usePage } from '@inertiajs/react';
import { Download, UserPlus, Users } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { manageUsers } from '@/routes/head';
import type { BreadcrumbItem } from '@/types';
import { CreateUserModal } from './Create';
import { EditUserModal } from './Edit';
import ManageUsersMetrics from './ManageUsersMetrics';
import { ResetPasswordModal } from './ResetPasswordModal';
import type { Filters, PaginatedUsers, User } from './types';
import UserFilter from './UserFilter';
import UserTableList from './UserTableList';
import { ViewUserModal } from './View';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Manage Users', href: manageUsers().url },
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

    // Password reset modal state
    const [isResetPasswordModalOpen, setIsResetPasswordModalOpen] =
        useState(false);
    const [resettingUser, setResettingUser] = useState<User | null>(null);

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    const fetchFilteredUsers = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams(filters).toString();
            const response = await fetch(`${manageUsers().url}?${params}`, {
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                },
            });

            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const data: PaginatedUsers = await response.json();
            setUsers(data.data);
            setCurrentPage(1);
        } catch (err) {
            console.error('Failed to load users:', err);
            setUsers([]);
        } finally {
            setLoading(false);
        }
    }, [filters]);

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
            setEditingUser(user);
            setIsEditModalOpen(true);
        }
    };

    const handleViewModal = (user: User) => {
        setViewingUser(user);
        setIsViewModalOpen(true);
    };

    const handleResetPasswordModal = (user: User) => {
        setResettingUser(user);
        setIsResetPasswordModalOpen(true);
    };

    const handleDeleteUser = async (user: User) => {
        if (
            !confirm(
                `Are you sure you want to delete ${user.first_name} ${user.last_name}?`,
            )
        )
            return;

        try {
            const response = await fetch(`/head/users/${user.user_id}`, {
                method: 'DELETE',
                headers: {
                    'X-CSRF-TOKEN':
                        (
                            document.querySelector(
                                'meta[name="csrf-token"]',
                            ) as HTMLMetaElement
                        )?.content || '',
                    Accept: 'application/json',
                },
            });

            if (response.ok) {
                fetchFilteredUsers();
            }
        } catch (err) {
            console.error('Failed to delete user:', err);
        }
    };

    const handleExportCSV = () => {
        const headers = [
            'ID',
            'First Name',
            'Last Name',
            'Email',
            'Role',
            'Account Status',
            'Created At',
        ];
        const rows = users.map((u) => [
            u.user_id,
            `"${u.first_name}"`,
            `"${u.last_name}"`,
            `"${u.email}"`,
            u.role,
            u.vendor?.account_status || 'active',
            u.created_at,
        ]);
        const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join(
            '\n',
        );
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `meedo-users-directory-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Manage Users" />

            <div className="min-h-screen bg-slate-100/80 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 p-3 md:p-5 transition-colors duration-300 w-full min-w-0">
                <div className="mx-auto max-w-7xl space-y-4 w-full min-w-0">
                    {/* Summary Metric Cards */}
                    <ManageUsersMetrics
                        users={users}
                        activeRole={filters.role}
                        onSelectRole={(role) => updateFilter('role', role)}
                    />

                    {/* Main unified container */}
                    <div className="rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-lg dark:shadow-2xl overflow-hidden transition-colors duration-300 w-full min-w-0">
                        {/* Header Section */}
                        <div className="relative border-b border-blue-500/20 dark:border-blue-400/30 bg-blue-50/40 dark:bg-blue-900/10 px-4 py-3.5 backdrop-blur-xl transition-colors duration-300">
                            <div className="relative flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                {/* Title + Subtext */}
                                <div className="flex flex-col">
                                    <div className="flex flex-wrap items-center gap-3">
                                        <h1 className="text-xl font-bold tracking-tight text-blue-900 dark:text-blue-100 flex items-center gap-2">
                                            <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                                            User Management
                                        </h1>

                                        <span className="rounded-md border border-blue-600/30 bg-blue-600/15 px-2.5 py-0.5 text-xs font-semibold text-blue-800 dark:border-blue-400/40 dark:bg-blue-400/20 dark:text-blue-300 transition-colors duration-300">
                                            {users.length}{' '}
                                            {users.length === 1
                                                ? 'User'
                                                : 'Users'}{' '}
                                            Shown
                                        </span>
                                    </div>

                                    <p className="mt-0.5 text-xs sm:text-sm font-medium text-blue-700/80 dark:text-blue-300/80">
                                        View, filter, create, and manage
                                        accounts for Supervisors, Collectors,
                                        and Market Vendors.
                                    </p>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex items-center gap-2">
                                    <Button
                                        onClick={handleExportCSV}
                                        variant="outline"
                                        className="bg-white dark:bg-slate-800 border-slate-200 dark:border-gray-700 text-slate-700 dark:text-gray-200 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-semibold h-9 px-3 gap-1.5 shadow-2xs"
                                    >
                                        <Download className="w-3.5 h-3.5" />
                                        <span>Export CSV</span>
                                    </Button>

                                    <Button
                                        onClick={() =>
                                            setIsCreateModalOpen(true)
                                        }
                                        className="bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-xs hover:shadow-md transition-all gap-2 text-xs sm:text-sm h-9 px-3.5"
                                    >
                                        <UserPlus className="w-4 h-4" />
                                        <span>Add New User</span>
                                    </Button>
                                </div>
                            </div>
                        </div>

                        {/* Filters Component */}
                        <UserFilter
                            filters={filters}
                            users={users}
                            onFilterChange={updateFilter}
                        />

                        {/* Table Component */}
                        <UserTableList
                            users={users}
                            loading={loading}
                            filters={filters}
                            handleEditUser={handleEditUser}
                            handleDeleteUser={handleDeleteUser}
                            handleViewUser={handleViewModal}
                            handleResetPassword={handleResetPasswordModal}
                            currentPage={currentPage}
                            rowsPerPage={rowsPerPage}
                            onPageChange={setCurrentPage}
                            onRowsPerPageChange={setRowsPerPage}
                        />
                    </div>
                </div>
            </div>

            {/* Modals */}
            <CreateUserModal
                open={isCreateModalOpen}
                onOpenChange={setIsCreateModalOpen}
            />

            <EditUserModal
                open={isEditModalOpen}
                onOpenChange={(open) => {
                    setIsEditModalOpen(open);
                    if (!open) {
                        setEditingUser(null);
                        fetchFilteredUsers();
                    }
                }}
                user={editingUser}
            />
            <ViewUserModal
                open={isViewModalOpen}
                onOpenChange={(open) => {
                    setIsViewModalOpen(open);
                    if (!open) {
                        setViewingUser(null);
                    }
                }}
                user={viewingUser}
            />

            <ResetPasswordModal
                isOpen={isResetPasswordModalOpen}
                user={resettingUser}
                onClose={() => {
                    setIsResetPasswordModalOpen(false);
                    setResettingUser(null);
                }}
            />
        </AppSidebarLayout>
    );
}
