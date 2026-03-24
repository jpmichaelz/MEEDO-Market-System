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
    getRoleBadgeColors,
    getRoleDisplay,
} from './Utils';

interface UserTableListProps {
    users: User[];
    loading: boolean;
    handleEditUser: (user: User) => void;
    handleDeleteUser: (user: User, event?: React.MouseEvent) => void;
    handleViewUser: (user: User) => void;
    filters: {
        search: string;
        role: string;
        supervisor_id: string;
    };
}

export default function UserTableList({
    users,
    loading,
    handleEditUser,
    handleDeleteUser,
    handleViewUser,
}: UserTableListProps) {
    return (
        <div className="w-full">
            <Table className="w-full">
                <TableHeader>
                    <TableRow className="bg-gray-50/80 border-b border-gray-200">
                        {/* User ID - Unique identifier column */}
                        <TableHead className="w-14 text-xs font-semibold text-left">
                            ID
                        </TableHead>
                        {/* User Details - Name and email column */}
                        <TableHead className="w-56 text-xs font-semibold text-left">
                            User Details
                        </TableHead>
                        {/* Role - System role column */}
                        <TableHead className="w-28 text-xs font-semibold text-left">
                            Role
                        </TableHead>
                        {/* Stall - Vendor stall information column */}
                        <TableHead className="w-24 text-xs font-semibold text-left">
                            Stall
                        </TableHead>
                        {/* Status - Account status column */}
                        <TableHead className="w-20 text-xs font-semibold text-center">
                            Status
                        </TableHead>
                        {/* Approval Status - Vendor approval status column */}
                        <TableHead className="w-28 text-xs font-semibold text-center">
                            Approval Status
                        </TableHead>
                        {/* Created - Account creation date column */}
                        <TableHead className="w-32 text-xs font-semibold text-left">
                            Created
                        </TableHead>
                        {/* Actions - User management operations column */}
                        <TableHead className="w-24 text-xs font-semibold text-center">
                            Actions
                        </TableHead>
                    </TableRow>
                </TableHeader>

                <TableBody>
                    {loading ? (
                        <TableRow>
                            <TableCell
                                colSpan={8}
                                className="h-32 text-center text-gray-500"
                            >
                                <div className="flex flex-col items-center justify-center space-y-2">
                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                                    <span className="text-sm">Loading...</span>
                                </div>
                            </TableCell>
                        </TableRow>
                    ) : users.length === 0 ? (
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
                        users.map((user) => (
                            <TableRow
                                key={user.user_id}
                                className="hover:bg-gray-50/50 border-b border-gray-100 transition-colors"
                            >
                                <TableCell className="text-xs py-2 text-gray-600">
                                    {/* User ID - Unique identifier for the user */}
                                    #{user.user_id}
                                </TableCell>

                                <TableCell className="text-xs py-2">
                                    {/* User Details - Name and email address */}
                                    <div className="space-y-1">
                                        <div className="font-medium text-gray-900">
                                            {user.first_name} {user.last_name}
                                        </div>
                                        <div className="text-gray-600 break-all">
                                            {user.email}
                                        </div>
                                    </div>
                                </TableCell>

                                <TableCell className="py-2">
                                    {/* Role - User's system role (Admin, Vendor, etc.) */}
                                    <Badge
                                        className={`text-[10px] font-medium px-2 py-0.5 border ${getRoleBadgeColors(user.role)}`}
                                        variant="outline"
                                    >
                                        {getRoleDisplay(user.role)}
                                    </Badge>
                                </TableCell>

                                <TableCell className="text-xs py-2">
                                    {/* Stall - Vendor's stall information (name and number) */}
                                    {user.vendor ? (
                                        <div>
                                            <div className="text-[10px] font-medium ">
                                                {user.vendor.stall_name || '—'}
                                            </div>
                                            <div className="text-[9px] text-gray-500">
                                                {user.vendor.stall_number ||
                                                    '—'}
                                            </div>
                                        </div>
                                    ) : (
                                        <span className="text-gray-400">—</span>
                                    )}
                                </TableCell>

                                <TableCell className="text-xs py-2 text-center">
                                    {/* Status - Vendor's account status (active/inactive) */}
                                    {user.vendor ? (
                                        <span
                                            className={`inline-flex items-center rounded-full px-1.5 py-0 text-[10px] font-medium ${
                                                user.vendor.account_status ===
                                                'active'
                                                    ? 'bg-green-100 text-green-800'
                                                    : 'bg-gray-100 text-gray-800'
                                            }`}
                                        >
                                            {user.vendor.account_status || '—'}
                                        </span>
                                    ) : (
                                        <span className="text-gray-400">—</span>
                                    )}
                                </TableCell>

                                <TableCell className="text-xs py-2 text-center">
                                    {/* Approval Status - Vendor's approval status (approved/pending/rejected) */}
                                    {user.vendor ? (
                                        <span
                                            className={`inline-flex items-center rounded-full px-1.5 py-0 text-[10px] font-medium ${
                                                user.vendor.approval_status ===
                                                'approved'
                                                    ? 'bg-green-100 text-green-800'
                                                    : user.vendor
                                                            .approval_status ===
                                                        'pending'
                                                      ? 'bg-yellow-100 text-yellow-800'
                                                      : 'bg-gray-100 text-gray-800'
                                            }`}
                                        >
                                            {user.vendor.approval_status || '—'}
                                        </span>
                                    ) : (
                                        <span className="text-gray-400">—</span>
                                    )}
                                </TableCell>

                                <TableCell className="text-xs py-2 text-gray-500">
                                    {/* Created - When the user account was created */}
                                    {formatFilipinoTime(user.created_at)}
                                </TableCell>

                                <TableCell className="py-2">
                                    {/* Actions - View, Edit, and Delete user operations */}
                                    <div className="flex items-center justify-center gap-1">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-6 w-6 hover:bg-blue-50 hover:text-blue-600"
                                            onClick={() => handleViewUser(user)}
                                        >
                                            <Eye size={12} />
                                        </Button>

                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-6 w-6 hover:bg-blue-50 hover:text-blue-600"
                                            onClick={() => handleEditUser(user)}
                                        >
                                            <Edit size={12} />
                                        </Button>

                                        <button
                                            type="button"
                                            className="h-6 w-6 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-md flex items-center justify-center"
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
    );
}
