import type { ColumnDef } from '@tanstack/react-table';
import { Eye, Trash2 } from 'lucide-react';
import React from 'react';
import type { SweetAlertResult } from 'sweetalert2';
import Swal from 'sweetalert2';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { DataTable } from '@/components/ui/data-table';
import { Switch } from '@/components/ui/switch';
import { VendorBulkActions } from './BulkActions';
import type { vendor } from './type';

interface VendorTableListProps {
    vendors: vendor[];
    loading: boolean;
    handleDeleteVendor: (vendor: vendor, event?: React.MouseEvent) => void;
    handleViewVendor: (vendor: vendor) => void;
    handleToggleApproval: (vendor: vendor, checked: boolean) => void;
}

// Global ref to store the handleToggleApproval function
let handleToggleApprovalRef:
    | ((vendor: vendor, checked: boolean) => void)
    | null = null;

// BulkActions component defined outside to prevent recreation during render
interface BulkActionsProps {
    selectedRows: vendor[];
    onClearSelection: () => void;
}

const BulkActionsComponent = React.memo(
    ({ selectedRows, onClearSelection }: BulkActionsProps) => (
        <VendorBulkActions
            selectedRows={selectedRows}
            onClearSelection={onClearSelection}
            handleToggleApproval={handleToggleApprovalRef!}
        />
    ),
);
BulkActionsComponent.displayName = 'BulkActionsComponent';

