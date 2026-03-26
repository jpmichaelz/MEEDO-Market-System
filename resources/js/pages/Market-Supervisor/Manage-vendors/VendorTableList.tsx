import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Eye, Trash2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import type { vendor } from './type';

interface VendorTableListProps {
    vendors: vendor[];
    loading: boolean;
    handleDeleteVendor: (vendor: vendor, event?: React.MouseEvent) => void;
    handleViewVendor: (vendor: vendor) => void;
    handleToggleApproval: (vendor: vendor, checked: boolean) => void;
}

export default function VendorTableList({
    vendors,
    loading,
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
            {/* Desktop Table View */}
            <div className="hidden lg:block overflow-x-auto">
                <Table className="w-full min-w-[850px]">
                    <TableHeader className="bg-slate-50/50 dark:bg-slate-900/50">
                        <TableRow className="hover:bg-transparent">
                            <TableHead className="w-[50px] px-2 py-1 text-[10px] sm:text-[11px] uppercase tracking-wider font-semibold">
                                ID
                            </TableHead>

                            <TableHead className="min-w-[140px] px-2 py-1 text-[10px] sm:text-[11px] uppercase tracking-wider font-semibold">
                                Vendor
                            </TableHead>

                            <TableHead className="min-w-[130px] px-2 py-1 text-[10px] sm:text-[11px] uppercase tracking-wider font-semibold">
                                Email
                            </TableHead>

                            <TableHead className="min-w-[120px] px-2 py-1 text-[10px] sm:text-[11px] uppercase tracking-wider font-semibold">
                                Contact
                            </TableHead>

                            <TableHead className="min-w-[120px] px-2 py-1 text-[10px] sm:text-[11px] uppercase tracking-wider font-semibold">
                                Stall
                            </TableHead>

                            <TableHead className="w-[90px] px-2 py-1 text-center text-[10px] sm:text-[11px] uppercase tracking-wider font-semibold">
                                Account
                            </TableHead>

                            <TableHead className="w-[90px] px-2 py-1 text-center text-[10px] sm:text-[11px] uppercase tracking-wider font-semibold">
                                Approval
                            </TableHead>

                            <TableHead className="w-[90px] px-2 py-1 text-center pr-3 text-[10px] sm:text-[11px] uppercase tracking-wider font-semibold">
                                Actions
                            </TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {vendors.map((vendor) => (
                            <TableRow
                                key={vendor.user_id}
                                className="group hover:bg-slate-50/40 dark:hover:bg-slate-900/40"
                            >
                                {/* ID */}
                                <TableCell className="px-2 py-2 font-mono text-[12px] text-muted-foreground">
                                    #{vendor.user_id}
                                </TableCell>

                                {/* Vendor */}
                                <TableCell className="px-2 py-2">
                                    <div className="flex items-center gap-2">
                                        <Avatar className="h-6 w-6 border border-slate-200 dark:border-slate-800">
                                            <AvatarFallback className="bg-blue-50 text-blue-700 text-[9px] font-bold dark:bg-blue-900/30 dark:text-blue-300">
                                                {getInitials(
                                                    vendor.vendor?.first_name ??
                                                        vendor.first_name ??
                                                        '',
                                                    vendor.vendor?.last_name ??
                                                        vendor.last_name ??
                                                        '',
                                                )}
                                            </AvatarFallback>
                                        </Avatar>

                                        <span className="font-semibold text-sm text-slate-900 dark:text-slate-100">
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
                                <TableCell className="px-2 py-2">
                                    <span className="text-sm text-muted-foreground truncate block max-w-[150px]">
                                        {vendor.vendor?.email ||
                                            vendor.email ||
                                            'N/A'}
                                    </span>
                                </TableCell>

                                {/* Contact */}
                                <TableCell className="px-2 py-2">
                                    <span className="text-sm text-muted-foreground truncate block max-w-[130px]">
                                        {vendor.contact_number || 'N/A'}
                                    </span>
                                </TableCell>

                                {/* Stall */}
                                <TableCell className="px-2 py-2">
                                    {vendor.stall_number ? (
                                        <div className="text-sm">
                                            <div className="font-medium text-slate-900 dark:text-slate-100 truncate block max-w-[130px]">
                                                {vendor.stall_number}
                                            </div>
                                            <div className="text-muted-foreground truncate block max-w-[130px]">
                                                {vendor.establishment}
                                            </div>
                                        </div>
                                    ) : (
                                        <span className="text-sm text-muted-foreground truncate block max-w-[130px]">
                                            Not yet applied
                                        </span>
                                    )}
                                </TableCell>

                                {/* Account */}
                                <TableCell className="px-2 py-2 text-center">
                                    {vendor.vendor?.account_status ===
                                    'active' ? (
                                        <span className="text-[12px] font-medium text-emerald-600 dark:text-emerald-400">
                                            Active
                                        </span>
                                    ) : (
                                        <span className="text-[12px] text-muted-foreground">
                                            Inactive
                                        </span>
                                    )}
                                </TableCell>

                                {/* Approval */}
                                <TableCell className="px-2 py-2 text-center">
                                    <Switch
                                        checked={
                                            vendor.vendor?.approval_status ===
                                            'approved'
                                        }
                                        onCheckedChange={(checked: boolean) =>
                                            handleToggleApproval(
                                                vendor,
                                                checked,
                                            )
                                        }
                                        size="default"
                                        className="data-[state=checked]:bg-emerald-500 data-[state=unchecked]:bg-amber-500 scale-90 cursor-pointer"
                                    />
                                </TableCell>

                                {/* Actions */}
                                <TableCell className="px-2 py-2 text-right">
                                    <div className="flex justify-center items-center gap-1">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-6 w-6 text-blue-500 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-950 cursor-pointer"
                                            onClick={() =>
                                                handleViewVendor(vendor)
                                            }
                                        >
                                            <Eye className="h-3 w-3" />
                                        </Button>

                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-6 w-6 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950 cursor-pointer"
                                            onClick={(e) =>
                                                handleDeleteVendor(vendor, e)
                                            }
                                        >
                                            <Trash2 className="h-3 w-3" />
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            {/* Mobile Card View */}
            <div className="lg:hidden p-4 space-y-4">
                {vendors.map((vendor) => (
                    <div
                        key={vendor.user_id}
                        className="border border-slate-200 dark:border-slate-700 rounded-lg p-4 bg-white dark:bg-slate-900 space-y-3"
                    >
                        {/* Header with ID, Name, and Actions */}
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <span className="text-xs font-mono text-muted-foreground">
                                    #{vendor.user_id}
                                </span>
                                <div className="flex items-center gap-2">
                                    <Avatar className="h-8 w-8 border border-slate-200 dark:border-slate-800">
                                        <AvatarFallback className="bg-blue-50 text-blue-700 text-xs font-bold dark:bg-blue-900/30 dark:text-blue-300">
                                            {getInitials(
                                                vendor.vendor?.first_name ??
                                                    vendor.first_name ??
                                                    '',
                                                vendor.vendor?.last_name ??
                                                    vendor.last_name ??
                                                    '',
                                            )}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <div className="font-semibold text-sm text-slate-900 dark:text-slate-100">
                                            {vendor.vendor?.first_name ??
                                                vendor.first_name ??
                                                ''}{' '}
                                            {vendor.vendor?.last_name ??
                                                vendor.last_name ??
                                                ''}
                                        </div>
                                        <div className="text-xs text-muted-foreground">
                                            {vendor.vendor?.email ||
                                                vendor.email ||
                                                'N/A'}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-1">
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-blue-500 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-950"
                                    onClick={() => handleViewVendor(vendor)}
                                >
                                    <Eye className="h-4 w-4" />
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950"
                                    onClick={(e) =>
                                        handleDeleteVendor(vendor, e)
                                    }
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>

                        {/* Contact and Stall Info */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                            <div>
                                <span className="text-xs font-medium text-muted-foreground block mb-1">
                                    Contact
                                </span>
                                <span className="text-slate-900 dark:text-slate-100">
                                    {vendor.contact_number || 'N/A'}
                                </span>
                            </div>
                            <div>
                                <span className="text-xs font-medium text-muted-foreground block mb-1">
                                    Stall
                                </span>
                                {vendor.stall_number ? (
                                    <div>
                                        <div className="font-medium text-slate-900 dark:text-slate-100">
                                            {vendor.stall_number}
                                        </div>
                                        <div className="text-xs text-muted-foreground">
                                            {vendor.establishment}
                                        </div>
                                    </div>
                                ) : (
                                    <span className="text-muted-foreground">
                                        Not yet applied
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Status and Approval */}
                        <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-700">
                            <div className="flex items-center gap-4">
                                <div>
                                    <span className="text-xs font-medium text-muted-foreground block mb-1">
                                        Account
                                    </span>
                                    {vendor.vendor?.account_status ===
                                    'active' ? (
                                        <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                            Active
                                        </span>
                                    ) : (
                                        <span className="text-xs text-muted-foreground">
                                            Inactive
                                        </span>
                                    )}
                                </div>
                                <div>
                                    <span className="text-xs font-medium text-muted-foreground block mb-1">
                                        Approval
                                    </span>
                                    <Switch
                                        checked={
                                            vendor.vendor?.approval_status ===
                                            'approved'
                                        }
                                        onCheckedChange={(checked: boolean) =>
                                            handleToggleApproval(
                                                vendor,
                                                checked,
                                            )
                                        }
                                        size="sm"
                                        className="data-[state=checked]:bg-emerald-500 data-[state=unchecked]:bg-amber-500 scale-75"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
