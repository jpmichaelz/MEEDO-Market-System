import type { ColumnDef } from '@tanstack/react-table';
import { Eye, X } from 'lucide-react';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';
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

import type { RentalApplication } from './types';

import {
    StallConflictSection,
    type ConflictGroup,
} from './StallConflictSection';

interface RentalApplicationTableListProps {
    applications: RentalApplication[];
    conflictGroups?: ConflictGroup[];
    loading?: boolean;
    handleViewApplication: (application: RentalApplication) => void;
    handleToggleApproval: (
        application: RentalApplication,
        checked: boolean,
    ) => void;
    handleRejectApplication: (application: RentalApplication) => void;
}

// Bulk Actions Component
function RentalApplicationBulkActions({
    selectedRows,
}: {
    selectedRows: RentalApplication[];
    onClearSelection: () => void;
}) {
    const handleBulkApprove = () => {
        // TODO: Implement bulk approve functionality
        console.log('Bulk approve:', selectedRows);
    };

    const handleBulkReject = () => {
        // TODO: Implement bulk reject functionality
        console.log('Bulk reject:', selectedRows);
    };

    return (
        <div className="flex items-center gap-2">
            <Button
                variant="outline"
                size="sm"
                onClick={handleBulkApprove}
                className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 text-xs px-2.5 py-1 h-7.5"
            >
                Approve Selected
            </Button>
            <Button
                variant="outline"
                size="sm"
                onClick={handleBulkReject}
                className="text-red-600 hover:text-red-700 hover:bg-red-50 text-xs px-2.5 py-1 h-7.5"
            >
                Reject Selected
            </Button>
        </div>
    );
}

