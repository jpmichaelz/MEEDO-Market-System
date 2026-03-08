import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Edit, Eye, MoreHorizontal, Trash2 } from 'lucide-react';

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
import type { vendor } from './type';
import { formatFilipinoTime, getRoleDisplay } from './Utils';

interface VendorTableListProps {
    vendors: vendor[];
    loading: boolean;
    handleEditVendor: (vendor: vendor) => void;
    handleDeleteVendor: (vendor: vendor, event?: React.MouseEvent) => void;
    handleViewVendor: (vendor: vendor) => void;
    handleToggleApproval: (vendor: vendor, checked: boolean) => void;
}

export default function VendorTableList({
    vendors,
    loading,
    handleEditVendor,
    handleDeleteVendor,
    handleViewVendor,
    handleToggleApproval,
}: VendorTableListProps) {
    // Helper to get initials for Avatar
    const getInitials = (first: string, last: string) => {
        const firstInitial = first?.[0] || '';
        const lastInitial = last?.[0] || '';
        return `${firstInitial}${lastInitial}`.toUpperCase();
    };

    return (
        <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
                <Table className="w-full">
                    <TableHeader className="bg-slate-50/50 dark:bg-slate-900/50">
                        <TableRow className="hover:bg-transparent">
                            <TableHead className="w-[80px] text-[11px] uppercase tracking-wider font-semibold">
                                ID
                            </TableHead>
                            <TableHead className="min-w-[200px] text-[11px] uppercase tracking-wider font-semibold">
                                Vendor
                            </TableHead>
                            <TableHead className="min-w-[180px] text-[11px] uppercase tracking-wider font-semibold">
                                Contact Info
                            </TableHead>
                            <TableHead className="w-[100px] text-[11px] uppercase text-center tracking-wider font-semibold">
                                Role
                            </TableHead>
                            <TableHead className="w-[120px] text-center text-[11px] uppercase tracking-wider font-semibold">
                                Account
                            </TableHead>
                            <TableHead className="w-[120px] text-center text-[11px] uppercase tracking-wider font-semibold">
                                Approval
                            </TableHead>
                            <TableHead className="w-[120px] text-center text-[11px] uppercase tracking-wider font-semibold">
                                Joined Date
                            </TableHead>
                            <TableHead className="text-center pr-6 w-[120px] text-[11px] uppercase tracking-wider font-semibold">
                                Actions
                            </TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell
                                    colSpan={8}
                                    className="h-48 text-center"
                                >
                                    <div className="flex flex-col items-center justify-center gap-3">
                                        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600/30 border-t-blue-600" />
                                        <p className="text-sm font-medium text-muted-foreground animate-pulse">
                                            Retrieving vendors...
                                        </p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : vendors.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={8}
                                    className="h-48 text-center"
                                >
                                    <div className="flex flex-col items-center justify-center py-10 opacity-60">
                                        <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-full mb-3">
                                            <MoreHorizontal className="h-8 w-8 text-slate-400" />
                                        </div>
                                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                            No records found
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Try adjusting your search or
                                            filters.
                                        </p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            vendors.map((vendor) => (
                                <TableRow
                                    key={vendor.user_id}
                                    className="group transition-colors hover:bg-slate-50/50 dark:hover:bg-slate-900/40"
                                >
                                    {/* ID Column */}
                                    <TableCell className="py-4 font-mono text-[11px] text-muted-foreground">
                                        #{vendor.user_id}
                                    </TableCell>

                                    {/* Vendor Name with Avatar */}
                                    <TableCell className="py-4">
                                        <div className="flex items-center gap-3">
                                            <Avatar className="h-8 w-8 border border-slate-200 dark:border-slate-800">
                                                <AvatarFallback className="bg-blue-50 text-blue-700 text-[10px] font-bold dark:bg-blue-900/30 dark:text-blue-300">
                                                    {getInitials(
                                                        vendor.vendor
                                                            ?.first_name ??
                                                            vendor.first_name ??
                                                            '',
                                                        vendor.vendor
                                                            ?.last_name ??
                                                            vendor.last_name ??
                                                            '',
                                                    )}
                                                </AvatarFallback>
                                            </Avatar>
                                            <span className="font-semibold text-sm text-slate-900 dark:text-slate-100 tracking-tight">
                                                {vendor.vendor?.first_name ??
                                                    vendor.first_name ??
                                                    ''}{' '}
                                                {vendor.vendor?.last_name ??
                                                    vendor.last_name ??
                                                    ''}
                                            </span>
                                        </div>
                                    </TableCell>

                                    {/* Email */}
                                    <TableCell className="py-4">
                                        <span className="text-sm text-muted-foreground hover:text-blue-600 transition-colors cursor-default truncate block max-w-[180px]">
                                            {vendor.vendor?.email ||
                                                vendor.email ||
                                                'N/A'}
                                        </span>
                                    </TableCell>

                                    {/* Role */}
                                    <TableCell className="py-4">
                                        <Badge
                                            variant="outline"
                                            className="font-bold text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border-indigo-100 dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-900 shadow-none"
                                        >
                                            <span className="flex items-center gap-1.5">
                                                {/* Optional: Add a tiny dot for more "Modern" flair */}
                                                <span className="h-1 w-1 rounded-full bg-indigo-500" />
                                                {getRoleDisplay(vendor.role)}
                                            </span>
                                        </Badge>
                                    </TableCell>

                                    {/* Account Status */}
                                    <TableCell className="py-4 text-center">
                                        {vendor.vendor?.account_status ===
                                        'active' ? (
                                            <div className="flex items-center justify-center gap-1.5">
                                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                                    Active
                                                </span>
                                            </div>
                                        ) : (
                                            <Badge
                                                variant="secondary"
                                                className="text-[10px]"
                                            >
                                                Inactive
                                            </Badge>
                                        )}
                                    </TableCell>

                                    {/* Approval Status */}
                                    <TableCell className="py-4 text-center">
                                        <Badge
                                            className={`text-[10px] font-bold ${
                                                vendor.vendor
                                                    ?.approval_status ===
                                                'approved'
                                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900'
                                                    : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900'
                                            }`}
                                            variant="outline"
                                        >
                                            {vendor.vendor?.approval_status ||
                                                'N/A'}
                                        </Badge>
                                    </TableCell>

                                    {/* Date Created */}
                                    <TableCell className="py-4">
                                        <div className="flex flex-col">
                                            <span className="text-xs text-slate-600 dark:text-slate-400">
                                                {formatFilipinoTime(
                                                    vendor.created_at,
                                                )}
                                            </span>
                                        </div>
                                    </TableCell>

                                    {/* Actions */}
                                    <TableCell className="py-4 text-right pr-6">
                                        <div className="flex items-center justify-end gap-1">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950"
                                                onClick={() =>
                                                    handleViewVendor(vendor)
                                                }
                                            >
                                                <Eye className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950"
                                                onClick={() =>
                                                    handleEditVendor(vendor)
                                                }
                                            >
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950"
                                                onClick={(e) =>
                                                    handleDeleteVendor(
                                                        vendor,
                                                        e,
                                                    )
                                                }
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
