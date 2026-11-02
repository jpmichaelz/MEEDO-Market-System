import type { ColumnDef } from '@tanstack/react-table';
import {
    AlertTriangle,
    ArrowRight,
    Check,
    Clock,
    Eye,
    FileText,
    RotateCcw,
} from 'lucide-react';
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
import type { vendor } from './type';

interface VendorTableListProps {
    vendors: vendor[];
    loading: boolean;
    handleDeleteVendor: (vendor: vendor, event?: React.MouseEvent) => void;
    handleViewVendor: (
        vendor: vendor,
        initialTab?: 'profile' | 'documents' | 'stalls',
    ) => void;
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
            key: 'review',
            label: 'Proceed to Review',
            icon: ArrowRight,
            onClick: (vendor) => {
                handleApprovalWithLoiCheck(
                    vendor,
                    true,
                    showLoiDialog,
                    proceedWithApproval,
                );
            },
            className:
                'text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-950 font-semibold',
            show: (vendor) => {
                const s = (
                    vendor.vendor?.approval_status ||
                    vendor.approval_status ||
                    'pending'
                ).toLowerCase();
                return (
                    s === 'pending' ||
                    s === 'pending_profile_review' ||
                    s === 'pending_loi_review'
                );
            },
        },
        {
            key: 'view',
            label: 'View Profile',
            icon: Eye,
            onClick: (vendor) => handleViewVendor(vendor),
            className:
                'text-blue-500 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-950',
            show: (vendor) => {
                const s = (
                    vendor.vendor?.approval_status ||
                    vendor.approval_status ||
                    'pending'
                ).toLowerCase();
                return !(
                    s === 'pending' ||
                    s === 'pending_profile_review' ||
                    s === 'pending_loi_review'
                );
            },
        },
        {
            key: 'revoke',
            label: 'Revoke Approval',
            icon: AlertTriangle,
            onClick: (vendor) => {
                proceedWithApproval(vendor, false);
            },
            className:
                'text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950 font-semibold',
            show: (vendor) => {
                const s = (
                    vendor.vendor?.approval_status ||
                    vendor.approval_status ||
                    'pending'
                ).toLowerCase();
                return s === 'approved';
            },
        },
    ];

    const renderApprovalBadge = (vendor: vendor) => {
        const rawStatus = (
            vendor.vendor?.approval_status ||
            vendor.approval_status ||
            'pending'
        ).toLowerCase();

        const cfg = {
            approved: {
                icon: (
                    <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                ),
                label: 'Approved',
                className:
                    'border-emerald-200 dark:border-emerald-800/50 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300',
                tooltip: 'Vendor is approved and operational in market records',
            },
            pending_loi_review: {
                icon: (
                    <FileText className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                ),
                label: 'Step 2: Review LOI',
                className:
                    'border-blue-200 dark:border-blue-800/50 bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300',
                tooltip:
                    'Profile approved. Awaiting Letter of Intent verification',
            },
            loi_revision_required: {
                icon: (
                    <RotateCcw className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                ),
                label: 'LOI Revision Required',
                className:
                    'border-amber-300 dark:border-amber-800/60 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300',
                tooltip:
                    'Vendor notified to upload a corrected Letter of Intent',
            },
            profile_changes_required: {
                icon: (
                    <Clock className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                ),
                label: 'Profile Changes Required',
                className:
                    'border-amber-300 dark:border-amber-800/60 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300',
                tooltip: 'Vendor notified to update their profile information',
            },
            needs_in_person_visit: {
                icon: (
                    <AlertTriangle className="w-3 h-3 text-rose-600 dark:text-rose-400" />
                ),
                label: 'Visit Required',
                className:
                    'border-rose-300 dark:border-rose-800/60 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300',
                tooltip:
                    'Reached 3 LOI revision attempts. In-person visit required.',
            },
            rejected: {
                icon: (
                    <RotateCcw className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                ),
                label: 'Revision Required',
                className:
                    'border-amber-300 dark:border-amber-800/60 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300',
                tooltip: 'Document revision requested from vendor',
            },
            pending_profile_review: {
                icon: (
                    <Clock className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                ),
                label: 'Step 1: Profile Review',
                className:
                    'border-amber-200 dark:border-amber-800/50 bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300',
                tooltip: 'New applicant awaiting personal profile review',
            },
            pending: {
                icon: (
                    <Clock className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                ),
                label: 'Pending Review',
                className:
                    'border-amber-200 dark:border-amber-800/50 bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300',
                tooltip: 'Awaiting supervisor evaluation',
            },
        }[rawStatus] ?? {
            icon: (
                <Clock className="w-3 h-3 text-amber-600 dark:text-amber-400" />
            ),
            label: rawStatus,
            className: 'border-slate-200 bg-slate-50 text-slate-700',
            tooltip: rawStatus,
        };

        return (
            <div className="flex items-center justify-center">
                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Badge
                                variant="outline"
                                className={`font-semibold text-xs px-2.5 py-0.5 gap-1 shrink-0 cursor-default ${cfg.className}`}
                            >
                                {cfg.icon}
                                <span>{cfg.label}</span>
                            </Badge>
                        </TooltipTrigger>
                        <TooltipContent side="top">
                            {cfg.tooltip}
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>
            </div>
        );
    };

    // Define mobile table status fields
    const mobileStatusFields: MobileTableStatus<vendor>[] = [
        {
            key: 'approval_status',
            label: 'Approval Status',
            renderValue: (_, vendor) => renderApprovalBadge(vendor),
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
            accessorKey: 'approval_status',
            header: () => <div className="text-center">Approval Status</div>,
            cell: ({ row }) => renderApprovalBadge(row.original),
        },
        {
            id: 'actions',
            header: () => <div className="text-center">Actions</div>,
            cell: ({ row }) => {
                const vendor = row.original;
                const rawStatus = (
                    vendor.vendor?.approval_status ||
                    vendor.approval_status ||
                    'pending'
                ).toLowerCase();
                const isApproved = rawStatus === 'approved';
                const isInactive =
                    vendor.vendor?.account_status === 'inactive' ||
                    vendor.vendor?.account_status === 'archived';
                const isDisabled = isInactive;

                const needsReview =
                    rawStatus === 'pending' ||
                    rawStatus === 'pending_profile_review' ||
                    rawStatus === 'pending_loi_review';

                return (
                    <div
                        className="flex justify-center items-center gap-1.5"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {needsReview ? (
                            <Button
                                type="button"
                                size="sm"
                                disabled={isDisabled}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleApprovalWithLoiCheck(
                                        vendor,
                                        true,
                                        showLoiDialog,
                                        proceedWithApproval,
                                    );
                                }}
                                className="h-7 px-2.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xs gap-1.5 cursor-pointer disabled:cursor-not-allowed transition-all active:scale-95"
                            >
                                <span>Proceed to Review</span>
                                <ArrowRight className="h-3.5 w-3.5" />
                            </Button>
                        ) : (
                            <>
                                {isApproved && (
                                    <TooltipProvider>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="outline"
                                                    disabled={isDisabled}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        proceedWithApproval(
                                                            vendor,
                                                            false,
                                                        );
                                                    }}
                                                    className="group h-7 px-2.5 text-xs font-semibold inline-flex items-center gap-1.5 rounded-lg border-rose-200/80 bg-rose-50/70 text-rose-700 hover:bg-rose-100 hover:border-rose-300 hover:text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300 dark:hover:bg-rose-900/50 shadow-2xs transition-all active:scale-95 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:ring-2 focus-visible:ring-rose-500/20"
                                                >
                                                    <AlertTriangle className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400 shrink-0 transition-transform group-hover:scale-110" />
                                                    <span>Revoke</span>
                                                </Button>
                                            </TooltipTrigger>
                                            <TooltipContent side="top">
                                                Revoke vendor approval
                                            </TooltipContent>
                                        </Tooltip>
                                    </TooltipProvider>
                                )}

                                {/* View Details Button */}
                                <TooltipProvider>
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                aria-label={`View vendor profile for ${vendor.vendor_name || 'vendor'}`}
                                                className="h-7 w-7 md:h-8 md:w-8 rounded-lg text-slate-600 dark:text-slate-300 hover:text-blue-600 hover:bg-blue-50 dark:hover:text-blue-300 dark:hover:bg-blue-950/50 transition-all cursor-pointer active:scale-95"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleViewVendor(vendor);
                                                }}
                                            >
                                                <Eye className="h-3.5 w-3.5 md:h-4 md:w-4" />
                                            </Button>
                                        </TooltipTrigger>
                                        <TooltipContent side="top">
                                            View Vendor Profile & Details
                                        </TooltipContent>
                                    </Tooltip>
                                </TooltipProvider>
                            </>
                        )}
                    </div>
                );
            },
        },
    ];

    const handleRowClick = (vendor: vendor) => {
        const s = (
            vendor.vendor?.approval_status ||
            vendor.approval_status ||
            'pending'
        ).toLowerCase();
        const needsReview =
            s === 'pending' ||
            s === 'pending_profile_review' ||
            s === 'pending_loi_review';

        if (needsReview) {
            handleApprovalWithLoiCheck(
                vendor,
                true,
                showLoiDialog,
                proceedWithApproval,
            );
        } else {
            handleViewVendor(vendor);
        }
    };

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
                    onRowClick={handleRowClick}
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
                onRowClick={handleRowClick}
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
                onSuccess={onUpdateVendors}
            />
        </div>
    );
};

export default VendorTableList;
