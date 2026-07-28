import type { ColumnDef } from '@tanstack/react-table';
import { Eye, Trash2 } from 'lucide-react';
import React from 'react';
import type { SweetAlertResult } from 'sweetalert2';
import Swal from 'sweetalert2';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { DataTable } from '@/components/ui/data-table';
import {
    MobileViewTable,
    type MobileTableAction,
    type MobileTableField,
    type MobileTableStatus,
} from '@/components/ui/mobile-view-table';
import { Switch } from '@/components/ui/switch';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { useLoiUploaded } from '@/hooks/SupervisorHooks/useLoiUploaded';
import { VendorBulkActions } from './BulkActions';
import { IsApprovedDialog } from './Dialogs/IsApprovedDialog';
import type { vendor } from './type';

interface VendorTableListProps {
    vendors: vendor[];
    loading: boolean;
    handleDeleteVendor: (vendor: vendor, event?: React.MouseEvent) => void;
    handleViewVendor: (vendor: vendor) => void;
    handleToggleApproval: (vendor: vendor, checked: boolean) => void;
    onUpdateVendors?: () => void;
}

// Global refs to store functions for the static BulkActionsComponent
let handleToggleApprovalRef:
    | ((vendor: vendor, checked: boolean) => void)
    | null = null;
let onUpdateVendorsRef: (() => void) | null = null;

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
            onUpdateVendors={onUpdateVendorsRef || undefined}
        />
    ),
);
BulkActionsComponent.displayName = 'BulkActionsComponent';

