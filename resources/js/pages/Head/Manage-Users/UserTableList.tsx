import { Edit, Eye, Trash2 } from 'lucide-react';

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
    getRoleBadgeVariant,
    getRoleDisplay,
} from './Utils';

interface UserTableListProps {
    users: User[];
    loading: boolean;
    handleEditUser: (user: User) => void;
    handleDeleteUser: (user: User, event?: React.MouseEvent) => void;
    handleViewUser: (user: User) => void;
}

export default function UserTableList({
    users,
    loading,
    handleEditUser,
    handleDeleteUser,
    handleViewUser,
}: UserTableListProps) {
    return (
        <>
            {/* Table section */}

            <div className="overflow-x-auto">
                <Table className="table-fixed w-full">
                    <TableHeader>
                        <TableRow className="bg-gray-50/80 border-b border-gray-200">
                            <TableHead className="w-10 font-semibold text-gray-700 text-xs py-2">
                                ID
                            </TableHead>
                            <TableHead className="w-28 font-semibold text-gray-700 text-xs py-2">
                                Name
                            </TableHead>
                            <TableHead className="w-36 font-semibold text-gray-700 text-xs py-2">
                                Email
                            </TableHead>
                            <TableHead className="w-16 font-semibold text-gray-700 text-xs py-2">
                                Role
                            </TableHead>
                            <TableHead className="w-24 font-semibold text-gray-700 text-xs py-2">
                                Stall
                            </TableHead>
                            <TableHead className="w-20 text-center font-semibold text-gray-700 text-xs py-2">
                                Status
                            </TableHead>
                            <TableHead className="w-20 text-center font-semibold text-gray-700 text-xs py-2">
                                Approval
                            </TableHead>
                            <TableHead className="w-24 font-semibold text-gray-700 text-xs py-2">
                                Created
                            </TableHead>
                            <TableHead className="text-center font-semibold text-gray-700 text-xs py-2 w-16">
                                Actions
                            </TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {/* Show loading state */}
                        {loading ? (
                            <TableRow>
                                <TableCell
                                    colSpan={8}
                                    className="h-32 text-center text-gray-500"
                                >
                                    <div className="flex flex-col items-center justify-center space-y-2">
                                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                                        <span className="text-sm">
                                            Loading...
                                        </span>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : users.length === 0 ? (
                            /* Show empty state */
                            <TableRow>
                                <TableCell
                                    colSpan={8}
                                    className="h-32 text-center text-gray-500"
                                >
                                    <div className="flex flex-col items-center justify-center space-y-1">
                                        <div className="text-gray-400 text-2xl">
                                            📋
                                        </div>
                                        <span className="text-gray-600 font-medium text-sm">
                                            No users found
                                        </span>
                                        <span className="text-gray-400 text-xs">
                                            Try adjusting filters
                                        </span>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            /* Show user data */
                            users.map((user) => (
                                <TableRow
                                    key={user.user_id}
                                    className="hover:bg-gray-50/50 border-b border-gray-100 transition-colors"
                                >
                                    <TableCell className="font-medium text-gray-600 text-xs py-2">
                                        #{user.user_id}
                                    </TableCell>
                                    <TableCell
                                        className="font-medium text-gray-900 text-xs py-2 truncate"
                                        title={`${user.first_name} ${user.last_name}`}
                                    >
                                        <div className="truncate">
                                            {user.first_name} {user.last_name}
                                        </div>
                                    </TableCell>
                                    <TableCell
                                        className="text-gray-600 text-xs py-2 truncate"
                                        title={user.email}
                                    >
                                        <div className="truncate">
                                            {user.email}
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-2">
                                        <Badge
                                            variant={getRoleBadgeVariant(
                                                user.role,
                                            )}
                                            className="text-[10px] font-medium px-1.5 py-0"
                                        >
                                            {getRoleDisplay(user.role)}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-xs py-2">
                                        {/* Show vendor info if exists */}
                                        {user.vendor ? (
                                            <div className="space-y-0">
                                                <div className="font-medium text-gray-800 text-[10px] truncate">
                                                    {user.vendor.stall_name ||
                                                        '—'}
                                                </div>
                                                <div className="text-gray-500 text-[9px]">
                                                    {user.vendor.stall_number ||
                                                        '—'}
                                                </div>
                                            </div>
                                        ) : (
                                            <span className="text-gray-400 text-xs">
                                                —
                                            </span>
                                        )}
                                    </TableCell>
                                    <TableCell className="text-xs py-2 text-center">
                                        {user.vendor ? (
                                            <span
                                                className={`inline-flex items-center rounded-full px-1.5 py-0 text-[10px] font-medium ${
                                                    user.vendor
                                                        .account_status ===
                                                    'active'
                                                        ? 'bg-green-100 text-green-800'
                                                        : 'bg-gray-100 text-gray-800'
                                                }`}
                                            >
                                                {user.vendor.account_status ||
                                                    '—'}
                                            </span>
                                        ) : (
                                            <span className="text-gray-400">
                                                —
                                            </span>
                                        )}
                                    </TableCell>
                                    <TableCell className="text-xs py-2 text-center">
                                        {user.vendor ? (
                                            <span
                                                className={`inline-flex items-center rounded-full px-1.5 py-0 text-[10px] font-medium ${
                                                    user.vendor
                                                        .approval_status ===
                                                    'approved'
                                                        ? 'bg-green-100 text-green-800'
                                                        : user.vendor
                                                                .approval_status ===
                                                            'pending'
                                                          ? 'bg-red-100 text-red-800'
                                                          : 'bg-gray-100 text-gray-800'
                                                }`}
                                            >
                                                {user.vendor.approval_status ||
                                                    '—'}
                                            </span>
                                        ) : (
                                            <span className="text-gray-400">
                                                —
                                            </span>
                                        )}
                                    </TableCell>
                                    <TableCell className="text-gray-500 text-[10px] py-2 whitespace-nowrap">
                                        {formatFilipinoTime(user.created_at)}
                                    </TableCell>
                                    <TableCell className="py-2">
                                        {/* Action buttons */}
                                        <div className="flex items-center justify-center gap-0.5">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-6 w-6 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                                                onClick={() =>
                                                    handleViewUser(user)
                                                }
                                            >
                                                <Eye size={12} />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-6 w-6 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                                                onClick={() =>
                                                    handleEditUser(user)
                                                }
                                            >
                                                <Edit size={12} />
                                            </Button>
                                            <button
                                                type="button"
                                                className="h-6 w-6 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-md flex items-center justify-center transition-colors"
                                                onClick={(e) =>
                                                    handleDeleteUser(user, e)
                                                }
                                            >
                                                <Trash2 size={12} />
                                            </button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </>
    );
}
