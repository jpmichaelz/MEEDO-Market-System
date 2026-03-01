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
import { Edit, Eye, Trash2 } from 'lucide-react';
import type { vendor } from './type';
import {
    formatFilipinoTime,
    getRoleBadgeVariant,
    getRoleDisplay,
} from './Utils';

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
    return (
        <>
            {/* Table section */}

            <div className="overflow-x-auto">
                <Table className="table-fixed w-full">
                    <TableHeader>
                        <TableRow className="bg-slate-50/80 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 backdrop-blur-sm transition-colors duration-300">
                            <TableHead className="w-[60px] font-bold text-slate-600 dark:text-slate-300 text-[11px] uppercase tracking-wider py-3 px-4 transition-colors duration-300">
                                ID
                            </TableHead>
                            <TableHead className="min-w-[150px] font-bold text-slate-600 dark:text-slate-300 text-[11px] uppercase tracking-wider py-3 transition-colors duration-300">
                                Name
                            </TableHead>
                            <TableHead className="min-w-[180px] font-bold text-slate-600 dark:text-slate-300 text-[11px] uppercase tracking-wider py-3 transition-colors duration-300">
                                Email
                            </TableHead>
                            <TableHead className="w-[100px] font-bold text-slate-600 dark:text-slate-300 text-[11px] uppercase tracking-wider py-3 transition-colors duration-300">
                                Role
                            </TableHead>
                            <TableHead className="w-[120px] font-bold text-slate-600 dark:text-slate-300 text-[11px] uppercase tracking-wider py-3 transition-colors duration-300">
                                Stall
                            </TableHead>
                            <TableHead className="w-[100px] text-center font-bold text-slate-600 dark:text-slate-300 text-[11px] uppercase tracking-wider py-3 transition-colors duration-300">
                                Status
                            </TableHead>
                            <TableHead className="w-[100px] text-center font-bold text-slate-600 dark:text-slate-300 text-[11px] uppercase tracking-wider py-3 transition-colors duration-300">
                                Approval
                            </TableHead>
                            <TableHead className="w-[140px] font-bold text-slate-600 dark:text-slate-300 text-[11px] uppercase tracking-wider py-3 transition-colors duration-300">
                                Created
                            </TableHead>
                            {/* Fixed Spacing for Actions */}
                            <TableHead className="text-right font-bold text-slate-600 dark:text-slate-300 text-[11px] uppercase tracking-wider py-3 pr-6 w-[100px] transition-colors duration-300">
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
                                    className="h-32 text-center text-slate-500 dark:text-slate-400 transition-colors duration-300"
                                >
                                    <div className="flex flex-col items-center justify-center space-y-2">
                                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600 dark:border-blue-400"></div>
                                        <span className="text-sm">
                                            Loading...
                                        </span>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : vendors.length === 0 ? (
                            /* Show empty state */
                            <TableRow>
                                <TableCell
                                    colSpan={8}
                                    className="h-32 text-center text-slate-500 dark:text-slate-400 transition-colors duration-300"
                                >
                                    <div className="flex flex-col items-center justify-center space-y-1">
                                        <div className="text-slate-400 dark:text-slate-600 text-2xl">
                                            📋
                                        </div>
                                        <span className="text-slate-600 dark:text-slate-300 font-medium text-sm transition-colors duration-300">
                                            No vendors found
                                        </span>
                                        <span className="text-slate-400 dark:text-slate-500 text-xs transition-colors duration-300">
                                            Try adjusting filters
                                        </span>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            /* Show vendor data */
                            vendors.map((vendor) => (
                                <TableRow
                                    key={vendor.user_id}
                                    className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800 transition-colors duration-300"
                                >
                                    <TableCell className="font-medium text-slate-600 dark:text-slate-400 text-xs py-2 transition-colors duration-300">
                                        #{vendor.user_id}
                                    </TableCell>
                                    <TableCell
                                        className="font-medium text-slate-900 dark:text-slate-100 text-sm py-2 truncate transition-colors duration-300"
                                        title={`${vendor.first_name} ${vendor.last_name}`}
                                    >
                                        <div className="truncate">
                                            {vendor.first_name}{' '}
                                            {vendor.last_name}
                                        </div>
                                    </TableCell>
                                    <TableCell
                                        className="text-slate-600 dark:text-slate-400 text-sm py-2 truncate transition-colors duration-300"
                                        title={vendor.email}
                                    >
                                        <div className="truncate">
                                            {vendor.email}
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-2">
                                        <Badge
                                            variant={getRoleBadgeVariant(
                                                vendor.role,
                                            )}
                                            className="text-[10px] font-medium px-1.5 py-0"
                                        >
                                            {getRoleDisplay(vendor.role)}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-xs py-2">
                                        {/* Show vendor info if exists */}
                                        {vendor.vendor ? (
                                            <div className="space-y-0">
                                                <div className="font-medium text-slate-800 dark:text-slate-200 text-[10px] truncate transition-colors duration-300">
                                                    {vendor.vendor.stall_name ||
                                                        '—'}
                                                </div>
                                                <div className="text-slate-500 dark:text-slate-400 text-[9px] transition-colors duration-300">
                                                    {vendor.vendor
                                                        .stall_number || '—'}
                                                </div>
                                            </div>
                                        ) : (
                                            <span className="text-slate-400 dark:text-slate-500 text-xs transition-colors duration-300">
                                                —
                                            </span>
                                        )}
                                    </TableCell>
                                    <TableCell className="text-center py-2">
                                        {vendor.vendor?.account_status ? (
                                            <Badge
                                                variant={
                                                    vendor.vendor
                                                        .account_status ===
                                                    'active'
                                                        ? 'default'
                                                        : vendor.vendor
                                                                .account_status ===
                                                            'inactive'
                                                          ? 'secondary'
                                                          : 'outline'
                                                }
                                                className="text-[10px] font-medium px-1.5 py-0"
                                            >
                                                {vendor.vendor.account_status}
                                            </Badge>
                                        ) : (
                                            <span className="text-slate-400 dark:text-slate-500 text-xs transition-colors duration-300">
                                                —
                                            </span>
                                        )}
                                    </TableCell>
                                    {/* APPROVAL TOGGLE */}
                                    <TableCell className="px-6 py-4 text-center">
                                        {vendor.vendor && (
                                            <div className="flex flex-col items-center gap-2">
                                                <Switch
                                                    checked={
                                                        vendor.vendor
                                                            .approval_status ===
                                                        'approved'
                                                    }
                                                    onCheckedChange={(
                                                        checked,
                                                    ) =>
                                                        handleToggleApproval(
                                                            vendor,
                                                            checked,
                                                        )
                                                    }
                                                    className="data-[state=checked]:bg-emerald-500 data-[state=unchecked]:bg-slate-700"
                                                />

                                                <span
                                                    className={`text-xs font-medium transition-colors ${
                                                        vendor.vendor
                                                            .approval_status ===
                                                        'approved'
                                                            ? 'text-emerald-400'
                                                            : 'text-amber-400'
                                                    }`}
                                                >
                                                    {
                                                        vendor.vendor
                                                            .approval_status
                                                    }
                                                </span>
                                            </div>
                                        )}
                                    </TableCell>
                                    <TableCell className="text-slate-500 dark:text-slate-400 text-xs py-2 transition-colors duration-300">
                                        {formatFilipinoTime(vendor.created_at)}
                                    </TableCell>
                                    <TableCell className="text-center py-2">
                                        <div className="flex items-center justify-center gap-1">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-6 w-6 p-0 text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors duration-300"
                                                onClick={() =>
                                                    handleViewVendor(vendor)
                                                }
                                            >
                                                <Eye size={12} />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-6 w-6 p-0 text-slate-600 dark:text-slate-400 hover:text-green-600 dark:hover:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/30 transition-colors duration-300"
                                                onClick={() =>
                                                    handleEditVendor(vendor)
                                                }
                                            >
                                                <Edit size={12} />
                                            </Button>
                                            <button
                                                type="button"
                                                className="h-6 w-6 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-md flex items-center justify-center transition-colors duration-300"
                                                onClick={(e) =>
                                                    handleDeleteVendor(
                                                        vendor,
                                                        e,
                                                    )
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
