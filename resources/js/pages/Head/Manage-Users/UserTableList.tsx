import { Edit, Eye, KeyRound, Trash2 } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import type { User } from './types';
import {
    formatFilipinoTime,
    getRoleBadgeColors,
    getRoleDisplay,
} from './Utils';

interface UserTableListProps {
    users: User[];
    loading: boolean;
    handleEditUser: (user: User) => void;
    handleDeleteUser: (user: User, event?: React.MouseEvent) => void;
    handleViewUser: (user: User) => void;
    handleResetPassword?: (user: User) => void;
    filters: {
        search: string;
        role: string;
        supervisor_id: string;
    };
    currentPage?: number;
    rowsPerPage?: number;
    onPageChange?: (page: number) => void;
    onRowsPerPageChange?: (rows: number) => void;
}

export default function UserTableList({
    users,
    loading,
    handleEditUser,
    handleDeleteUser,
    handleViewUser,
    handleResetPassword = () => {},
    currentPage = 1,
    rowsPerPage = 10,
    onPageChange = () => {},
    onRowsPerPageChange = () => {},
}: UserTableListProps) {
    const totalUsers = users.length;
    const totalPages = Math.ceil(totalUsers / rowsPerPage) || 1;
    const startIndex = (currentPage - 1) * rowsPerPage;
    const paginatedUsers = users.slice(startIndex, startIndex + rowsPerPage);

    return (
        <div className="w-full">
            <div className="overflow-x-auto">
                <Table className="w-full">
                    <TableHeader>
                        <TableRow className="bg-slate-50/80 dark:bg-slate-900/60 border-b border-slate-200 dark:border-gray-800">
                            <TableHead className="w-14 text-xs font-semibold text-left text-slate-700 dark:text-gray-300 py-1.5 md:py-2 px-2.5">
                                ID
                            </TableHead>
                            <TableHead className="w-56 text-xs font-semibold text-left text-slate-700 dark:text-gray-300 py-1.5 md:py-2 px-2.5">
                                User Details
                            </TableHead>
                            <TableHead className="w-28 text-xs font-semibold text-left text-slate-700 dark:text-gray-300 py-1.5 md:py-2 px-2.5">
                                Role
                            </TableHead>
                            <TableHead className="w-24 text-xs font-semibold text-left text-slate-700 dark:text-gray-300 py-1.5 md:py-2 px-2.5">
                                Stall
                            </TableHead>
                            <TableHead className="w-20 text-xs font-semibold text-center text-slate-700 dark:text-gray-300 py-1.5 md:py-2 px-2.5">
                                Status
                            </TableHead>
                            <TableHead className="w-28 text-xs font-semibold text-center text-slate-700 dark:text-gray-300 py-1.5 md:py-2 px-2.5">
                                Approval Status
                            </TableHead>
                            <TableHead className="w-32 text-xs font-semibold text-left text-slate-700 dark:text-gray-300 py-1.5 md:py-2 px-2.5">
                                Created
                            </TableHead>
                            <TableHead className="w-28 text-xs font-semibold text-center text-slate-700 dark:text-gray-300 py-1.5 md:py-2 px-2.5">
                                Actions
                            </TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell
                                    colSpan={8}
                                    className="h-32 text-center text-slate-500 dark:text-gray-400"
                                >
                                    <div className="flex flex-col items-center justify-center space-y-2">
                                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                                        <span className="text-sm">
                                            Loading users...
                                        </span>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : paginatedUsers.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={8}
                                    className="h-32 text-center text-slate-500 dark:text-gray-400"
                                >
                                    <div className="flex flex-col items-center justify-center space-y-1 py-4">
                                        <div className="text-slate-400 dark:text-gray-500 text-2xl">
                                            📋
                                        </div>
                                        <span className="text-slate-700 dark:text-gray-300 font-medium text-sm">
                                            No users found
                                        </span>
                                        <span className="text-slate-400 dark:text-gray-500 text-xs">
                                            Try adjusting search or role filters
                                        </span>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            paginatedUsers.map((user) => (
                                <TableRow
                                    key={user.user_id}
                                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 border-b border-slate-100 dark:border-gray-800/60 transition-colors"
                                >
                                    <TableCell className="text-xs py-1.5 md:py-2 px-2.5 text-slate-600 dark:text-gray-400 font-mono">
                                        #{user.user_id}
                                    </TableCell>

                                    <TableCell className="text-xs py-1.5 md:py-2 px-2.5">
                                        <div className="space-y-0.5">
                                            <div className="font-semibold text-slate-900 dark:text-white">
                                                {user.first_name}{' '}
                                                {user.last_name}
                                            </div>
                                            <div className="text-slate-500 dark:text-gray-400 break-all text-[11px]">
                                                {user.email}
                                            </div>
                                        </div>
                                    </TableCell>

                                    <TableCell className="py-1.5 md:py-2 px-2.5">
                                        <Badge
                                            className={`text-[10px] font-medium px-2 py-0.5 border ${getRoleBadgeColors(user.role)}`}
                                            variant="outline"
                                        >
                                            {getRoleDisplay(user.role)}
                                        </Badge>
                                    </TableCell>

                                    <TableCell className="text-xs py-1.5 md:py-2 px-2.5">
                                        {user.vendor ? (
                                            <div>
                                                <div className="text-[11px] font-medium text-slate-800 dark:text-gray-200">
                                                    {user.vendor.stall_name ||
                                                        '—'}
                                                </div>
                                                <div className="text-[10px] text-slate-500 dark:text-gray-400">
                                                    {user.vendor.stall_number ||
                                                        '—'}
                                                </div>
                                            </div>
                                        ) : (
                                            <span className="text-slate-400 dark:text-gray-500">
                                                —
                                            </span>
                                        )}
                                    </TableCell>

                                    <TableCell className="text-xs py-1.5 md:py-2 px-2.5 text-center">
                                        {user.vendor ? (
                                            <span
                                                className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${
                                                    user.vendor
                                                        .account_status ===
                                                    'active'
                                                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                        : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300'
                                                }`}
                                            >
                                                {user.vendor.account_status ||
                                                    '—'}
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                                Active
                                            </span>
                                        )}
                                    </TableCell>

                                    <TableCell className="text-xs py-1.5 md:py-2 px-2.5 text-center">
                                        {user.vendor ? (
                                            <span
                                                className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${
                                                    user.vendor
                                                        .approval_status ===
                                                    'approved'
                                                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                        : user.vendor
                                                                .approval_status ===
                                                            'pending'
                                                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                                                          : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300'
                                                }`}
                                            >
                                                {user.vendor.approval_status ||
                                                    '—'}
                                            </span>
                                        ) : (
                                            <span className="text-slate-400 dark:text-gray-500">
                                                —
                                            </span>
                                        )}
                                    </TableCell>

                                    <TableCell className="text-xs py-1.5 md:py-2 px-2.5 text-slate-500 dark:text-gray-400">
                                        {formatFilipinoTime(user.created_at)}
                                    </TableCell>

                                    <TableCell className="py-1.5 md:py-2 px-2.5">
                                        <div className="flex items-center justify-center gap-1">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-7 w-7 text-slate-600 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-blue-950/50 hover:text-blue-600 dark:hover:text-blue-400"
                                                onClick={() =>
                                                    handleViewUser(user)
                                                }
                                                title="View Details"
                                            >
                                                <Eye size={13} />
                                            </Button>

                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-7 w-7 text-slate-600 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-blue-950/50 hover:text-blue-600 dark:hover:text-blue-400"
                                                onClick={() =>
                                                    handleEditUser(user)
                                                }
                                                title="Edit User"
                                            >
                                                <Edit size={13} />
                                            </Button>

                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-7 w-7 text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/50 hover:text-amber-700"
                                                onClick={() =>
                                                    handleResetPassword(user)
                                                }
                                                title="Reset Password"
                                            >
                                                <KeyRound size={13} />
                                            </Button>

                                            {user.role !== 'head' && (
                                                <button
                                                    type="button"
                                                    className="h-7 w-7 text-rose-600 dark:text-rose-400 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-md flex items-center justify-center transition-colors"
                                                    onClick={(e) =>
                                                        handleDeleteUser(user, e)
                                                    }
                                                    title="Delete User"
                                                >
                                                    <Trash2 size={13} />
                                                </button>
                                            )}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Pagination Controls */}
            {totalUsers > 0 && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-slate-200 dark:border-gray-800 bg-slate-50/50 dark:bg-slate-900/30">
                    <div className="text-xs text-slate-500 dark:text-gray-400">
                        Showing{' '}
                        <span className="font-semibold text-slate-700 dark:text-gray-200">
                            {startIndex + 1}
                        </span>{' '}
                        to{' '}
                        <span className="font-semibold text-slate-700 dark:text-gray-200">
                            {Math.min(startIndex + rowsPerPage, totalUsers)}
                        </span>{' '}
                        of{' '}
                        <span className="font-semibold text-slate-700 dark:text-gray-200">
                            {totalUsers}
                        </span>{' '}
                        users
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-gray-400">
                            <label htmlFor="rows-per-page-select">Rows:</label>
                            <select
                                id="rows-per-page-select"
                                aria-label="Rows per page"
                                value={rowsPerPage}
                                onChange={(e) => {
                                    onRowsPerPageChange(Number(e.target.value));
                                    onPageChange(1);
                                }}
                                className="h-7 rounded border border-slate-200 dark:border-gray-700 bg-white dark:bg-slate-800 px-2 py-0.5 text-xs text-slate-700 dark:text-gray-300 focus:outline-none"
                            >
                                <option value={10}>10</option>
                                <option value={25}>25</option>
                                <option value={50}>50</option>
                            </select>
                        </div>

                        <div className="flex items-center gap-1">
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={currentPage === 1}
                                onClick={() => onPageChange(currentPage - 1)}
                                className="h-7 text-xs px-2.5"
                            >
                                Previous
                            </Button>

                            <span className="text-xs font-semibold px-2 text-slate-700 dark:text-gray-300">
                                {currentPage} / {totalPages}
                            </span>

                            <Button
                                variant="outline"
                                size="sm"
                                disabled={currentPage >= totalPages}
                                onClick={() => onPageChange(currentPage + 1)}
                                className="h-7 text-xs px-2.5"
                            >
                                Next
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
