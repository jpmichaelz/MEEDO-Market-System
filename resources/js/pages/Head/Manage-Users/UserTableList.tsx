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
import { Edit, Eye, Trash2 } from 'lucide-react';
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
}

export default function UserTableList({
    users,
    loading,
    handleEditUser,
    handleDeleteUser,
}: UserTableListProps) {
    return (
        <>
            {/* Table section */}

            <div className="overflow-x-auto">
                <Table>
                    <TableHeader>
                        <TableRow className="bg-gray-50/80 border-b border-gray-200">
                            <TableHead className="w-16 font-semibold text-gray-700 text-sm">
                                ID
                            </TableHead>
                            <TableHead className="font-semibold text-gray-700 text-sm">
                                Name
                            </TableHead>
                            <TableHead className="font-semibold text-gray-700 text-sm">
                                Email
                            </TableHead>
                            <TableHead className="font-semibold text-gray-700 text-sm">
                                Role
                            </TableHead>
                            <TableHead className="font-semibold text-gray-700 text-sm">
                                Stall
                            </TableHead>
                            <TableHead className="text-center font-semibold text-gray-700 text-sm">
                                Account_Status
                            </TableHead>
                            <TableHead className="text-center font-semibold text-gray-700 text-sm">
                                Approval_Status
                            </TableHead>
                            <TableHead className="font-semibold text-gray-700 text-sm">
                                Created
                            </TableHead>
                            <TableHead className="text-center font-semibold text-gray-700 text-sm w-24">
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
                                    <TableCell className="font-medium text-gray-600 text-sm">
                                        #{user.user_id}
                                    </TableCell>
                                    <TableCell className="font-medium text-gray-900 text-sm">
                                        {user.first_name} {user.last_name}
                                    </TableCell>
                                    <TableCell className="text-gray-600 text-sm">
                                        {user.email}
                                    </TableCell>
                                    <TableCell>
                                        <Badge
                                            variant={getRoleBadgeVariant(
                                                user.role,
                                            )}
                                            className="text-xs font-medium px-2 py-0.5"
                                        >
                                            {getRoleDisplay(user.role)}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-sm">
                                        {/* Show vendor info if exists */}
                                        {user.vendor ? (
                                            <div className="space-y-0.5">
                                                <div className="font-medium text-gray-800 text-sm">
                                                    {user.vendor.stall_name ||
                                                        '—'}
                                                </div>
                                                <div className="text-gray-500 text-xs">
                                                    {user.vendor.stall_number ||
                                                        '—'}
                                                </div>
                                            </div>
                                        ) : (
                                            <span className="text-gray-400 text-sm">
                                                —
                                            </span>
                                        )}
                                    </TableCell>
                                    <TableCell className="text-sm text-center">
                                        {user.vendor ? (
                                            <span
                                                className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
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
                                    <TableCell className="text-sm text-center">
                                        {user.vendor ? (
                                            <span
                                                className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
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
                                    <TableCell className="text-gray-500 text-xs">
                                        {formatFilipinoTime(user.created_at)}
                                    </TableCell>
                                    <TableCell>
                                        {/* Action buttons */}
                                        <div className="flex items-center justify-end gap-1">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-7 w-7 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                                            >
                                                <Eye size={14} />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-7 w-7 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                                                onClick={() =>
                                                    handleEditUser(user)
                                                }
                                            >
                                                <Edit size={14} />
                                            </Button>
                                            <button
                                                type="button"
                                                className="h-7 w-7 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-md flex items-center justify-center transition-colors"
                                                onClick={(e) =>
                                                    handleDeleteUser(user, e)
                                                }
                                            >
                                                <Trash2 size={14} />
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
