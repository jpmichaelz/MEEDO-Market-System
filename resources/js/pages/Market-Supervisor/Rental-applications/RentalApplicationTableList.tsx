import type { ColumnDef } from '@tanstack/react-table';
import {
    AlertCircle,
    Eye,
    Loader2,
    MessageSquareText,
    XCircle,
} from 'lucide-react';
import React from 'react';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { DataTable } from '@/components/ui/data-table';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
import { formatFilipinoTime } from '../Manage-vendors/Utils';
import { ApproveConfirmationDialog } from './Dialog/ApproveConfirmation';
import { StallAlreadyOccupiedDialog } from './Dialog/StallAlreadyOccupiedDialog';
import { useApproveConfirmation } from './Handler/ApproveConfirmation';

import {
    StallConflictSection,
    type ConflictGroup,
} from './StallConflictSection';
import type { RentalApplication } from './types';

interface RentalApplicationTableListProps {
    applications: RentalApplication[];
    conflictGroups?: ConflictGroup[];
    processingApplicationIds?: number[];
    loading?: boolean;
    handleViewApplication: (application: RentalApplication) => void;
    handleToggleApproval: (
        application: RentalApplication,
        checked: boolean,
    ) => void;
    handleRejectApplication: (application: RentalApplication) => void;
}

