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
                        <TableRow className="bg-gray-50 border-b">
                            <TableHead className="w-20 font-medium">
                                ID
                            </TableHead>
                            <TableHead className="font-medium">Name</TableHead>
                            <TableHead className="font-medium">Email</TableHead>
                            <TableHead className="font-medium">Role</TableHead>
                            <TableHead className="font-medium">Stall</TableHead>
                            <TableHead className="font-medium">
                                Created At
                            </TableHead>
                            <TableHead className="text-right font-medium w-28">
                                Actions
                            </TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {/* Show loading state */}
                        {loading ? (
                            <TableRow>
                                <TableCell
                                    colSpan={7}
                                    className="h-48 text-center text-gray-500"
                                >
                                    Loading users...
                                </TableCell>
                            </TableRow>
                        ) : users.length === 0 ? (
                            /* Show empty state */
                            <TableRow>
                                <TableCell
                                    colSpan={7}
                                    className="h-48 text-center text-gray-500"
                                >
                                    No users found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            /* Show user data */
                            users.map((user) => (
                                <TableRow
                                    key={user.user_id}
                                    className="hover:bg-gray-50/70 transition-colors"
                                >
                                    <TableCell className="font-medium text-gray-600">
                                        #{user.user_id}
                                    </TableCell>
                                    <TableCell className="font-medium">
                                        {user.first_name} {user.last_name}
                                    </TableCell>
                                    <TableCell className="text-gray-600">
                                        {user.email}
                                    </TableCell>
                                    <TableCell>
                                        <Badge
                                            variant={getRoleBadgeVariant(
                                                user.role,
                                            )}
                                            className="text-xs font-medium px-2.5 py-0.5"
                                        >
                                            {getRoleDisplay(user.role)}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-sm">
                                        {/* Show vendor info if exists */}
                                        {user.vendor ? (
                                            <div className="space-y-0.5">
                                                <div className="font-medium text-gray-800">
                                                    {user.vendor.stall_name ||
                                                        '—'}
                                                </div>
                                                <div className="text-gray-500 text-xs">
                                                    {user.vendor.stall_number ||
                                                        '—'}
                                                </div>
                                            </div>
                                        ) : (
                                            <span className="text-gray-400">
                                                —
                                            </span>
                                        )}
                                    </TableCell>
                                    <TableCell className="text-gray-500 text-sm">
                                        {formatFilipinoTime(user.created_at)}
                                    </TableCell>
                                    <TableCell>
                                        {/* Action buttons */}
                                        <div className="flex items-center justify-end gap-1">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 cursor-pointer"
                                            >
                                                <Eye size={16} />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 cursor-pointer"
                                                onClick={() =>
                                                    handleEditUser(user)
                                                }
                                            >
                                                <Edit size={16} />
                                            </Button>
                                            <button
                                                type="button"
                                                className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-md flex items-center justify-center transition-colors cursor-pointer"
                                                onClick={(e) =>
                                                    handleDeleteUser(user, e)
                                                }
                                            >
                                                <Trash2 size={16} />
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
