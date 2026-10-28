import type { ColumnDef } from '@tanstack/react-table';
import { Eye, Trash2, XCircle } from 'lucide-react';
import React from 'react';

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
import { ConfirmApprovalDialog } from './Dialogs/ConfirmApprovalDialog';
import { IsApprovedDialog } from './Dialogs/IsApprovedDialog';
import ReasonRejection from './Dialogs/ReasonRejection';
import { RejectHandler } from './Handler/RejectHandler';
import type { vendor } from './type';

interface VendorTableListProps {
    vendors: vendor[];
    loading: boolean;
    handleDeleteVendor: (vendor: vendor, event?: React.MouseEvent) => void;
    handleViewVendor: (vendor: vendor) => void;
    handleToggleApproval: (
        vendor: vendor,
        checked: boolean,
        onSuccess?: () => void,
        onError?: (err?: string) => void,
    ) => void;
    onUpdateVendors?: () => void;
}

// Global refs to store functions for the static BulkActionsComponent
let handleToggleApprovalRef:
    | ((
          vendor: vendor,
          checked: boolean,
          onSuccess?: () => void,
          onError?: (err?: string) => void,
      ) => void)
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
    const { handleApprovalWithLoiCheck, getVendorName, hasLetterOfIntent } =
        useLoiUploaded();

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

    // State for Approval / Revocation confirmation dialog
    const [confirmApprovalOpen, setConfirmApprovalOpen] = React.useState(false);
    const [approvalVendorTarget, setApprovalVendorTarget] =
        React.useState<vendor | null>(null);
    const [approvalTargetChecked, setApprovalTargetChecked] =
        React.useState<boolean>(true);

    // State for rejection dialog
    const [rejectDialogOpen, setRejectDialogOpen] = React.useState(false);
    const [rejectVendorTarget, setRejectVendorTarget] =
        React.useState<vendor | null>(null);
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const [isProcessing, setIsProcessing] = React.useState(false);

    const handleRejectLetter = React.useCallback(
        (vendorData: vendor, reason: string) => {
            RejectHandler.rejectLetter(
                vendorData,
                reason,
                setIsProcessing,
                () => setRejectDialogOpen(false),
                () => {
                    onUpdateVendors?.();
                },
            );
        },
        [onUpdateVendors],
    );

    // Show LOI validation dialog
    const showLoiDialog = (vendor: vendor) => {
        setPendingVendor(vendor);
        setIsApprovalDialogOpen(true);
    };

    // Proceed with approval dialog confirmation
    const proceedWithApproval = (vendor: vendor, checked: boolean) => {
        setApprovalVendorTarget(vendor);
        setApprovalTargetChecked(checked);
        setConfirmApprovalOpen(true);
    };

    const getInitials = (first: string, last: string) => {
        const firstInitial = first?.[0] || '';
        const lastInitial = last?.[0] || '';
        return `${firstInitial}${lastInitial}`.toUpperCase();
    };

    const formatStallDisplay = (
        stallNumber?: string | null,
        sectionName?: string | null,
    ) => {
        if (!stallNumber) return '';
        const formattedNumber = stallNumber
            .trim()
            .replace(/^#/, '')
            .split('-')
            .map((part, idx) =>
                idx === 0 && part.length > 2
                    ? part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()
                    : part,
            )
            .join('-');

        const cleanSection = sectionName?.trim();
        if (!cleanSection) return formattedNumber;

        const sectionWithSuffix = /section$/i.test(cleanSection)
            ? cleanSection
            : `${cleanSection} section`;

        return `${formattedNumber} | ${sectionWithSuffix}`;
    };

    const handleSelectionChange = (_selectedRows: vendor[]) => {
        // Selection handled
    };

    // Mobile selection state - managed by MobileViewTable component
    const [mobileSelectedVendors, setMobileSelectedVendors] = React.useState<
        Set<string | number>
    >(new Set());

    // Define mobile table fields
    const mobileFields: MobileTableField<vendor>[] = [
        {
            key: 'source',
            label: 'Source',
            render: (_value, vendor) => {
                const isWalkIn =
                    (vendor.vendor?.record_source || vendor.record_source) ===
                    'walk_in_digital';
                return (
                    <span
                        className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                            isWalkIn
                                ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200/50 dark:border-blue-800/40'
                                : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700'
                        }`}
                    >
                        {isWalkIn ? 'Walk-In / Imported' : 'Online Registered'}
                    </span>
                );
            },
        },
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
                            <div className="font-medium text-xs sm:text-sm">
                                {formatStallDisplay(
                                    vendor.stall_number,
                                    vendor.section_name,
                                )}
                            </div>
                            <div className="text-[11px] sm:text-xs text-muted-foreground">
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
            key: 'reject',
            label: 'Reject',
            icon: XCircle,
            onClick: (vendor) => {
                setRejectVendorTarget(vendor);
                setRejectDialogOpen(true);
            },
            className:
                'text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950',
            show: (vendor) =>
                hasLetterOfIntent(vendor) &&
                vendor.vendor?.approval_status === 'pending',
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
            isDisabled: (vendor) =>
                vendor.vendor?.approval_status === 'rejected' ||
                vendor.vendor?.account_status === 'inactive' ||
                vendor.vendor?.account_status === 'archived',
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
                        className="w-3.5 h-3.5 sm:w-4 sm:h-4"
                    />
                </div>
            ),
            cell: ({ row }) => (
                <div className="flex items-center justify-center">
                    <Checkbox
                        checked={row.getIsSelected()}
                        onCheckedChange={(value) => row.toggleSelected(!!value)}
                        aria-label="Select row"
                        className="w-3.5 h-3.5 sm:w-4 sm:h-4"
                    />
                </div>
            ),
            enableSorting: false,
            enableHiding: false,
        },
        {
            accessorKey: 'vendor_name',
            header: 'Vendor',
            cell: ({ row }) => {
                const vendor = row.original;
                return (
                    <div className="flex items-center gap-2 md:gap-2.5 py-0.5">
                        <div className="relative flex-shrink-0">
                            <Avatar className="h-7 w-7 md:h-8 md:w-8 border border-white shadow-2xs ring-1 ring-slate-200 dark:ring-slate-700 dark:border-slate-900 transition-all duration-200 group-hover:scale-105">
                                <AvatarFallback className="bg-gradient-to-br from-indigo-500 via-blue-600 to-indigo-700 text-white text-[10px] md:text-xs font-semibold">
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

                            <span
                                className={`absolute bottom-0 right-0 w-2 h-2 rounded-full border-2 border-white dark:border-slate-900 ${
                                    vendor.vendor?.account_status === 'active'
                                        ? 'bg-emerald-500'
                                        : 'bg-slate-400'
                                }`}
                            ></span>
                        </div>

                        <div className="flex flex-col leading-tight text-left min-w-0">
                            <div className="flex items-center gap-1 sm:gap-1.5">
                                <span className="font-bold text-[11px] md:text-xs lg:text-sm text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate max-w-[120px] md:max-w-[160px] lg:max-w-none">
                                    {vendor.vendor?.first_name ??
                                        vendor.first_name ??
                                        ''}{' '}
                                    {vendor.vendor?.last_name ??
                                        vendor.last_name ??
                                        ''}
                                </span>
                                <span className="text-[8px] md:text-[9px] font-mono font-semibold px-1 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200/80 dark:border-slate-700">
                                    #VND-
                                    {String(vendor.user_id).padStart(4, '0')}
                                </span>
                            </div>

                            <div className="flex items-center gap-1.5 mt-0.5">
                                <span className="text-[9px] md:text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-[120px] md:max-w-[160px]">
                                    {vendor.email ||
                                        vendor.contact_number ||
                                        'No contact info'}
                                </span>
                                {(vendor.vendor?.record_source ||
                                    vendor.record_source) ===
                                'walk_in_digital' ? (
                                    <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[8px] md:text-[9px] font-semibold bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200/50 dark:border-blue-800/40 shrink-0">
                                        Walk-In
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[8px] md:text-[9px] font-semibold bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700 shrink-0">
                                        Online
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                );
            },
        },
        {
            accessorKey: 'contact_number',
            header: 'Contact',
            cell: ({ row }) => (
                <span className="text-[11px] md:text-xs font-mono text-slate-600 dark:text-slate-300 truncate block max-w-[105px] md:max-w-[125px]">
                    {row.getValue('contact_number') || '—'}
                </span>
            ),
        },
        {
            accessorKey: 'stall_info',
            header: 'Stall',
            cell: ({ row }) => {
                const vendor = row.original;

                return vendor.stall_number ? (
                    <div className="flex flex-col items-center justify-center text-center gap-0.5">
                        <span className="inline-flex items-center justify-center px-1.5 md:px-2 py-0.5 rounded-md text-[10px] md:text-[11px] font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border border-indigo-200/50 dark:border-indigo-800/40 shadow-2xs">
                            {formatStallDisplay(
                                vendor.stall_number,
                                vendor.section_name,
                            )}
                        </span>

                        <span className="text-[9px] md:text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-[100px] md:max-w-[120px]">
                            {vendor.establishment}
                        </span>
                    </div>
                ) : (
                    <div className="flex items-center justify-center text-center">
                        <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded-md text-[10px] md:text-[11px] font-medium bg-red-50 text-red-500 dark:bg-slate-800 dark:text-slate-400">
                            Unassigned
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
                    <div className="flex justify-center">
                        <Badge
                            variant="outline"
                            className={`
                                px-1.5 md:px-2 py-0.2 rounded-full text-[10px] md:text-[11px] font-medium border transition-all duration-200 shadow-2xs
                                ${
                                    isActive
                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60'
                                        : 'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800/50 dark:text-slate-400 dark:border-slate-700'
                                }
                            `}
                        >
                            <span className="flex items-center gap-1">
                                <span
                                    className={`w-1.5 h-1.5 rounded-full ${
                                        isActive
                                            ? 'bg-emerald-500 animate-pulse'
                                            : 'bg-slate-400'
                                    }`}
                                />
                                {isActive ? 'Active' : 'Inactive'}
                            </span>
                        </Badge>
                    </div>
                );
            },
        },
        {
            accessorKey: 'approval_status',
            header: 'Approval Status',
            cell: ({ row }) => {
                const vendor = row.original;
                const approvalStatus =
                    vendor.vendor?.approval_status || 'pending';
                const isApproved = approvalStatus === 'approved';
                const isRejected = approvalStatus === 'rejected';
                const isInactive =
                    vendor.vendor?.account_status === 'inactive' ||
                    vendor.vendor?.account_status === 'archived';
                const isDisabled = isRejected || isInactive;

                let pillClass =
                    'bg-amber-50/80 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/50 hover:bg-amber-100/80';
                let textClass = 'text-amber-700 dark:text-amber-300';
                let label = 'Pending';

                if (isApproved) {
                    pillClass =
                        'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/50 hover:bg-emerald-100/80';
                    textClass = 'text-emerald-700 dark:text-emerald-300';
                    label = 'Approved';
                } else if (isRejected) {
                    pillClass =
                        'bg-rose-50/80 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800/50 opacity-70';
                    textClass = 'text-rose-700 dark:text-rose-300';
                    label = 'Rejected';
                }

                return (
                    <div className="flex items-center justify-center">
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <div
                                        className={`flex items-center gap-1 md:gap-1.5 px-1.5 md:px-2.5 py-0.5 rounded-full border transition-all duration-200 ${
                                            isDisabled
                                                ? 'cursor-not-allowed opacity-75'
                                                : 'cursor-pointer'
                                        } ${pillClass}`}
                                    >
                                        <Switch
                                            aria-label={`Toggle approval status for ${vendor.first_name} ${vendor.last_name}`}
                                            checked={isApproved}
                                            disabled={isDisabled}
                                            onCheckedChange={(
                                                checked: boolean,
                                            ) => {
                                                handleApprovalWithLoiCheck(
                                                    vendor,
                                                    checked,
                                                    showLoiDialog,
                                                    proceedWithApproval,
                                                );
                                            }}
                                            className="data-[state=checked]:bg-emerald-600 data-[state=unchecked]:bg-amber-500 scale-75 md:scale-85 cursor-pointer disabled:cursor-not-allowed"
                                        />

                                        <span
                                            className={`text-[10px] md:text-[11px] font-semibold transition-colors ${textClass}`}
                                        >
                                            {label}
                                        </span>
                                    </div>
                                </TooltipTrigger>
                                <TooltipContent side="top">
                                    {isRejected
                                        ? 'Vendor rejected - Cannot toggle approval'
                                        : isInactive
                                          ? 'Vendor account is inactive'
                                          : isApproved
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
                        <div className="flex justify-center items-center gap-1 sm:gap-1.5">
                            {/* View Details Button */}
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <div className="relative inline-flex">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            aria-label={`View vendor profile for ${vendor.vendor_name || 'vendor'}`}
                                            className="h-7 w-7 sm:h-7 sm:w-7 md:h-8 md:w-8 rounded-lg text-slate-600 dark:text-slate-300 group-hover:bg-white dark:group-hover:bg-zinc-800 group-hover:shadow-2xs group-hover:border-slate-200/80 dark:group-hover:border-zinc-700/80 hover:text-blue-600 hover:bg-blue-50 dark:hover:text-blue-300 dark:hover:bg-blue-950/50 transition-all duration-150 cursor-pointer active:scale-95 border border-transparent"
                                            onClick={() =>
                                                handleViewVendor(vendor)
                                            }
                                        >
                                            <Eye className="h-3.5 w-3.5 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4" />
                                        </Button>
                                    </div>
                                </TooltipTrigger>
                                <TooltipContent side="top">
                                    View Vendor Profile & Details
                                </TooltipContent>
                            </Tooltip>

                            {/* Reject Button (Only shown if pending and has LOI) */}
                            {hasLetterOfIntent(vendor) &&
                                vendor.vendor?.approval_status ===
                                    'pending' && (
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                aria-label={`Reject letter of intent for ${vendor.vendor_name || 'vendor'}`}
                                                className="h-7 w-7 sm:h-7 sm:w-7 md:h-8 md:w-8 rounded-lg text-slate-500 dark:text-slate-400 group-hover:bg-white dark:group-hover:bg-zinc-800 group-hover:shadow-2xs group-hover:border-slate-200/80 dark:group-hover:border-zinc-700/80 hover:text-rose-600 hover:bg-rose-50 dark:hover:text-rose-400 dark:hover:bg-rose-950/50 transition-all duration-150 cursor-pointer active:scale-95 border border-transparent"
                                                onClick={() => {
                                                    setRejectVendorTarget(
                                                        vendor,
                                                    );
                                                    setRejectDialogOpen(true);
                                                }}
                                            >
                                                <XCircle className="h-3.5 w-3.5 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4 text-rose-500" />
                                            </Button>
                                        </TooltipTrigger>
                                        <TooltipContent side="top">
                                            Reject Letter of Intent (LOI)
                                        </TooltipContent>
                                    </Tooltip>
                                )}

                            {/* Delete Button */}
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        aria-label={`Delete or archive vendor ${vendor.vendor_name || 'vendor'}`}
                                        className="h-7 w-7 sm:h-7 sm:w-7 md:h-8 md:w-8 rounded-lg text-slate-500 dark:text-slate-400 group-hover:bg-white dark:group-hover:bg-zinc-800 group-hover:shadow-2xs group-hover:border-slate-200/80 dark:group-hover:border-zinc-700/80 hover:text-rose-600 hover:bg-rose-50 dark:hover:text-rose-400 dark:hover:bg-rose-950/50 transition-all duration-150 cursor-pointer active:scale-95 border border-transparent"
                                        onClick={(e) =>
                                            handleDeleteVendor(vendor, e)
                                        }
                                    >
                                        <Trash2 className="h-3.5 w-3.5 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent side="top">
                                    Delete Vendor Record
                                </TooltipContent>
                            </Tooltip>
                        </div>
                    </TooltipProvider>
                );
            },
        },
    ];

    return (
        <div className="space-y-3 sm:space-y-4">
            {/* Desktop & Tablet Table View */}
            <div className="hidden md:block">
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
                    onRowClick={handleViewVendor}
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
                onRowClick={handleViewVendor}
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

            {/* Vendor Approval / Revocation Confirmation Dialog */}
            <ConfirmApprovalDialog
                open={confirmApprovalOpen}
                onOpenChange={setConfirmApprovalOpen}
                vendor={approvalVendorTarget}
                isApproving={approvalTargetChecked}
                onConfirm={(v, checked, onSuccess, onError) =>
                    handleToggleApproval(v, checked, onSuccess, onError)
                }
            />

            {/* Letter of Intent Rejection Reason Dialog */}
            <ReasonRejection
                open={rejectDialogOpen}
                onOpenChange={setRejectDialogOpen}
                vendor={rejectVendorTarget}
                handleRejectLetter={handleRejectLetter}
            />
        </div>
    );
};

export default VendorTableList;
