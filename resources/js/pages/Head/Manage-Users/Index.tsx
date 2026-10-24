import { Head, usePage } from '@inertiajs/react';
import { Download, UserPlus, Users } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { manageUsers } from '@/routes/head';
import type { BreadcrumbItem } from '@/types';
import { CreateUserModal } from './Create';
import { DeleteUserConfirmModal } from './DeleteUserConfirmModal';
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

function ManageUsers() {
    const page = usePage<{ initialUsers?: PaginatedUsers }>();
    const initialUsers = useMemo(
        () => page.props.initialUsers?.data || [],
        [page.props.initialUsers],
    );

    // Get URL parameters
    const urlParams = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '');
    const initialRole = urlParams.get('role') || '';

    const [allUsers, setAllUsers] = useState<User[]>(initialUsers);
    const [filters, setFilters] = useState<Filters>({
        search: '',
        role: initialRole,
        supervisor_id: '',
    });

    // Synchronize role filter from sidebar navigation and immediately clean URL
    useEffect(() => {
        if (typeof window === 'undefined') return;
        const search = window.location.search;
        const params = new URLSearchParams(search);
        const roleFromUrl = params.get('role') || '';

        setFilters((prev) => (prev.role === roleFromUrl ? prev : { ...prev, role: roleFromUrl }));

        if (search) {
            window.history.replaceState({}, '', window.location.pathname);
        }
    }, [page.url]);
    const [loading, setLoading] = useState(false);
    const [users, setUsers] = useState<User[]>(initialUsers);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [viewingUser, setViewingUser] = useState<User | null>(null);

    // Delete modal state
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [deletingUser, setDeletingUser] = useState<User | null>(null);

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
            if (!filters.search && !filters.role && !filters.supervisor_id) {
                setAllUsers(data.data);
            }
            setCurrentPage(1);
        } catch (err) {
            console.error('Failed to load users:', err);
            setUsers([]);
        } finally {
            setLoading(false);
        }
    }, [filters]);

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchFilteredUsers();
        }, 250);
        return () => clearTimeout(timer);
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

    const handleDeleteUserModal = (user: User) => {
        setDeletingUser(user);
        setIsDeleteModalOpen(true);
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
        <>
            <Head title="Manage Users" />

            <div className="p-1.5 sm:p-2 md:p-2.5 bg-slate-100 dark:bg-gray-900 transition-colors duration-300">
                <div className="mx-auto max-w-[1600px] space-y-3">
                    {/* Summary Metric Cards */}
                    <ManageUsersMetrics
                        users={allUsers}
                        activeRole={filters.role}
                        onSelectRole={(role) => updateFilter('role', role)}
                    />

                    {/* Main unified container */}
                    <div className="rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-xs dark:shadow-2xl overflow-hidden transition-colors duration-300 w-full min-w-0">
                        {/* Header Section */}
                        <div className="relative border-b border-blue-500/20 dark:border-blue-400/30 bg-blue-50/40 dark:bg-blue-900/10 px-3.5 py-2.5 sm:px-4 sm:py-3 backdrop-blur-xl transition-colors duration-300">
                            <div className="relative flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                                {/* Title + Subtext */}
                                <div className="flex flex-col">
                                    <div className="flex flex-wrap items-center gap-2.5">
                                        <h1 className="text-base sm:text-lg font-bold tracking-tight text-blue-900 dark:text-blue-100 flex items-center gap-2">
                                            <Users className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                            User Management
                                        </h1>

                                        <span className="rounded-md border border-blue-600/30 bg-blue-600/15 px-2 py-0.5 text-[11px] font-semibold text-blue-800 dark:border-blue-400/40 dark:bg-blue-400/20 dark:text-blue-300 transition-colors duration-300">
                                            {users.length}{' '}
                                            {users.length === 1
                                                ? 'User'
                                                : 'Users'}{' '}
                                            Shown
                                        </span>
                                    </div>

                                    <p className="mt-0.5 text-xs font-medium text-blue-700/80 dark:text-blue-300/80">
                                        View, filter, create, and manage accounts for Supervisors, Collectors, and Market Vendors.
                                    </p>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex items-center gap-2">
                                    <Button
                                        onClick={handleExportCSV}
                                        variant="outline"
                                        className="bg-white dark:bg-slate-800 border-slate-200 dark:border-gray-700 text-slate-700 dark:text-gray-200 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-semibold h-8 px-2.5 gap-1.5 shadow-2xs"
                                    >
                                        <Download className="w-3.5 h-3.5" />
                                        <span>Export CSV</span>
                                    </Button>

                                    <Button
                                        onClick={() =>
                                            setIsCreateModalOpen(true)
                                        }
                                        className="bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-2xs hover:shadow-xs transition-all gap-1.5 text-xs h-8 px-3"
                                    >
                                        <UserPlus className="w-3.5 h-3.5" />
                                        <span>Add New User</span>
                                    </Button>
                                </div>
                            </div>
                        </div>

                        {/* Filters Component */}
                        <UserFilter
                            filters={filters}
                            users={allUsers}
                            onFilterChange={updateFilter}
                        />

                        {/* Table Component */}
                        <UserTableList
                            users={users}
                            loading={loading}
                            filters={filters}
                            handleEditUser={handleEditUser}
                            handleDeleteUser={handleDeleteUserModal}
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
                onOpenResetPassword={(userToReset) => {
                    setIsViewModalOpen(false);
                    setResettingUser(userToReset);
                    setIsResetPasswordModalOpen(true);
                }}
            />

            <ResetPasswordModal
                isOpen={isResetPasswordModalOpen}
                user={resettingUser}
                onClose={() => {
                    setIsResetPasswordModalOpen(false);
                    setResettingUser(null);
                }}
            />

            <DeleteUserConfirmModal
                isOpen={isDeleteModalOpen}
                user={deletingUser}
                onClose={() => {
                    setIsDeleteModalOpen(false);
                    setDeletingUser(null);
                }}
                onSuccess={(deletedId) => {
                    setUsers((prevUsers) => prevUsers.filter((u) => u.user_id !== deletedId));
                    setAllUsers((prevUsers) => prevUsers.filter((u) => u.user_id !== deletedId));
                }}
            />
        </>
    );
}

ManageUsers.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default ManageUsers;

