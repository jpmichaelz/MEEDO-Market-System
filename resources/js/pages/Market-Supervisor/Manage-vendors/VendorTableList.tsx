import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Eye, Trash2 } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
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
import { formatFilipinoTime } from './Utils';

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
            <div className="overflow-x-auto">
                <Table className="w-full">
                    <TableHeader className="bg-slate-50/50 dark:bg-slate-900/50">
                        <TableRow className="hover:bg-transparent">
                            <TableHead className="w-[55px] px-2 py-2 text-[9px] sm:text-[10px] uppercase tracking-wider font-semibold">
                                ID
                            </TableHead>

                            <TableHead className="min-w-[140px] px-2 py-2 text-[9px] sm:text-[10px] uppercase tracking-wider font-semibold">
                                Vendor
                            </TableHead>

                            <TableHead className="min-w-[130px] px-2 py-2 text-[9px] sm:text-[10px] uppercase tracking-wider font-semibold">
                                Email
                            </TableHead>

                            <TableHead className="min-w-[130px] px-2 py-2 text-[9px] sm:text-[10px] uppercase tracking-wider font-semibold">
                                Contact
                            </TableHead>

                            <TableHead className="min-w-[130px] px-2 py-2 text-[9px] sm:text-[10px] uppercase tracking-wider font-semibold">
                                Stall
                            </TableHead>

                            <TableHead className="w-[90px] px-2 py-2 text-center text-[9px] sm:text-[10px] uppercase tracking-wider font-semibold">
                                Account
                            </TableHead>

                            <TableHead className="w-[90px] px-2 py-2 text-center text-[9px] sm:text-[10px] uppercase tracking-wider font-semibold">
                                Approval
                            </TableHead>

                            <TableHead className="w-[100px] px-2 py-2 text-center text-[9px] sm:text-[10px] uppercase tracking-wider font-semibold">
                                Joined
                            </TableHead>

                            <TableHead className="w-[90px] px-2 py-2 text-center pr-3 text-[9px] sm:text-[10px] uppercase tracking-wider font-semibold">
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
                                <TableCell className="px-2 py-2 font-mono text-[10px] text-muted-foreground">
                                    #{vendor.user_id}
                                </TableCell>

                                {/* Vendor */}
                                <TableCell className="px-2 py-2">
                                    <div className="flex items-center gap-2">
                                        <Avatar className="h-6 w-6 border border-slate-200 dark:border-slate-800">
                                            <AvatarFallback className="bg-blue-50 text-blue-700 text-[8px] font-bold dark:bg-blue-900/30 dark:text-blue-300">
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

                                        <span className="font-semibold text-xs text-slate-900 dark:text-slate-100">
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
                                    <span className="text-xs text-muted-foreground truncate block max-w-[150px]">
                                        {vendor.vendor?.email ||
                                            vendor.email ||
                                            'N/A'}
                                    </span>
                                </TableCell>

                                {/* Contact */}
                                <TableCell className="px-2 py-2">
                                    <span className="text-xs text-muted-foreground truncate block max-w-[130px]">
                                        {vendor.contact_number || 'N/A'}
                                    </span>
                                </TableCell>

                                {/* Stall */}
                                <TableCell className="px-2 py-2">
                                    {vendor.stall_number ? (
                                        <div className="text-xs">
                                            <div className="font-medium text-slate-900 dark:text-slate-100 truncate block max-w-[130px]">
                                                {vendor.stall_number}
                                            </div>
                                            <div className="text-muted-foreground truncate block max-w-[130px]">
                                                {vendor.establishment}
                                            </div>
                                        </div>
                                    ) : (
                                        <span className="text-xs text-muted-foreground truncate block max-w-[130px]">
                                            Not yet applied
                                        </span>
                                    )}
                                </TableCell>

                                {/* Account */}
                                <TableCell className="px-2 py-2 text-center">
                                    {vendor.vendor?.account_status ===
                                    'active' ? (
                                        <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
                                            Active
                                        </span>
                                    ) : (
                                        <span className="text-[10px] text-muted-foreground">
                                            Inactive
                                        </span>
                                    )}
                                </TableCell>

                                {/* Approval */}
                                <TableCell className="px-2 py-2 text-center">
                                    <Badge
                                        variant="outline"
                                        className={`text-[9px] px-2 py-[2px] ${
                                            vendor.vendor?.approval_status ===
                                            'approved'
                                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                : 'bg-amber-50 text-amber-700 border-amber-200'
                                        }`}
                                    >
                                        {vendor.vendor?.approval_status ||
                                            'N/A'}
                                    </Badge>
                                </TableCell>

                                {/* Joined */}
                                <TableCell className="px-2 py-2">
                                    <span className="text-[10px] text-slate-600 dark:text-slate-400">
                                        {formatFilipinoTime(vendor.created_at)}
                                    </span>
                                </TableCell>

                                {/* Actions */}
                                <TableCell className="px-2 py-2 text-right">
                                    <div className="flex justify-end gap-1">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-6 w-6 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950 cursor-pointer"
                                            onClick={() =>
                                                handleViewVendor(vendor)
                                            }
                                        >
                                            <Eye className="h-3 w-3" />
                                        </Button>

                                        <div className="flex items-center">
                                            <Switch
                                                checked={
                                                    vendor.vendor
                                                        ?.approval_status ===
                                                    'approved'
                                                }
                                                onCheckedChange={(
                                                    checked: boolean,
                                                ) =>
                                                    handleToggleApproval(
                                                        vendor,
                                                        checked,
                                                    )
                                                }
                                                size="sm"
                                                className="data-[state=checked]:bg-emerald-500 data-[state=unchecked]:bg-amber-500 scale-75 cursor-pointer"
                                            />
                                        </div>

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
        </div>
    );
}