export default function RentalApplicationTableList({
    applications,
    conflictGroups,
    processingApplicationIds = [],
    loading = false,
    handleViewApplication,
    handleToggleApproval,
    handleRejectApplication,
}: RentalApplicationTableListProps) {
    // Approval confirmation hook
    const {
        isDialogOpen,
        pendingApplication,
        isApproving,
        pendingNotes,
        setIsDialogOpen,
        isOccupiedDialogOpen,
        occupiedApplication,
        setIsOccupiedDialogOpen,
        showConfirmationDialog,
        handleDialogConfirm,
    } = useApproveConfirmation({
        onToggleApproval: handleToggleApproval,
    });

    const [mobileSelectedApplications, setMobileSelectedApplications] =
        React.useState<Set<string | number>>(new Set());

    const getInitials = (first: string, last: string) => {
        const firstInitial = first?.[0] || '';
        const lastInitial = last?.[0] || '';
        return `${firstInitial}${lastInitial}`.toUpperCase();
    };

    const getEstablishmentDisplay = (establishment: string) => {
        const establishmentMap: Record<string, string> = {
            bus_terminal: 'Bus Terminal',
            public_market: 'Public Market',
            public_gymnasium: 'Public Gymnasium',
            lambago_cafe_barangay_6: 'Lambago Cafe (Brgy 6)',
            lambago_cafe_barangay_3: 'Lambago Cafe (Brgy 3)',
            memory_square: 'Memory Square',
        };
        return establishmentMap[establishment] || establishment;
    };

    const mobileFields: MobileTableField<RentalApplication>[] = [
        {
            key: 'stall',
            label: 'Stall',
            render: (_value, app) => {
                if (app.stall?.stall_number) {
                    return (
                        <div>
                            <div className="font-medium text-xs sm:text-sm">
                                Stall #{app.stall.stall_number}
                            </div>
                            <div className="text-[11px] sm:text-xs text-muted-foreground">
                                {getEstablishmentDisplay(
                                    app.stall.establishment || '',
                                )}
                            </div>
                        </div>
                    );
                }
                return 'Unassigned';
            },
        },
        {
            key: 'submitted_at',
            label: 'Submitted',
            render: (value, app) => (
                <div className="flex flex-col items-start gap-1">
                    <span>{formatFilipinoTime(String(value))}</span>
                    {app.rejection_reason &&
                        (app.application_status === 'rejected' ||
                            app.application_status === 'cancelled') &&
                        (() => {
                            const reasonLower = (
                                app.rejection_reason || ''
                            ).toLowerCase();
                            const isUnselected =
                                reasonLower.includes(
                                    'another applicant was selected',
                                ) || reasonLower.includes('not selected');
                            const isRaffle = reasonLower.includes('raffle');
                            const isRevoked =
                                app.application_status === 'cancelled' &&
                                !isUnselected &&
                                !isRaffle;

                            const buttonLabel = isRaffle
                                ? 'Raffle Result'
                                : isUnselected
                                  ? 'Selection Outcome'
                                  : isRevoked
                                    ? 'View Revocation'
                                    : 'View Reason';

                            const dialogTitle = isRaffle
                                ? 'Raffle Draw Outcome'
                                : isUnselected
                                  ? 'Stall Selection Outcome'
                                  : isRevoked
                                    ? 'Reason for Revocation'
                                    : 'Reason for Rejection';

                            return (
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <button
                                            type="button"
                                            onClick={(e) => e.stopPropagation()}
                                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-50 hover:bg-rose-100/90 dark:bg-rose-950/40 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 border border-rose-200/90 dark:border-rose-900/60 transition-all duration-150 shadow-2xs hover:shadow-xs cursor-pointer group"
                                        >
                                            <MessageSquareText className="w-3 h-3 text-rose-600 dark:text-rose-400 group-hover:scale-110 transition-transform shrink-0" />
                                            <span>{buttonLabel}</span>
                                        </button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent
                                        align="start"
                                        side="top"
                                        sideOffset={6}
                                        className="w-72 sm:w-80 p-3.5 bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/60 shadow-xl rounded-xl z-50 text-slate-800 dark:text-slate-100"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        <div className="flex items-start gap-2.5">
                                            <div className="w-7 h-7 rounded-lg bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 mt-0.5">
                                                <AlertCircle className="w-4 h-4" />
                                            </div>
                                            <div className="flex-1 min-w-0 text-left">
                                                <h4 className="text-xs font-bold text-rose-900 dark:text-rose-200 leading-tight">
                                                    {dialogTitle}
                                                </h4>
                                                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                                                    {app.rejection_reason}
                                                </p>
                                            </div>
                                        </div>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            );
                        })()}
                </div>
            ),
        },
    ];

    const mobileActions: MobileTableAction<RentalApplication>[] = [
        {
            key: 'view',
            label: 'View',
            icon: Eye,
            onClick: (app) => handleViewApplication(app),
            className:
                'text-blue-500 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-950',
        },
        {
            key: 'reject',
            label: 'Reject',
            icon: XCircle,
            onClick: (app) => handleRejectApplication(app),
            className:
                'text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950',
            show: (app) =>
                app.application_status !== 'rejected' &&
                app.application_status !== 'approved' &&
                app.application_status !== 'cancelled' &&
                app.application_status !== 'under_review',
        },
    ];

    const mobileStatusFields: MobileTableStatus<RentalApplication>[] = [
        {
            key: 'application_status',
            label: 'Status',
            type: 'badge',
            renderValue: (_value, app) => {
                const isApproved = app.application_status === 'approved';
                const isRejected = app.application_status === 'rejected';
                const isCancelled = app.application_status === 'cancelled';
                const reasonLower = (app.rejection_reason || '').toLowerCase();
                const isRaffleLost =
                    isCancelled && reasonLower.includes('raffle');
                const isUnselected =
                    isCancelled &&
                    (reasonLower.includes('another applicant was selected') ||
                        reasonLower.includes('not selected'));
                const isRevoked =
                    isCancelled &&
                    !isUnselected &&
                    !isRaffleLost &&
                    Boolean(app.rejection_reason);

                let textColor = 'text-amber-600 dark:text-amber-400';
                let labelText = app.application_status
                    ? app.application_status.replace('_', ' ')
                    : 'Pending';

                if (isApproved) {
                    textColor = 'text-emerald-600 dark:text-emerald-400';
                    labelText = 'Approved';
                } else if (isRejected) {
                    textColor = 'text-rose-600 dark:text-rose-400';
                    labelText = 'Rejected';
                } else if (isRaffleLost) {
                    textColor = 'text-purple-600 dark:text-purple-400';
                    labelText = 'Lost Raffle';
                } else if (isUnselected) {
                    textColor = 'text-slate-600 dark:text-slate-400';
                    labelText = 'Unselected';
                } else if (isRevoked) {
                    textColor = 'text-rose-600 dark:text-rose-400';
                    labelText = 'Revoked';
                } else if (isCancelled) {
                    textColor = 'text-slate-600 dark:text-slate-400';
                    labelText = 'Cancelled';
                }

                return (
                    <span className={`text-xs font-medium ${textColor}`}>
                        {labelText}
                    </span>
                );
            },
        },
        {
            key: 'quick_approve',
            label: 'Approval',
            type: 'switch',
            isDisabled: (app) =>
                app.application_status === 'under_review' ||
                app.application_status === 'draft' ||
                app.application_status === 'rejected' ||
                app.application_status === 'cancelled' ||
                Boolean(app.has_conflict || app.scheduled_raffle_at) ||
                processingApplicationIds.includes(app.application_id),
            onToggle: (app, checked) => {
                showConfirmationDialog(app, checked);
            },
        },
    ];

    const columns: ColumnDef<RentalApplication>[] = [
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
            accessorKey: 'applicant',
            header: 'Applicant',
            cell: ({ row }) => {
                const app = row.original;
                return (
                    <div className="flex items-center gap-1.5 sm:gap-2 md:gap-2.5 py-0.5">
                        <div className="relative flex-shrink-0">
                            <Avatar className="h-6.5 w-6.5 sm:h-7 sm:w-7 md:h-7.5 md:w-7.5 lg:h-8 lg:w-8 border border-white shadow-xs ring-1 ring-slate-200 dark:ring-slate-700 dark:border-slate-900 transition-all duration-200 group-hover:scale-105 group-hover:ring-2 group-hover:ring-blue-500/40">
                                <AvatarFallback className="bg-gradient-to-br from-indigo-500 via-blue-600 to-indigo-700 text-white text-[9px] sm:text-[10px] md:text-xs font-semibold">
                                    {getInitials(
                                        app.vendor?.first_name || '',
                                        app.vendor?.last_name || '',
                                    )}
                                </AvatarFallback>
                            </Avatar>

                            <span
                                className={`absolute bottom-0 right-0 w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full border border-white dark:border-slate-900 ${
                                    app.application_status === 'approved'
                                        ? 'bg-emerald-500'
                                        : app.application_status === 'rejected'
                                          ? 'bg-rose-500'
                                          : 'bg-amber-500'
                                }`}
                            ></span>
                        </div>

                        <div className="flex flex-col leading-tight text-left min-w-0">
                            <div className="flex items-center gap-1 sm:gap-1.5">
                                <span className="font-bold text-[11px] sm:text-xs md:text-xs lg:text-[13px] text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate max-w-[90px] sm:max-w-[120px] md:max-w-[140px] lg:max-w-[180px]">
                                    {app.vendor?.first_name || ''}{' '}
                                    {app.vendor?.last_name || ''}
                                </span>
                                <span className="text-[8px] sm:text-[9px] font-mono font-medium px-1 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 group-hover:bg-white dark:group-hover:bg-zinc-800 group-hover:border-blue-200 dark:group-hover:border-blue-800 transition-colors">
                                    #APP-
                                    {String(app.application_id).padStart(
                                        4,
                                        '0',
                                    )}
                                </span>
                            </div>

                            <span className="text-[9px] sm:text-[10px] md:text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[100px] sm:max-w-[130px] md:max-w-[150px] lg:max-w-[190px]">
                                {app.vendor?.email ||
                                    app.vendor?.contact_number ||
                                    'No contact info'}
                            </span>
                        </div>
                    </div>
                );
            },
        },
        {
            accessorKey: 'stall_number',
            header: 'Stall',
            cell: ({ row }) => {
                const app = row.original;

                return app.stall?.stall_number ? (
                    <div className="flex flex-col items-center justify-center text-center gap-0.5">
                        <span className="inline-flex items-center justify-center px-1.5 sm:px-2 py-0.5 rounded-md text-[10px] sm:text-[11px] font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border border-indigo-200/50 dark:border-indigo-800/40 shadow-2xs whitespace-nowrap">
                            Stall #{app.stall.stall_number}
                        </span>

                        <span className="text-[9px] sm:text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-[90px] sm:max-w-[110px]">
                            {getEstablishmentDisplay(
                                app.stall?.establishment || '',
                            )}
                        </span>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center text-center gap-0.5">
                        <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded-md text-[10px] sm:text-[11px] font-medium bg-red-100 text-red-500 dark:bg-slate-800 dark:text-slate-400 whitespace-nowrap">
                            Unassigned
                        </span>
                        {app.stall?.establishment && (
                            <span className="text-[9px] sm:text-[10px] text-slate-400 dark:text-slate-500 truncate max-w-[90px] sm:max-w-[110px]">
                                {getEstablishmentDisplay(
                                    app.stall.establishment,
                                )}
                            </span>
                        )}
                    </div>
                );
            },
        },
        {
            accessorKey: 'application_status',
            header: 'Status',
            cell: ({ row }) => {
                const app = row.original;
                const status = app.application_status || 'pending';
                const isApproved = status === 'approved';
                const isPending = status === 'pending';
                const isUnderReview =
                    status === 'under_review' || status === 'draft';
                const isRejected = status === 'rejected';
                const isCancelled = status === 'cancelled';
                const isRaffleLost =
                    isCancelled &&
                    app.rejection_reason?.toLowerCase().includes('raffle');

                let badgeClass =
                    'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800/50 dark:text-slate-400 dark:border-slate-700';
                let dotClass = 'bg-slate-400';
                let label = status.replace('_', ' ');

                if (isApproved) {
                    badgeClass =
                        'bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60';
                    dotClass = 'bg-emerald-500 animate-pulse';
                    label = 'Approved';
                } else if (isPending) {
                    badgeClass =
                        'bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60';
                    dotClass = 'bg-amber-500 animate-pulse';
                    label = 'Pending';
                } else if (isUnderReview) {
                    badgeClass =
                        'bg-blue-50 text-blue-700 border-blue-200/80 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800/60';
                    dotClass = 'bg-blue-500';
                    label = 'Review';
                } else if (isRejected) {
                    badgeClass =
                        'bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60';
                    dotClass = 'bg-rose-500';
                    label = 'Rejected';
                } else if (isCancelled) {
                    const reasonLower = (
                        app.rejection_reason || ''
                    ).toLowerCase();
                    const isUnselected =
                        reasonLower.includes(
                            'another applicant was selected',
                        ) || reasonLower.includes('not selected');
                    const isRevoked =
                        !isUnselected &&
                        !isRaffleLost &&
                        Boolean(app.rejection_reason);

                    if (isRaffleLost) {
                        badgeClass =
                            'bg-purple-50 text-purple-700 border-purple-200/80 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-800/60';
                        dotClass = 'bg-purple-500';
                        label = 'Lost Raffle';
                    } else if (isUnselected) {
                        badgeClass =
                            'bg-slate-100 text-slate-700 border-slate-300/80 dark:bg-slate-900/60 dark:text-slate-300 dark:border-slate-800';
                        dotClass = 'bg-slate-400';
                        label = 'Unselected';
                    } else if (isRevoked) {
                        badgeClass =
                            'bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60';
                        dotClass = 'bg-rose-500';
                        label = 'Revoked';
                    } else {
                        badgeClass =
                            'bg-slate-100 text-slate-700 border-slate-300/80 dark:bg-slate-900/60 dark:text-slate-400 dark:border-slate-800';
                        dotClass = 'bg-slate-400';
                        label = 'Cancelled';
                    }
                }

                return (
                    <div className="flex flex-col items-center justify-center gap-1">
                        <Badge
                            variant="outline"
                            className={`px-1.5 sm:px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-medium border capitalize transition-all duration-200 shadow-2xs ${badgeClass}`}
                        >
                            <span className="flex items-center gap-1">
                                <span
                                    className={`w-1.5 h-1.5 rounded-full ${dotClass}`}
                                />
                                {label}
                            </span>
                        </Badge>

                        {app.rejection_reason &&
                            (app.application_status === 'rejected' ||
                                app.application_status === 'cancelled') &&
                            (() => {
                                const reasonLower = (
                                    app.rejection_reason || ''
                                ).toLowerCase();
                                const isUnselected =
                                    reasonLower.includes(
                                        'another applicant was selected',
                                    ) || reasonLower.includes('not selected');
                                const isRaffle = reasonLower.includes('raffle');
                                const isRevoked =
                                    app.application_status === 'cancelled' &&
                                    !isUnselected &&
                                    !isRaffle;

                                const buttonLabel = isRaffle
                                    ? 'Raffle Result'
                                    : isUnselected
                                      ? 'Selection Outcome'
                                      : isRevoked
                                        ? 'View Revocation'
                                        : 'View Reason';

                                const dialogTitle = isRaffle
                                    ? 'Raffle Draw Outcome'
                                    : isUnselected
                                      ? 'Stall Selection Outcome'
                                      : isRevoked
                                        ? 'Reason for Revocation'
                                        : 'Reason for Rejection';

                                return (
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <button
                                                type="button"
                                                onClick={(e) =>
                                                    e.stopPropagation()
                                                }
                                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-50 hover:bg-rose-100/90 dark:bg-rose-950/40 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 border border-rose-200/90 dark:border-rose-900/60 transition-all duration-150 shadow-2xs hover:shadow-xs cursor-pointer group"
                                            >
                                                <MessageSquareText className="w-3 h-3 text-rose-600 dark:text-rose-400 group-hover:scale-110 transition-transform shrink-0" />
                                                <span>{buttonLabel}</span>
                                            </button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent
                                            align="center"
                                            side="top"
                                            sideOffset={6}
                                            className="w-72 sm:w-80 p-3.5 bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/60 shadow-xl rounded-xl z-50 text-slate-800 dark:text-slate-100"
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <div className="flex items-start gap-2.5">
                                                <div className="w-7 h-7 rounded-lg bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 mt-0.5">
                                                    <AlertCircle className="w-4 h-4" />
                                                </div>
                                                <div className="flex-1 min-w-0 text-left">
                                                    <h4 className="text-xs font-bold text-rose-900 dark:text-rose-200 leading-tight">
                                                        {dialogTitle}
                                                    </h4>
                                                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                                                        {app.rejection_reason}
                                                    </p>
                                                    <div className="mt-2 pt-1.5 border-t border-slate-100 dark:border-slate-800 text-[10px] text-slate-400 dark:text-slate-500 font-mono">
                                                        App #APP-
                                                        {String(
                                                            app.application_id,
                                                        ).padStart(4, '0')}
                                                        {app.stall?.stall_number
                                                            ? ` • Stall #${app.stall.stall_number}`
                                                            : ''}
                                                    </div>
                                                </div>
                                            </div>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                );
                            })()}
                    </div>
                );
            },
        },
        {
            accessorKey: 'quick_approve',
            header: 'Quick Approve',
            meta: {
                className: 'w-[140px] px-1 py-1.5',
            },
            cell: ({ row }) => {
                const app = row.original;
                const isProcessing = processingApplicationIds.includes(
                    app.application_id,
                );
                const isApproved = app.application_status === 'approved';
                const isRejected = app.application_status === 'rejected';
                const isCancelled = app.application_status === 'cancelled';
                const isUnderReview =
                    app.application_status === 'under_review' ||
                    app.application_status === 'draft';
                const hasConflict = Boolean(
                    app.has_conflict || app.scheduled_raffle_at,
                );
                const isDisabled =
                    isUnderReview ||
                    isRejected ||
                    isCancelled ||
                    hasConflict ||
                    isProcessing;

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
                } else if (isCancelled) {
                    const reasonLower = (
                        app.rejection_reason || ''
                    ).toLowerCase();
                    const isRaffleLost = reasonLower.includes('raffle');
                    const isUnselected =
                        reasonLower.includes(
                            'another applicant was selected',
                        ) || reasonLower.includes('not selected');
                    const isRevoked =
                        !isUnselected &&
                        !isRaffleLost &&
                        Boolean(app.rejection_reason);

                    pillClass = isRevoked
                        ? 'bg-rose-50/80 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800/50 opacity-80'
                        : 'bg-slate-100/80 dark:bg-slate-900/40 border-slate-300 dark:border-slate-800 opacity-70';
                    textClass = isRevoked
                        ? 'text-rose-700 dark:text-rose-300'
                        : 'text-slate-700 dark:text-slate-400';
                    label = isRaffleLost
                        ? 'Lost Raffle'
                        : isUnselected
                          ? 'Unselected'
                          : isRevoked
                            ? 'Revoked'
                            : 'Cancelled';
                } else if (hasConflict) {
                    pillClass =
                        'bg-amber-50/80 dark:bg-amber-950/30 border-amber-300 dark:border-amber-700/60 opacity-80';
                    textClass = 'text-amber-800 dark:text-amber-300';
                    label = 'Conflict';
                } else if (isUnderReview) {
                    pillClass =
                        'bg-blue-50/80 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800/50 opacity-70';
                    textClass = 'text-blue-700 dark:text-blue-300';
                    label = 'In Review';
                }

                return (
                    <div className="flex items-center justify-center">
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <div
                                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border transition-all duration-200 ${
                                            isDisabled
                                                ? 'cursor-not-allowed opacity-75'
                                                : 'cursor-pointer'
                                        } ${pillClass}`}
                                    >
                                        {isProcessing && (
                                            <Loader2 className="h-3 w-3 animate-spin text-emerald-600 dark:text-emerald-400 shrink-0" />
                                        )}
                                        <Switch
                                            checked={isApproved}
                                            disabled={isDisabled}
                                            onCheckedChange={(
                                                checked: boolean,
                                            ) =>
                                                showConfirmationDialog(
                                                    app,
                                                    checked,
                                                )
                                            }
                                            className="data-[state=checked]:bg-emerald-600 data-[state=unchecked]:bg-amber-500 scale-75 cursor-pointer disabled:cursor-not-allowed transition-colors duration-200"
                                        />

                                        <span
                                            className={`text-[11px] font-semibold transition-colors ${textClass}`}
                                        >
                                            {isProcessing
                                                ? 'Updating...'
                                                : label}
                                        </span>
                                    </div>
                                </TooltipTrigger>
                                <TooltipContent side="top">
                                    {isProcessing
                                        ? 'Synchronizing status with server...'
                                        : isCancelled
                                          ? app.rejection_reason
                                              ? `Revoked / Cancelled: ${app.rejection_reason} (Vendor must re-apply)`
                                              : 'Cancelled / Lost in raffle - Cannot toggle approval'
                                          : isRejected
                                            ? app.rejection_reason
                                                ? `Rejected: ${app.rejection_reason}`
                                                : 'Rejected - Cannot toggle approval'
                                            : hasConflict
                                              ? 'Conflicting application - Must be resolved via raffle'
                                              : isUnderReview
                                                ? 'Application is under review'
                                                : isApproved
                                                  ? 'Click switch to revoke approval'
                                                  : 'Click switch to approve application'}
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                    </div>
                );
            },
        },
        {
            accessorKey: 'submitted_at',
            header: 'Submitted',
            meta: {
                className: 'w-[100px] px-1 py-1.5',
            },
            cell: ({ row }) => {
                const rawDate = row.getValue('submitted_at') as string;
                if (!rawDate) return <span className="text-slate-400">—</span>;

                const dateObj = new Date(rawDate);
                const dateStr = dateObj.toLocaleDateString('en-US', {
                    timeZone: 'Asia/Manila',
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                });
                const timeStr = dateObj.toLocaleTimeString('en-US', {
                    timeZone: 'Asia/Manila',
                    hour: 'numeric',
                    minute: '2-digit',
                    hour12: true,
                });

                return (
                    <div className="flex flex-col leading-tight min-w-[65px] sm:min-w-[70px]">
                        <span className="text-[10px] sm:text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                            {dateStr}
                        </span>
                        <span className="text-[9px] sm:text-[10px] font-mono text-slate-500 dark:text-slate-400">
                            {timeStr}
                        </span>
                    </div>
                );
            },
        },
        {
            id: 'actions',
            header: 'Actions',
            meta: {
                className: 'w-[75px] px-1 py-1.5',
            },
            cell: ({ row }) => {
                const app = row.original;

                return (
                    <TooltipProvider>
                        <div className="flex justify-center items-center gap-0.5">
                            {/* View Details Button */}
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-7 w-7 rounded-lg text-slate-600 dark:text-slate-300 hover:text-blue-600 hover:bg-blue-50 dark:hover:text-blue-300 dark:hover:bg-blue-950/50 transition-all duration-150 cursor-pointer active:scale-95"
                                        onClick={() =>
                                            handleViewApplication(app)
                                        }
                                    >
                                        <Eye className="h-3.5 w-3.5" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent side="top">
                                    View Application Details
                                </TooltipContent>
                            </Tooltip>

                            {/* Reject Button */}
                            {app.application_status !== 'rejected' && (
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-7 w-7 rounded-lg text-slate-500 dark:text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:text-rose-400 dark:hover:bg-rose-950/50 transition-all duration-150 cursor-pointer active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
                                            onClick={() =>
                                                handleRejectApplication(app)
                                            }
                                            disabled={
                                                app.application_status ===
                                                    'under_review' ||
                                                app.application_status ===
                                                    'approved'
                                            }
                                        >
                                            <XCircle className="h-3.5 w-3.5 text-rose-500" />
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent side="top">
                                        Reject Application
                                    </TooltipContent>
                                </Tooltip>
                            )}
                        </div>
                    </TooltipProvider>
                );
            },
        },
    ];

    return (
        <div className="space-y-3 sm:space-y-4">
            {conflictGroups && conflictGroups.length > 0 && (
                <StallConflictSection
                    conflictGroups={conflictGroups}
                    onSelectWinnerToApprove={(winner, notes) =>
                        showConfirmationDialog(winner, true, notes)
                    }
                    onViewApplication={handleViewApplication}
                />
            )}

            {/* Desktop & Tablet Table View */}
            <div className="hidden md:block">
                <DataTable
                    columns={columns}
                    data={applications}
                    loading={loading}
                    enableRowSelection={true}
                    onRowClick={handleViewApplication}
                    emptyMessage="No rental applications found"
                />
            </div>

            {/* Mobile Card View */}
            <MobileViewTable<RentalApplication>
                data={applications}
                selectedItems={mobileSelectedApplications}
                onSelectionChange={setMobileSelectedApplications}
                getId={(app) => app.application_id.toString()}
                getInitials={(firstName, lastName) => {
                    const first = firstName || '';
                    const last = lastName || '';
                    return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
                }}
                fields={mobileFields}
                actions={mobileActions}
                statusFields={mobileStatusFields}
                getItemName={(app) =>
                    `${app.vendor?.first_name || ''} ${app.vendor?.last_name || ''}`.trim()
                }
                getItemSubtitle={(app) =>
                    app.stall?.stall_number
                        ? `Stall #${app.stall.stall_number} • ${getEstablishmentDisplay(app.stall.establishment || '')}`
                        : 'No stall assigned'
                }
            />

            {/* Approval Confirmation Dialog */}
            <ApproveConfirmationDialog
                open={isDialogOpen}
                onOpenChange={setIsDialogOpen}
                application={pendingApplication}
                initialNotes={pendingNotes}
                onConfirm={(app, checked, occupancyStartDate, notes) =>
                    handleDialogConfirm(app, checked, occupancyStartDate, notes)
                }
                isApproving={isApproving}
            />

            {/* Stall Already Occupied Dialog */}
            <StallAlreadyOccupiedDialog
                open={isOccupiedDialogOpen}
                onOpenChange={setIsOccupiedDialogOpen}
                application={occupiedApplication}
            />
        </div>
    );
}