export default function VendorTableList({
    vendors,
    loading,
    handleDeleteVendor,
    handleViewVendor,
    handleToggleApproval,
}: VendorTableListProps) {
    // Update the ref whenever handleToggleApproval changes
    React.useEffect(() => {
        handleToggleApprovalRef = handleToggleApproval;
        return () => {
            handleToggleApprovalRef = null;
        };
    }, [handleToggleApproval]);

    const getInitials = (first: string, last: string) => {
        const firstInitial = first?.[0] || '';
        const lastInitial = last?.[0] || '';
        return `${firstInitial}${lastInitial}`.toUpperCase();
    };

    const handleSelectionChange = (selectedRows: vendor[]) => {
        console.log('Selected vendors:', selectedRows);
    };

    // Mobile selection state
    const [mobileSelectedVendors, setMobileSelectedVendors] = React.useState<
        Set<number>
    >(new Set());

    const handleMobileSelectVendor = (vendorId: number, checked: boolean) => {
        setMobileSelectedVendors((prev) => {
            const newSet = new Set(prev);
            if (checked) {
                newSet.add(vendorId);
            } else {
                newSet.delete(vendorId);
            }
            return newSet;
        });
    };

    const handleMobileSelectAll = (checked: boolean) => {
        if (checked) {
            setMobileSelectedVendors(new Set(vendors.map((v) => v.user_id)));
        } else {
            setMobileSelectedVendors(new Set());
        }
    };

    const getMobileSelectedVendors = () => {
        return vendors.filter((v) => mobileSelectedVendors.has(v.user_id));
    };

    const columns: ColumnDef<vendor>[] = [
        {
            id: 'select',
            header: ({ table }) => (
                <div className="flex items-center justify-center">
                    <Checkbox
                        checked={
                            table.getIsAllPageRowsSelected() ||
                            (table.getIsSomePageRowsSelected() &&
                                'indeterminate')
                        }
                        onCheckedChange={(value) =>
                            table.toggleAllPageRowsSelected(!!value)
                        }
                        aria-label="Select all"
                    />
                </div>
            ),
            cell: ({ row }) => (
                <div className="flex items-center justify-center">
                    <Checkbox
                        checked={row.getIsSelected()}
                        onCheckedChange={(value) => row.toggleSelected(!!value)}
                        aria-label="Select row"
                    />
                </div>
            ),
            enableSorting: false,
            enableHiding: false,
        },
        {
            accessorKey: 'user_id',
            header: 'ID',
            cell: ({ row }) => (
                <div className="font-mono text-[12px] text-muted-foreground">
                    #{row.getValue('user_id')}
                </div>
            ),
        },
        {
            accessorKey: 'vendor_name',
            header: 'Vendor',
            cell: ({ row }) => {
                const vendor = row.original;
                return (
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
                            {vendor.vendor?.last_name ?? vendor.last_name ?? ''}
                        </span>
                    </div>
                );
            },
        },
        {
            accessorKey: 'contact_number',
            header: 'Contact',
            cell: ({ row }) => (
                <span className="text-sm text-muted-foreground truncate block max-w-[130px]">
                    {row.getValue('contact_number') || 'N/A'}
                </span>
            ),
        },
        {
            accessorKey: 'stall_info',
            header: 'Stall',
            cell: ({ row }) => {
                const vendor = row.original;
                return vendor.stall_number ? (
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
                );
            },
        },
        {
            accessorKey: 'account_status',
            header: 'Account',
            cell: ({ row }) => {
                const vendor = row.original;
                return (
                    <span
                        className={`text-[12px] font-medium ${
                            vendor.vendor?.account_status === 'active'
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-muted-foreground'
                        }`}
                    >
                        {vendor.vendor?.account_status === 'active'
                            ? 'Active'
                            : 'Inactive'}
                    </span>
                );
            },
        },
        {
            accessorKey: 'approval_status',
            header: 'Approval',
            cell: ({ row }) => {
                const vendor = row.original;
                return (
                    <Switch
                        checked={vendor.vendor?.approval_status === 'approved'}
                        onCheckedChange={(checked: boolean) => {
                            Swal.fire({
                                title: checked
                                    ? 'Approve Vendor?'
                                    : 'Revoke Approval?',
                                text: `Are you sure you want to ${checked ? 'approve' : 'revoke approval for'} this vendor?`,
                                icon: 'question',
                                showCancelButton: true,
                                confirmButtonColor: checked
                                    ? '#10b981'
                                    : '#f59e0b', // green for approve, orange for revoke
                                cancelButtonColor: '#6b7280', // gray-500
                                confirmButtonText: checked
                                    ? 'Yes, approve'
                                    : 'Yes, revoke',
                            }).then((result: SweetAlertResult) => {
                                if (result.isConfirmed) {
                                    handleToggleApproval(vendor, checked);
                                }
                            });
                        }}
                        size="default"
                        className="data-[state=checked]:bg-emerald-500 data-[state=unchecked]:bg-amber-500 scale-90 cursor-pointer"
                    />
                );
            },
        },
        {
            id: 'actions',
            header: 'Actions',
            cell: ({ row }) => {
                const vendor = row.original;
                return (
                    <div className="flex justify-center items-center gap-1">
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 text-blue-500 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-950 cursor-pointer"
                            onClick={() => handleViewVendor(vendor)}
                        >
                            <Eye className="h-3 w-3" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950 cursor-pointer"
                            onClick={(e) => handleDeleteVendor(vendor, e)}
                        >
                            <Trash2 className="h-3 w-3" />
                        </Button>
                    </div>
                );
            },
        },
    ];

    return (
        <div className="space-y-4">
            {/* Desktop Table View */}
            <div className="hidden lg:block">
                <DataTable
                    columns={columns}
                    data={vendors}
                    loading={loading}
                    bulkActions={BulkActionsComponent}
                    enableRowSelection={true}
                    onSelectionChange={handleSelectionChange}
                    emptyMessage="No vendors found"
                />
            </div>

            {/* Mobile Card View */}
            <div className="lg:hidden">
                {/* Mobile Bulk Actions */}
                {mobileSelectedVendors.size > 0 && (
                    <div className="mb-4 flex items-center gap-2 bg-muted/50 p-3 rounded-md border">
                        <span className="text-sm font-medium">
                            {mobileSelectedVendors.size}{' '}
                            {mobileSelectedVendors.size === 1
                                ? 'item'
                                : 'items'}{' '}
                            selected
                        </span>
                        <div className="flex-1" />
                        <BulkActionsComponent
                            selectedRows={getMobileSelectedVendors()}
                            onClearSelection={() =>
                                setMobileSelectedVendors(new Set())
                            }
                        />
                    </div>
                )}

                {/* Mobile Select All */}
                <div className="mb-4 flex items-center gap-2 px-4">
                    <Checkbox
                        checked={
                            mobileSelectedVendors.size === vendors.length &&
                            vendors.length > 0
                        }
                        onCheckedChange={handleMobileSelectAll}
                        aria-label="Select all vendors"
                    />
                    <span className="text-sm font-medium">Select All</span>
                </div>

                <div className="p-4 space-y-4">
                    {vendors.map((vendor) => (
                        <div
                            key={vendor.user_id}
                            className="border border-slate-200 dark:border-slate-700 rounded-lg p-4 bg-white dark:bg-slate-900 space-y-3"
                        >
                            {/* Header with Checkbox, ID, Name, and Actions */}
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <Checkbox
                                        checked={mobileSelectedVendors.has(
                                            vendor.user_id,
                                        )}
                                        onCheckedChange={(checked) =>
                                            handleMobileSelectVendor(
                                                vendor.user_id,
                                                !!checked,
                                            )
                                        }
                                        aria-label={`Select vendor ${vendor.user_id}`}
                                    />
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
                                        <span
                                            className={`text-xs font-medium ${
                                                vendor.vendor
                                                    ?.account_status ===
                                                'active'
                                                    ? 'text-emerald-600 dark:text-emerald-400'
                                                    : 'text-muted-foreground'
                                            }`}
                                        >
                                            {vendor.vendor?.account_status ===
                                            'active'
                                                ? 'Active'
                                                : 'Inactive'}
                                        </span>
                                    </div>
                                    <div>
                                        <span className="text-xs font-medium text-muted-foreground block mb-1">
                                            Approval
                                        </span>
                                        <Switch
                                            checked={
                                                vendor.vendor
                                                    ?.approval_status ===
                                                'approved'
                                            }
                                            onCheckedChange={(
                                                checked: boolean,
                                            ) => {
                                                // Show confirmation dialog before toggling
                                                Swal.fire({
                                                    title: checked
                                                        ? 'Approve Vendor?'
                                                        : 'Revoke Approval?',
                                                    text: `Are you sure you want to ${checked ? 'approve' : 'revoke approval for'} this vendor?`,
                                                    icon: 'question',
                                                    showCancelButton: true,
                                                    confirmButtonColor: checked
                                                        ? '#10b981'
                                                        : '#f59e0b', // green for approve, orange for revoke
                                                    cancelButtonColor:
                                                        '#6b7280', // gray-500
                                                    confirmButtonText: checked
                                                        ? 'Yes, approve'
                                                        : 'Yes, revoke',
                                                }).then(
                                                    (
                                                        result: SweetAlertResult,
                                                    ) => {
                                                        if (
                                                            result.isConfirmed
                                                        ) {
                                                            handleToggleApproval(
                                                                vendor,
                                                                checked,
                                                            );
                                                        }
                                                    },
                                                );
                                            }}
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
        </div>
    );
}
