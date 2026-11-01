import type { ColumnDef } from '@tanstack/react-table';
import { AlertTriangle, Check, Clock, Eye, Loader2, X, XCircle } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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

    const mobileFields: MobileTableField<RentalApplication>[] = [
        {
            key: 'stall',
            label: 'Stall',
            render: (_value, app) => {
                if (app.stall?.stall_number) {
                    return (
                        <div>
                            <div className="font-medium text-xs sm:text-sm">
                                {formatStallDisplay(
                                    app.stall.stall_number,
                                    app.stall.section_name || app.stall.section,
                                )}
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
            render: (value) => (
                <span className="text-xs text-slate-700 dark:text-slate-300">
                    {formatFilipinoTime(String(value))}
                </span>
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
            renderValue: (_, app) => {
                const isProcessing = processingApplicationIds.includes(
                    app.application_id,
                );
                const isApproved = app.application_status === 'approved';
                const hasConflict = Boolean(
                    app.has_conflict || app.scheduled_raffle_at,
                );
                const isStallBlocked = Boolean(
                    app.stall_blocked && !isApproved,
                );
                const isDisabled =
                    app.application_status === 'under_review' ||
                    app.application_status === 'draft' ||
                    app.application_status === 'rejected' ||
                    app.application_status === 'cancelled' ||
                    hasConflict ||
                    isStallBlocked ||
                    isProcessing;

                if (isApproved) {
                    return (
                        <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                            <Badge
                                variant="outline"
                                className="border-emerald-200 dark:border-emerald-800/50 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 font-semibold text-xs px-2 py-0.5 gap-1"
                            >
                                <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                                Approved
                            </Badge>
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                disabled={isProcessing}
                                onClick={() => showConfirmationDialog(app, false)}
                                className="group h-6 px-2 text-[11px] font-semibold inline-flex items-center gap-1 rounded-md border-rose-200/80 bg-rose-50/70 text-rose-700 hover:bg-rose-100 hover:border-rose-300 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300 dark:hover:bg-rose-900/50 shadow-2xs transition-all active:scale-95 cursor-pointer disabled:opacity-50"
                            >
                                <AlertTriangle className="w-3 h-3 text-rose-600 dark:text-rose-400 shrink-0" />
                                <span>Revoke</span>
                            </Button>
                        </div>
                    );
                }

                if (app.application_status === 'pending') {
                    return (
                        <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                            <Badge
                                variant="outline"
                                className="border-amber-200 dark:border-amber-800/50 bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 font-semibold text-xs px-2 py-0.5 gap-1 shrink-0"
                            >
                                <Clock className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                                Pending
                            </Badge>
                            <Button
                                type="button"
                                size="sm"
                                disabled={isDisabled}
                                onClick={() => showConfirmationDialog(app, true)}
                                className="h-6 px-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer disabled:cursor-not-allowed"
                            >
                                {isProcessing && <Loader2 className="h-3 w-3 animate-spin mr-1" />}
                                Approve
                            </Button>
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                disabled={isDisabled || isProcessing}
                                onClick={() => handleRejectApplication(app)}
                                className="h-6 px-1.5 text-xs text-rose-600 border-rose-200 hover:bg-rose-50 dark:border-rose-900/50 dark:text-rose-400 cursor-pointer disabled:cursor-not-allowed"
                            >
                                Reject
                            </Button>
                        </div>
                    );
                }

                return (
                    <Badge variant="outline" className="text-xs capitalize font-medium">
                        {app.application_status.replace('_', ' ')}
                    </Badge>
                );
            },
        },
    ];

    const columns: ColumnDef<RentalApplication>[] = [
        {
            accessorKey: 'applicant',
            header: 'Applicant',
            meta: {
                className: 'px-3 sm:px-4 py-2.5 sm:py-3',
            },
            cell: ({ row }) => {
                const app = row.original;
                return (
                    <div className="flex flex-col leading-tight text-left min-w-0 py-1">
                        <div className="flex items-center gap-1.5 sm:gap-2">
                            <span className="font-bold text-xs sm:text-sm text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate max-w-[140px] sm:max-w-[180px] md:max-w-[220px] lg:max-w-[280px]">
                                {app.vendor?.first_name || ''}{' '}
                                {app.vendor?.last_name || ''}
                            </span>
                            <span className="text-[9px] sm:text-[10px] font-mono font-medium px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 group-hover:bg-white dark:group-hover:bg-zinc-800 group-hover:border-blue-200 dark:group-hover:border-blue-800 transition-colors">
                                #APP-
                                {String(app.application_id).padStart(4, '0')}
                            </span>
                        </div>

                        <span className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 truncate max-w-[140px] sm:max-w-[180px] md:max-w-[220px] lg:max-w-[280px] mt-0.5">
                            {app.vendor?.email ||
                                app.vendor?.contact_number ||
                                'No contact info'}
                        </span>
                    </div>
                );
            },
        },
        {
            accessorKey: 'stall_number',
            header: 'Stall',
            meta: {
                className:
                    'w-[160px] sm:w-[180px] px-3 sm:px-4 py-2.5 sm:py-3 text-center',
            },
            cell: ({ row }) => {
                const app = row.original;

                return app.stall?.stall_number ? (
                    <div className="flex flex-col items-center justify-center text-center gap-1 py-1">
                        <span className="inline-flex items-center justify-center px-2 sm:px-2.5 py-0.5 rounded-md text-[11px] sm:text-xs font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border border-indigo-200/50 dark:border-indigo-800/40 shadow-2xs whitespace-nowrap">
                            {formatStallDisplay(
                                app.stall.stall_number,
                                app.stall.section_name || app.stall.section,
                            )}
                        </span>

                        <span className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[120px] sm:max-w-[140px]">
                            {getEstablishmentDisplay(
                                app.stall?.establishment || '',
                            )}
                        </span>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center text-center gap-1 py-1">
                        <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md text-[11px] sm:text-xs font-medium bg-red-100 text-red-500 dark:bg-slate-800 dark:text-slate-400 whitespace-nowrap">
                            Unassigned
                        </span>
                        {app.stall?.establishment && (
                            <span className="text-[10px] sm:text-[11px] text-slate-400 dark:text-slate-500 truncate max-w-[120px] sm:max-w-[140px]">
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
            accessorKey: 'quick_approve',
            header: 'Approval Status',
            meta: {
                className:
                    'w-[240px] sm:w-[260px] px-2 sm:px-3 py-2.5 sm:py-3 text-center',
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
                const isStallBlocked = Boolean(
                    app.stall_blocked && !isApproved,
                );
                const isDisabled =
                    isUnderReview ||
                    isRejected ||
                    isCancelled ||
                    hasConflict ||
                    isStallBlocked ||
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
                } else if (isStallBlocked) {
                    pillClass =
                        'bg-amber-50/80 dark:bg-amber-950/30 border-amber-300 dark:border-amber-700/60 opacity-80';
                    textClass = 'text-amber-800 dark:text-amber-300';
                    label = 'Stall Held';
                } else if (isUnderReview) {
                    pillClass =
                        'bg-blue-50/80 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800/50 opacity-70';
                    textClass = 'text-blue-700 dark:text-blue-300';
                    label = 'In Review';
                }

                if (isApproved) {
                    return (
                        <div
                            className="flex items-center justify-center gap-1.5 py-1"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <Badge
                                variant="outline"
                                className="border-emerald-200 dark:border-emerald-800/50 bg-emerald-50/80 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 font-semibold text-xs px-2.5 py-0.5 gap-1"
                            >
                                <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                                Approved
                            </Badge>
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                disabled={isProcessing}
                                onClick={() => showConfirmationDialog(app, false)}
                                className="group h-7 px-2.5 text-xs font-semibold inline-flex items-center gap-1.5 rounded-lg border-rose-200/80 bg-rose-50/70 text-rose-700 hover:bg-rose-100 hover:border-rose-300 hover:text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300 dark:hover:bg-rose-900/50 shadow-2xs transition-all active:scale-95 cursor-pointer disabled:opacity-50"
                                title="Revoke Approval"
                            >
                                <AlertTriangle className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400 shrink-0 transition-transform group-hover:scale-110" />
                                <span>Revoke</span>
                            </Button>
                        </div>
                    );
                }

                if (app.application_status === 'pending') {
                    return (
                        <div
                            className="flex items-center justify-center gap-1.5 py-1"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <Badge
                                variant="outline"
                                className="border-amber-200 dark:border-amber-800/50 bg-amber-50/80 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 font-semibold text-xs px-2 py-0.5 gap-1 shrink-0"
                            >
                                <Clock className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                                Pending
                            </Badge>

                            <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <span>
                                            <Button
                                                type="button"
                                                size="sm"
                                                disabled={isDisabled}
                                                onClick={() =>
                                                    showConfirmationDialog(
                                                        app,
                                                        true,
                                                    )
                                                }
                                                className="h-7 px-2.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xs gap-1 cursor-pointer disabled:cursor-not-allowed"
                                            >
                                                {isProcessing ? (
                                                    <Loader2 className="h-3 w-3 animate-spin" />
                                                ) : (
                                                    <Check className="h-3.5 w-3.5" />
                                                )}
                                                {hasConflict
                                                    ? 'Raffle Req.'
                                                    : isStallBlocked
                                                      ? 'Stall Held'
                                                      : 'Approve'}
                                            </Button>
                                        </span>
                                    </TooltipTrigger>
                                    {(hasConflict || isStallBlocked) && (
                                        <TooltipContent side="top">
                                            {hasConflict
                                                ? 'Conflicting application - Must be resolved via raffle'
                                                : app.stall_blocked_reason ||
                                                  'Stall is currently held by another vendor'}
                                        </TooltipContent>
                                    )}
                                </Tooltip>
                            </TooltipProvider>

                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                disabled={isDisabled || isProcessing}
                                onClick={() => handleRejectApplication(app)}
                                className="h-7 px-2 text-xs font-semibold text-rose-600 border-rose-200 hover:bg-rose-50 hover:text-rose-700 dark:border-rose-900/50 dark:text-rose-400 dark:hover:bg-rose-950/30 gap-1 cursor-pointer disabled:cursor-not-allowed"
                                title="Reject application"
                            >
                                <X className="h-3.5 w-3.5" />
                                Reject
                            </Button>
                        </div>
                    );
                }

                return (
                    <div className="flex items-center justify-center py-1">
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Badge
                                        variant="outline"
                                        className={`text-xs font-semibold px-2.5 py-0.5 ${pillClass} ${textClass}`}
                                    >
                                        {label}
                                    </Badge>
                                </TooltipTrigger>
                                {(app.rejection_reason ||
                                    isCancelled ||
                                    isRejected) && (
                                    <TooltipContent side="top">
                                        {app.rejection_reason || label}
                                    </TooltipContent>
                                )}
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
                className:
                    'w-[140px] sm:w-[160px] px-3 sm:px-4 py-2.5 sm:py-3 text-center',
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
                    <div className="flex flex-col items-center justify-center leading-tight py-1 min-w-[75px]">
                        <span className="text-[11px] sm:text-xs font-semibold text-slate-700 dark:text-slate-200">
                            {dateStr}
                        </span>
                        <span className="text-[10px] sm:text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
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
                className:
                    'w-[90px] sm:w-[100px] px-3 sm:px-4 py-2.5 sm:py-3 text-center',
            },
            cell: ({ row }) => {
                const app = row.original;

                return (
                    <TooltipProvider>
                        <div className="flex justify-center items-center gap-1 sm:gap-1.5 py-1">
                            {/* View Details Button */}
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        aria-label={`View application details for ${app.vendor?.first_name || ''} ${app.vendor?.last_name || ''}`}
                                        className="h-8 w-8 rounded-lg text-slate-600 dark:text-slate-300 hover:text-blue-600 hover:bg-blue-50 dark:hover:text-blue-300 dark:hover:bg-blue-950/50 transition-all duration-150 cursor-pointer active:scale-95"
                                        onClick={() =>
                                            handleViewApplication(app)
                                        }
                                    >
                                        <Eye className="h-4 w-4" />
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
                                            aria-label={`Reject application for ${app.vendor?.first_name || ''} ${app.vendor?.last_name || ''}`}
                                            className="h-8 w-8 rounded-lg text-slate-500 dark:text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:text-rose-400 dark:hover:bg-rose-950/50 transition-all duration-150 cursor-pointer active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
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
                                            <XCircle className="h-4 w-4 text-rose-500" />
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
        <div className="space-y-3 sm:space-y-4 pb-2 sm:pb-3">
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
                    enableRowSelection={false}
                    onRowClick={handleViewApplication}
                    emptyMessage="No rental applications found"
                />
            </div>

            {/* Mobile Card View */}
            <MobileViewTable<RentalApplication>
                data={applications}
                enableSelection={false}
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
                        ? `${formatStallDisplay(app.stall.stall_number, app.stall.section_name || app.stall.section)} • ${getEstablishmentDisplay(app.stall.establishment || '')}`
                        : 'No stall assigned'
                }
                onRowClick={handleViewApplication}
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
