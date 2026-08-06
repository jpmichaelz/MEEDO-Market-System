import { Plus } from 'lucide-react';
import { useState } from 'react';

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
    onDeleteApplication: (applicationId: string) => void;
}

type UnifiedApplication = Omit<Application, 'submittedBy'> & {
    id: string;
    submittedBy?: string;
};

// Status badge utility
const getStatusBadge = (status: string) => {
    const statusConfig = {
        pending: { variant: 'secondary' as const, label: 'Pending' },
        approved: { variant: 'default' as const, label: 'Approved' },
        rejected: { variant: 'destructive' as const, label: 'Rejected' },
        under_review: { variant: 'outline' as const, label: 'Under Review' },
    };

    const config =
        statusConfig[status as keyof typeof statusConfig] ||
        statusConfig.pending;

    return (
        <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                config.variant === 'secondary'
                    ? 'bg-yellow-100 text-yellow-800'
                    : config.variant === 'default'
                      ? 'bg-green-100 text-green-800'
                      : config.variant === 'destructive'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-blue-100 text-blue-800'
            }`}
        >
            {config.label}
        </span>
    );
};

// Export utility
const exportToCSV = (applications: Application[]) => {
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
}: ApplicationListViewProps) {
    const [viewDetailsDialog, setViewDetailsDialog] = useState<{
        open: boolean;
        application: Application | null;
    }>({ open: false, application: null });

    const [deleteDialog, setDeleteDialog] = useState<{
        open: boolean;
        application: UnifiedApplication | null;
    }>({ open: false, application: null });

    const handleViewDetails = (application: Application) => {
        setViewDetailsDialog({ open: true, application });
    };

    const handleDeleteApplication = (application: UnifiedApplication) => {
        setDeleteDialog({ open: true, application });
    };

    const handleConfirmDelete = () => {
        if (deleteDialog.application) {
            onDeleteApplication(deleteDialog.application.id);
        }
        setDeleteDialog({ open: false, application: null });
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
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                        Rental Applications
                    </h1>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        View and manage your rental application submissions.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Button
                        onClick={onNewApplication}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700"
                    >
                        <Plus className="w-4 h-4" />
                        New Application
                    </Button>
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
                onOpenChange={(open) =>
                    setDeleteDialog({ open, application: null })
                }
                onConfirm={handleConfirmDelete}
                applicationNumber={
                    deleteDialog.application?.applicationNumber || ''
                }
                stallNumber={deleteDialog.application?.stallNumber || ''}
            />
        </>
    );
}
