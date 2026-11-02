import { FileText, Plus } from 'lucide-react';
import { useState } from 'react';

import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

import type { Application, Filters, Stall } from '../types';
import ApplicationStats from './ApplicationStats';
import DeleteConfirmation from './dialogs/DeleteConfirmation';
import ViewDetailsDialog from './dialogs/ViewDetailsDialog';
import RentalApplicationFilter from './RentalApplicationFilter';
import RentalApplicationTable from './RentalApplicationTable';

interface ApplicationListViewProps {
    applications: Application[];
    filters: Filters;
    setFilters: (filters: Filters) => void;
    onNewApplication: () => void;
    stalls: Stall[];
    onDeleteApplication: (
        applicationId: string,
        onSuccess?: () => void,
    ) => void;
    isDeleting?: boolean;
    isLimitReached?: boolean;
}

type UnifiedApplication = Omit<Application, 'submittedBy'> & {
    id: string;
    submittedBy?: string;
};

// Status badge utility using centralized color constants
const getStatusBadge = (status: string, reason?: string | null) => {
    const s = (status || 'pending').toLowerCase();
    const reasonLower = (reason || '').toLowerCase();
    const isRaffleLost = s === 'cancelled' && reasonLower.includes('raffle');
    const isUnselected =
        s === 'cancelled' &&
        (reasonLower.includes('another applicant was selected') ||
            reasonLower.includes('not selected'));
    const isRevoked =
        s === 'cancelled' && !isUnselected && !isRaffleLost && Boolean(reason);

    const config = {
        approved: {
            classes:
                'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/80 dark:text-emerald-200 dark:border-emerald-700',
            dot: 'bg-emerald-500',
            label: 'Approved',
        },
        rejected: {
            classes:
                'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950/80 dark:text-rose-200 dark:border-rose-700',
            dot: 'bg-rose-500',
            label: 'Rejected',
        },
        under_review: {
            classes:
                'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-950/80 dark:text-blue-200 dark:border-blue-700',
            dot: 'bg-blue-500',
            label: 'Under Review',
        },
        cancelled: {
            classes: isRevoked
                ? 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950/80 dark:text-rose-200 dark:border-rose-700'
                : isRaffleLost
                  ? 'bg-purple-100 text-purple-800 border-purple-300 dark:bg-purple-950/80 dark:text-purple-200 dark:border-purple-700'
                  : 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800/80 dark:text-slate-300 dark:border-slate-700',
            dot: isRevoked
                ? 'bg-rose-500'
                : isRaffleLost
                  ? 'bg-purple-500'
                  : 'bg-slate-400',
            label: isRaffleLost
                ? 'Lost Raffle'
                : isUnselected
                  ? 'Unselected'
                  : isRevoked
                    ? 'Revoked'
                    : 'Cancelled',
        },
        pending: {
            classes:
                'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/80 dark:text-amber-200 dark:border-amber-700',
            dot: 'bg-amber-500',
            label: 'Pending',
        },
    }[s] || {
        classes:
            'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/80 dark:text-amber-200 dark:border-amber-700',
        dot: 'bg-amber-500',
        label: 'Pending',
    };

    return (
        <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold border shadow-2xs ${config.classes}`}
        >
            <span
                className={`w-1.5 h-1.5 rounded-full ${config.dot} ${s === 'approved' ? 'animate-pulse' : ''}`}
            />
            {config.label}
        </span>
    );
};

// Export utility
const exportToCSV = (applications: Application[]) => {
    if (!applications || applications.length === 0) {
        toast.warning('No applications available to export.');
        return;
    }

    const csvContent = [
        'Application Number,Stall Number,Location,Application Date,Status,Monthly Rent,Submitted By',
        ...applications.map(
            (app) =>
                `${app.applicationNumber},${app.stallNumber},${app.stallLocation},${app.applicationDate},${app.status},${app.monthlyRent},${app.submittedBy}`,
        ),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'rental-applications.csv';
    a.click();
    window.URL.revokeObjectURL(url);
};

export default function ApplicationListView({
    applications,
    filters,
    setFilters,
    onNewApplication,
    onDeleteApplication,
    isDeleting = false,
    isLimitReached = false,
}: ApplicationListViewProps) {
    const [viewDetailsDialog, setViewDetailsDialog] = useState<{
        open: boolean;
        application: Application | null;
    }>({ open: false, application: null });

    const [deleteDialog, setDeleteDialog] = useState<{
        open: boolean;
        application: Application | UnifiedApplication | null;
    }>({ open: false, application: null });

    const [isLocalDeleting, setIsLocalDeleting] = useState(false);

    const handleViewDetails = (application: Application) => {
        setViewDetailsDialog({ open: true, application });
    };

    const handleDeleteApplication = (
        application: Application | UnifiedApplication,
    ) => {
        setDeleteDialog({ open: true, application });
    };

    const handleConfirmDelete = () => {
        if (deleteDialog.application) {
            setIsLocalDeleting(true);
            onDeleteApplication(deleteDialog.application.id, () => {
                setDeleteDialog({ open: false, application: null });
                setIsLocalDeleting(false);
            });
        }
    };

    const filteredApplications = applications.filter((app) => {
        if (filters.search) {
            const searchLower = filters.search.toLowerCase();
            return (
                app.applicationNumber?.toLowerCase().includes(searchLower) ||
                app.stallNumber?.toLowerCase().includes(searchLower) ||
                app.stallLocation?.toLowerCase().includes(searchLower) ||
                app.submittedBy?.toLowerCase().includes(searchLower)
            );
        }
        if (filters.statusFilter && filters.statusFilter !== 'all') {
            return app.status === filters.statusFilter;
        }
        return true;
    });

    return (
        <>
            {/* Header with Rich Blue Gradient Theme */}
            <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white rounded-xl p-3 sm:p-4 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.10)] border border-blue-500/30 relative overflow-hidden">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 relative z-10">
                    <div className="flex items-center gap-3">
                        <div className="flex h-9.5 w-9.5 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur-md text-white border border-white/20 shadow-sm shrink-0">
                            <FileText className="h-5 w-5" />
                        </div>
                        <div>
                            <h1 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                                My Rental application lists
                            </h1>
                            <p className="text-xs text-blue-100/90 mt-0.5">
                                View and manage your stall rental application
                                submissions.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <Button
                            onClick={onNewApplication}
                            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-white text-blue-700 hover:bg-blue-50 font-bold text-xs sm:text-sm px-4 py-2 rounded-lg cursor-pointer shadow-xs"
                        >
                            <Plus className="w-4 h-4 shrink-0" />
                            <span>New Application</span>
                            {isLimitReached && (
                                <span className="ml-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border border-amber-300 dark:border-amber-800/80">
                                    3/3 Max
                                </span>
                            )}
                        </Button>
                    </div>
                </div>
            </div>

            {/* Stats */}
            <ApplicationStats applications={applications} />

            {/* Filters */}
            <RentalApplicationFilter
                searchTerm={filters.search}
                setSearchTerm={(value: string) =>
                    setFilters({ ...filters, search: value })
                }
                statusFilter={filters.statusFilter}
                setStatusFilter={(value: string) =>
                    setFilters({ ...filters, statusFilter: value })
                }
                dateSortFilter={filters.dateSortFilter}
                setDateSortFilter={(value: '' | 'asc' | 'desc') =>
                    setFilters({ ...filters, dateSortFilter: value })
                }
                onExportCSV={() => exportToCSV(applications)}
                onExportPDF={() => window.print()}
            />

            {/* Table */}
            <div className="overflow-hidden">
                <RentalApplicationTable
                    applications={filteredApplications}
                    searchTerm={filters.search}
                    statusFilter={filters.statusFilter}
                    onViewDetails={handleViewDetails}
                    getStatusBadge={getStatusBadge}
                    onDeleteApplication={handleDeleteApplication}
                />
            </div>

            {/* View Details Dialog */}
            <ViewDetailsDialog
                open={viewDetailsDialog.open}
                onOpenChange={(open) =>
                    setViewDetailsDialog({ open, application: null })
                }
                application={viewDetailsDialog.application}
            />

            {/* Delete Confirmation Dialog */}
            <DeleteConfirmation
                open={deleteDialog.open}
                onOpenChange={(open) => {
                    if (!isDeleting && !isLocalDeleting) {
                        setDeleteDialog({ open, application: null });
                    }
                }}
                onConfirm={handleConfirmDelete}
                application={deleteDialog.application as Application | null}
                applicationNumber={
                    deleteDialog.application?.applicationNumber || ''
                }
                stallNumber={deleteDialog.application?.stallNumber || ''}
                stallLocation={deleteDialog.application?.stallLocation || ''}
                monthlyRent={deleteDialog.application?.monthlyRent}
                applicationDate={deleteDialog.application?.applicationDate}
                status={deleteDialog.application?.status}
                isLoading={isDeleting || isLocalDeleting}
            />
        </>
    );
}