export default function RentalApplicationTableList({
    applications,
    conflictGroups,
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
        };
        return establishmentMap[establishment] || establishment;
    };

    const columns: ColumnDef<RentalApplication>[] = [
        {
            accessorKey: 'applicant',
            header: 'Applicant',
            cell: ({ row }) => {
                const app = row.original;
                return (
                    <div className="flex items-center gap-2 py-0.5">
                        <div className="relative flex-shrink-0">
                            <Avatar className="h-7 w-7 sm:h-8 sm:w-8 border border-white shadow-xs ring-1 ring-slate-200 dark:ring-slate-700 dark:border-slate-900 transition-all duration-200">
                                <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-500 text-white text-[10px] sm:text-xs font-semibold">
                                    {getInitials(
                                        app.vendor?.first_name || '',
                                        app.vendor?.last_name || '',
                                    )}
                                </AvatarFallback>
                            </Avatar>

                            <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-emerald-500 border border-white dark:border-slate-900"></span>
                        </div>
                        <div className="flex flex-col leading-tight min-w-0">
                            <div className="flex items-center gap-1.5">
                                <span className="font-semibold text-xs text-slate-900 dark:text-slate-100 tracking-tight truncate">
                                    {app.vendor?.first_name || ''}{' '}
                                    {app.vendor?.last_name || ''}
                                </span>
                                <span className="text-[9px] font-mono font-medium px-1 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                                    #APP-
                                    {String(app.application_id).padStart(
                                        4,
                                        '0',
                                    )}
                                </span>
                            </div>
                            <span className="text-[10px] text-muted-foreground truncate">
                                {app.vendor?.contact_number ||
                                    app.vendor?.email}
                            </span>
                        </div>
                    </div>
                );
            },
        },
        {
            accessorKey: 'stall_number',
            header: 'Stall Number',
            cell: ({ row }) => {
                const app = row.original;
                return (
                    <span className="inline-flex items-center justify-center px-2 py-0.5 rounded text-[11px] font-semibold bg-indigo-50 text-indigo-600 dark:bg-indigo-900/20 dark:text-indigo-400 w-fit">
                        {app.stall?.stall_number || 'N/A'}
                    </span>
                );
            },
        },
        {
            accessorKey: 'establishment',
            header: 'Establishment',
            cell: ({ row }) => {
                const app = row.original;
                return (
                    <div className="flex items-center gap-1.5">
                        <div
                            className={`w-1.5 h-1.5 rounded-full ${
                                app.stall?.establishment === 'bus_terminal'
                                    ? 'bg-blue-500'
                                    : app.stall?.establishment ===
                                        'public_market'
                                      ? 'bg-green-500'
                                      : app.stall?.establishment ===
                                          'public_gymnasium'
                                        ? 'bg-purple-500'
                                        : app.stall?.establishment?.startsWith(
                                                'lambago_cafe',
                                            )
                                          ? 'bg-amber-500'
                                          : 'bg-gray-400'
                            }`}
                        />
                        <span className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate">
                            {app.stall?.establishment
                                ? getEstablishmentDisplay(
                                      app.stall?.establishment,
                                  )
                                : 'N/A'}
                        </span>
                    </div>
                );
            },
        },
        {
            accessorKey: 'application_status',
            header: 'Status',
            cell: ({ row }) => {
                const app = row.original;
                return (
                    <Badge
                        className={`text-[10px] font-bold px-2 py-0.5 ${
                            app.application_status === 'approved'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900'
                                : app.application_status === 'rejected'
                                  ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-400 dark:border-red-900'
                                  : app.application_status === 'under_review'
                                    ? 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-900'
                                    : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900'
                        }`}
                        variant="outline"
                    >
                        {app.application_status || 'pending'}
                    </Badge>
                );
            },
        },
        {
            accessorKey: 'quick_approve',
            header: 'Quick Approve',
            cell: ({ row }) => {
                const app = row.original;
                return (
                    <div className="flex items-center justify-center">
                        <div className="relative group">
                            <Switch
                                checked={app.application_status === 'approved'}
                                onCheckedChange={(checked: boolean) =>
                                    showConfirmationDialog(app, checked)
                                }
                                className={`
                                    data-[state=checked]:bg-emerald-500 
                                    data-[state=unchecked]:bg-amber-500 
                                    scale-85
                                    cursor-pointer
                                    ${
                                        app.application_status === 'rejected'
                                            ? 'data-[state=unchecked]:bg-red-500 opacity-60 cursor-not-allowed'
                                            : ''
                                    }
                                `}
                                disabled={
                                    app.application_status === 'under_review' ||
                                    app.application_status === 'rejected'
                                }
                            />
                            {app.application_status === 'rejected' && (
                                <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white text-xs rounded px-2 py-1 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
                                    Rejected - Cannot approve
                                </div>
                            )}
                        </div>
                    </div>
                );
            },
        },
        {
            accessorKey: 'submitted_at',
            header: 'Submission Date',
            cell: ({ row }) => (
                <span className="text-[11px] text-slate-600 dark:text-slate-400">
                    {formatFilipinoTime(row.getValue('submitted_at'))}
                </span>
            ),
            meta: {
                className: 'hidden md:table-cell',
            },
        },
        {
            id: 'actions',
            header: 'Actions',
            cell: ({ row }) => {
                const app = row.original;
                return (
                    <TooltipProvider>
                        <div className="flex items-center justify-end gap-1">
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-7 w-7 p-0 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950"
                                        onClick={() =>
                                            handleViewApplication(app)
                                        }
                                    >
                                        <Eye className="h-3.5 w-3.5" />
                                        <span className="sr-only">
                                            View Details
                                        </span>
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent side="top">
                                    View Application
                                </TooltipContent>
                            </Tooltip>

                            {app.application_status !== 'rejected' && (
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="h-7 w-7 p-0 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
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
                                            <X className="h-3.5 w-3.5" />
                                            <span className="sr-only">
                                                Reject
                                            </span>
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
        <>
            {conflictGroups && conflictGroups.length > 0 && (
                <StallConflictSection
                    conflictGroups={conflictGroups}
                    onSelectWinnerToApprove={(winner) =>
                        showConfirmationDialog(winner, true)
                    }
                />
            )}

            <DataTable
                columns={columns}
                data={applications}
                loading={loading}
                bulkActions={(selectedRows, onClearSelection) => (
                    <RentalApplicationBulkActions
                        selectedRows={selectedRows}
                        onClearSelection={onClearSelection}
                    />
                )}
                enableRowSelection={true}
                emptyMessage="No rental applications found"
            />

            {/* Approval Confirmation Dialog */}
            <ApproveConfirmationDialog
                open={isDialogOpen}
                onOpenChange={setIsDialogOpen}
                application={pendingApplication}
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
        </>
    );
}