const VendorTableList: React.FC<VendorTableListProps> = ({
    vendors,
    loading,
    handleDeleteVendor,
    handleViewVendor,
    handleToggleApproval,
    onUpdateVendors,
}: VendorTableListProps) => {
    // LOI validation hook
    const { handleApprovalWithLoiCheck, getVendorName } = useLoiUploaded();

    // State for Letter of Intent validation dialog
    const [isApprovalDialogOpen, setIsApprovalDialogOpen] =
        React.useState(false);
    const [pendingVendor, setPendingVendor] = React.useState<vendor | null>(
        null,
    );

    // Update the refs whenever dependencies change
    React.useEffect(() => {
        handleToggleApprovalRef = handleToggleApproval;
        onUpdateVendorsRef = onUpdateVendors || null;
        return () => {
            handleToggleApprovalRef = null;
            onUpdateVendorsRef = null;
        };
    }, [handleToggleApproval, onUpdateVendors]);

    // Show LOI validation dialog
    const showLoiDialog = (vendor: vendor) => {
        setPendingVendor(vendor);
        setIsApprovalDialogOpen(true);
    };

    // Proceed with normal approval flow (SweetAlert confirmation)
    const proceedWithApproval = (vendor: vendor, checked: boolean) => {
        Swal.fire({
            title: checked ? 'Approve Vendor?' : 'Revoke Approval?',
            text: `Are you sure you want to ${checked ? 'approve' : 'revoke approval for'} this vendor?`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: checked ? '#10b981' : '#f59e0b',
            cancelButtonColor: '#6b7280',
            confirmButtonText: checked ? 'Yes, approve' : 'Yes, revoke',
        }).then((result: SweetAlertResult) => {
            if (result.isConfirmed) {
                handleToggleApproval(vendor, checked);
            }
        });
    };

    const getInitials = (first: string, last: string) => {
        const firstInitial = first?.[0] || '';
        const lastInitial = last?.[0] || '';
        return `${firstInitial}${lastInitial}`.toUpperCase();
    };

    const handleSelectionChange = (selectedRows: vendor[]) => {
        console.log('Selected vendors:', selectedRows);
    };

    // Mobile selection state - managed by MobileViewTable component
    const [mobileSelectedVendors, setMobileSelectedVendors] = React.useState<
        Set<string | number>
    >(new Set());

    // Define mobile table fields
    const mobileFields: MobileTableField<vendor>[] = [
        {
            key: 'contact_number',
            label: 'Contact',
            render: (value) => String(value || 'N/A'),
        },
        {
            key: 'stall_number',
            label: 'Stall',
            render: (value, vendor) => {
                if (vendor.stall_number) {
                    return (
                        <div>
                            <div className="font-medium">
                                {vendor.stall_number}
                            </div>
                            <div className="text-xs text-muted-foreground">
                                {vendor.establishment}
                            </div>
                        </div>
                    );
                }
                return 'Not yet applied';
            },
        },
    ];

    // Define mobile table actions
    const mobileActions: MobileTableAction<vendor>[] = [
        {
            key: 'view',
            label: 'View',
            icon: Eye,
            onClick: (vendor) => handleViewVendor(vendor),
            className:
                'text-blue-500 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-950',
        },
        {
            key: 'delete',
            label: 'Delete',
            icon: Trash2,
            onClick: (vendor, e) => handleDeleteVendor(vendor, e),
            variant: 'ghost',
            className: 'text-red-500 hover:text-red-700',
        },
    ];

    // Define mobile table status fields
    const mobileStatusFields: MobileTableStatus<vendor>[] = [
        {
            key: 'account_status',
            label: 'Account',
            type: 'badge',
            renderValue: (value, vendor) => {
                const isActive = vendor.vendor?.account_status === 'active';
                return (
                    <span
                        className={`text-xs font-medium ${
                            isActive
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-muted-foreground'
                        }`}
                    >
                        {isActive ? 'Active' : 'Inactive'}
                    </span>
                );
            },
        },
        {
            key: 'approval_status',
            label: 'Approval',
            type: 'switch',
            onToggle: (vendor, checked) => {
                handleApprovalWithLoiCheck(
                    vendor,
                    checked,
                    showLoiDialog,
                    proceedWithApproval,
                );
            },
        },
    ];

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
                        className="w-4 h-4"
                    />
                </div>
            ),
            cell: ({ row }) => (
                <div className="flex items-center justify-center">
                    <Checkbox
                        checked={row.getIsSelected()}
                        onCheckedChange={(value) => row.toggleSelected(!!value)}
                        aria-label="Select row"
                        className="w-4 h-4"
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
                <div className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px] font-medium text-slate-600 dark:text-slate-400">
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
                    <div className="flex items-center gap-3 group">
                        <div className="relative">
                            <Avatar className="h-8 w-8 border border-white shadow-sm ring-1 ring-slate-200 dark:ring-slate-700 dark:border-slate-900 transition-all duration-200 group-hover:scale-105">
                                <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-500 text-white text-xs font-semibold">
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

                            {/* Optional status dot */}
                            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900"></span>
                        </div>

                        <div className="flex flex-col leading-tight">
                            <span className="font-medium text-sm text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 transition-colors">
                                {vendor.vendor?.first_name ??
                                    vendor.first_name ??
                                    ''}{' '}
                                {vendor.vendor?.last_name ??
                                    vendor.last_name ??
                                    ''}
                            </span>

                            {/* Optional subtext */}
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                                Vendor
                            </span>
                        </div>
                    </div>
                );
            },
        },
        {
            accessorKey: 'contact_number',
            header: 'Contact',
            cell: ({ row }) => (
                <span className="text-sm text-slate-600 dark:text-slate-400 truncate block max-w-[140px] hover:text-indigo-600 transition-colors cursor-pointer">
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
                    <div className="flex flex-col items-center justify-center text-center gap-[3px]">
                        {/* Stall Number Tag */}
                        <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md text-xs font-semibold bg-indigo-50 text-indigo-600 dark:bg-indigo-900/20 dark:text-indigo-400 w-fit">
                            {vendor.stall_number}
                        </span>

                        {/* Establishment */}
                        <span className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[140px]">
                            {vendor.establishment}
                        </span>
                    </div>
                ) : (
                    <div className="flex items-center justify-center text-center">
                        <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md text-xs font-medium bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400">
                            Not applied
                        </span>
                    </div>
                );
            },
        },
        {
            accessorKey: 'account_status',
            header: 'Account',
            cell: ({ row }) => {
                const vendor = row.original;
                const isActive = vendor.vendor?.account_status === 'active';

                return (
                    <Badge
                        variant="outline"
                        className={`
    px-3 py-1 rounded-full text-xs font-medium border transition-all duration-200
    ${
        isActive
            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800'
            : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100 dark:bg-slate-800/40 dark:text-slate-400 dark:border-slate-700'
    }
  `}
                    >
                        <span className="flex items-center gap-1.5">
                            <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                    isActive ? 'bg-emerald-500' : 'bg-slate-400'
                                }`}
                            />
                            {isActive ? 'Active' : 'Inactive'}
                        </span>
                    </Badge>
                );
            },
        },
        {
            accessorKey: 'approval_status',
            header: 'Approval',
            cell: ({ row }) => {
                const vendor = row.original;
                const isApproved =
                    vendor.vendor?.approval_status === 'approved';

                return (
                    <div className="flex items-center justify-center">
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <div className="flex items-center gap-2 px-2.5 py-1 rounded-full border bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 transition hover:border-slate-300 dark:hover:border-slate-600">
                                        {/* Switch */}
                                        <Switch
                                            checked={isApproved}
                                            onCheckedChange={(checked: boolean) => {
                                                handleApprovalWithLoiCheck(
                                                    vendor,
                                                    checked,
                                                    showLoiDialog,
                                                    proceedWithApproval,
                                                );
                                            }}
                                            className="data-[state=checked]:bg-emerald-500 data-[state=unchecked]:bg-amber-400 scale-90 cursor-pointer"
                                        />

                                        {/* Label */}
                                        <span
                                            className={`text-xs font-medium transition-colors ${
                                                isApproved
                                                    ? 'text-emerald-600 dark:text-emerald-400'
                                                    : 'text-amber-600 dark:text-amber-400'
                                            }`}
                                        >
                                            {isApproved ? 'Approved' : 'Pending'}
                                        </span>
                                    </div>
                                </TooltipTrigger>
                                <TooltipContent side="top">
                                    {isApproved
                                        ? 'Click switch to revoke approval'
                                        : 'Click switch to approve vendor'}
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                    </div>
                );
            },
        },
        {
            id: 'actions',
            header: 'Actions',
            cell: ({ row }) => {
                const vendor = row.original;

                return (
                    <TooltipProvider>
                        <div className="flex justify-center items-center gap-1 opacity-70 group-hover:opacity-100 transition">
                            {/* View */}
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <div className="relative inline-flex">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 rounded-md text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-all duration-200 cursor-pointer active:scale-95 focus-visible:ring-2 focus-visible:ring-indigo-500"
                                            onClick={() =>
                                                handleViewVendor(vendor)
                                            }
                                        >
                                            <Eye className="h-4 w-4" />
                                        </Button>
                                        {(vendor.pending_termination_requests ??
                                            0) > 0 && (
                                            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white ring-2 ring-white dark:ring-slate-900 pointer-events-none">
                                                {(vendor.pending_termination_requests ??
                                                    0) > 9
                                                    ? '9+'
                                                    : vendor.pending_termination_requests}
                                            </span>
                                        )}
                                    </div>
                                </TooltipTrigger>
                                <TooltipContent side="top">
                                    View Vendor Details
                                </TooltipContent>
                            </Tooltip>

                            {/* Delete */}
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 rounded-md text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-200 cursor-pointer active:scale-95 focus-visible:ring-2 focus-visible:ring-red-500"
                                        onClick={(e) =>
                                            handleDeleteVendor(vendor, e)
                                        }
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent side="top">
                                    Delete Vendor
                                </TooltipContent>
                            </Tooltip>
                        </div>
                    </TooltipProvider>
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
                    bulkActions={(selectedRows, onClearSelection) => (
                        <BulkActionsComponent
                            selectedRows={selectedRows}
                            onClearSelection={onClearSelection}
                        />
                    )}
                    enableRowSelection={true}
                    onSelectionChange={handleSelectionChange}
                    emptyMessage="No vendors found"
                />
            </div>

            {/* Mobile Card View */}
            <MobileViewTable<vendor>
                data={vendors}
                selectedItems={mobileSelectedVendors}
                onSelectionChange={setMobileSelectedVendors}
                getId={(vendor) => vendor.user_id.toString()}
                getInitials={(firstName, lastName) => {
                    const first = firstName || '';
                    const last = lastName || '';
                    return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
                }}
                fields={mobileFields as MobileTableField<vendor>[]}
                actions={mobileActions as MobileTableAction<vendor>[]}
                statusFields={mobileStatusFields as MobileTableStatus<vendor>[]}
                bulkActionsComponent={BulkActionsComponent}
                getItemName={(vendor) =>
                    `${vendor.vendor?.first_name ?? vendor.first_name ?? ''} ${vendor.vendor?.last_name ?? vendor.last_name ?? ''}`
                }
                getItemSubtitle={(vendor) =>
                    vendor.stall_number
                        ? `Stall ${vendor.stall_number}`
                        : 'No stall assigned'
                }
            />

            {/* Letter of Intent Validation Dialog */}
            <IsApprovedDialog
                open={isApprovalDialogOpen}
                onOpenChange={setIsApprovalDialogOpen}
                vendorName={pendingVendor ? getVendorName(pendingVendor) : ''}
            />
        </div>
    );
};

export default VendorTableList;
