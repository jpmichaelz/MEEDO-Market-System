import { Deferred, Head, router, usePage } from '@inertiajs/react';
import axios from 'axios';
import React, { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { route } from 'ziggy-js';

import ApplicationsListSkeleton from '@/components/skeletons/market-supervisor/ApplicationsListSkeleton';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { RejectApplicationDialog } from './Dialog/RejectApplicationDialog';
import RentalApplicationFilter from './RentalApplicationFilter';
import { RentalApplicationSummaryCards } from './RentalApplicationSummaryCards';
import RentalApplicationTableList from './RentalApplicationTableList';
import { ViewRentalDetailsModal } from './ViewRentalDetailsModal';

import type { RentalApplication } from './types';

const breadcrumbs = [
    {
        title: 'Rental Applications',
        href: '/market-supervisor/rental-applications',
    },
];

function RentalApplicationsIndex() {
    const page = usePage<{
        initialApplications?: { data: RentalApplication[] };
        conflictGroups?: import('./StallConflictSection').ConflictGroup[];
        auth: { user: { id: number } };
        flash: { success?: string; error?: string };
    }>();

    // Track previous flash messages to avoid duplicates
    const prevFlashRef = React.useRef({ success: '', error: '' });

    // Show flash messages on page load or when they change
    useEffect(() => {
        const { success, error } = page.props.flash;

        if (success && success !== prevFlashRef.current.success) {
            toast.success(success);
            prevFlashRef.current.success = success;
        }

        if (error && error !== prevFlashRef.current.error) {
            toast.error(error);
            prevFlashRef.current.error = error;
        }
    }, [page.props.flash]);

    const initialApplications = useMemo(
        () => page.props.initialApplications?.data || [],
        [page.props.initialApplications],
    );

    const [applications, setApplications] =
        useState<RentalApplication[]>(initialApplications);

    // Keep local applications state in sync when deferred initialApplications resolves or updates
    useEffect(() => {
        if (page.props.initialApplications?.data) {
            setApplications(page.props.initialApplications.data);
        }
    }, [page.props.initialApplications]);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [viewingApplication, setViewingApplication] =
        useState<RentalApplication | null>(null);
    const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false);
    const [rejectingApplication, setRejectingApplication] =
        useState<RentalApplication | null>(null);

    const handleViewApplication = (application: RentalApplication) => {
        setViewingApplication(application);
        setIsViewModalOpen(true);
    };

    const [filters, setFilters] = useState({
        search: '',
        alphabeticalSort: '' as '' | 'asc' | 'desc',
        dateSort: '' as '' | 'asc' | 'desc',
        applicationStatus: '',
        establishment: '',
    });

    const handleFilterChange = (key: string, value: string) => {
        setFilters((prev) => ({
            ...prev,
            [key]: value,
        }));
    };

    const handleResetFilters = () => {
        setFilters({
            search: '',
            alphabeticalSort: '',
            dateSort: '',
            applicationStatus: '',
            establishment: '',
        });
    };

    const conflictStallIds = useMemo(() => {
        const groups = page.props.conflictGroups || [];
        return new Set(groups.map((g) => g.stall_id));
    }, [page.props.conflictGroups]);

    // Apply filters to applications
    const filteredApplications = useMemo(() => {
        let filtered = [...applications];

        // Exclude applications for stalls with conflicts (they are shown in the Conflict section)
        if (conflictStallIds.size > 0) {
            filtered = filtered.filter(
                (app) =>
                    !conflictStallIds.has(app.stall_id) &&
                    !conflictStallIds.has(app.stall?.stall_id),
            );
        }

        // Search filter
        if (filters.search) {
            const searchLower = filters.search.toLowerCase();
            filtered = filtered.filter(
                (app) =>
                    app.vendor.first_name.toLowerCase().includes(searchLower) ||
                    app.vendor.last_name.toLowerCase().includes(searchLower) ||
                    app.vendor.email.toLowerCase().includes(searchLower),
            );
        }

        // Status filter
        if (filters.applicationStatus) {
            filtered = filtered.filter(
                (app) => app.application_status === filters.applicationStatus,
            );
        }

        // Establishment filter
        if (filters.establishment) {
            filtered = filtered.filter(
                (app) => app.stall?.establishment === filters.establishment,
            );
        }

        // Alphabetical sort
        if (filters.alphabeticalSort) {
            filtered.sort((a, b) => {
                const nameA =
                    `${a.vendor.first_name} ${a.vendor.last_name}`.toLowerCase();
                const nameB =
                    `${b.vendor.first_name} ${b.vendor.last_name}`.toLowerCase();
                return filters.alphabeticalSort === 'asc'
                    ? nameA.localeCompare(nameB)
                    : nameB.localeCompare(nameA);
            });
        }

        // Date sort
        if (filters.dateSort) {
            filtered.sort((a, b) => {
                const dateA = new Date(a.submitted_at).getTime();
                const dateB = new Date(b.submitted_at).getTime();
                return filters.dateSort === 'asc'
                    ? dateA - dateB
                    : dateB - dateA;
            });
        }

        return filtered;
    }, [applications, filters, conflictStallIds]);

    const handleToggleApproval = (
        application: RentalApplication,
        checked: boolean,
        occupancyStartDate?: string,
        notes?: string,
    ) => {
        const newStatus = checked ? 'approved' : 'pending';

        console.log('Toggling approval:', {
            applicationId: application.application_id,
            currentStatus: application.application_status,
            newStatus: newStatus,
            checked: checked,
            occupancyStartDate,
            notes,
        });

        // Prepare request data
        const requestData: any = {
            application_id: application.application_id,
            application_status: newStatus,
        };

        if (checked) {
            requestData.occupancy_start_date = occupancyStartDate;
            if (notes) {
                requestData.notes = notes;
            }
        }

        // Send notification to vendor when application is approved (only if actually approved)
        let notificationSent = false;
        if (checked && application.application_status !== 'approved') {
            notificationSent = true;
            console.log('Sending notification to vendor:', {
                application_id: application.application_id,
                vendor_id: application.vendor_id,
                type: 'application_approved',
                title: 'Application Approved!',
                message: `Your rental application for stall ${application.stall?.stall_number || 'N/A'} has been approved!`,
            });
        }

        router.patch(
            route(
                'market-supervisor.rental-applications.update',
                application.application_id,
            ),
            requestData,
            {
                onSuccess: () => {
                    if (notificationSent) {
                        // Use axios instead of router.post() because this endpoint
                        // returns plain JSON (not an Inertia response).
                        axios
                            .post(
                                route('notifications.send-vendor-notification'),
                                {
                                    application_id: application.application_id,
                                    vendor_id: application.vendor_id,
                                    type: 'application_approved',
                                    title: 'Application Approved!',
                                    message: `Your rental application for stall ${application.stall?.stall_number || 'N/A'} has been approved!`,
                                },
                            )
                            .then(() =>
                                console.log('Notification sent successfully'),
                            )
                            .catch((err) =>
                                console.error('Notification error:', err),
                            );
                    }
                    toast.success(
                        `Application ${newStatus === 'approved' ? 'approved' : 'set to pending'}`,
                    );
                    setApplications((prev) =>
                        prev.map((app) =>
                            app.application_id === application.application_id
                                ? { ...app, application_status: newStatus }
                                : app,
                        ),
                    );
                    console.log('Application updated successfully');
                    router.reload({ only: ['navigationBadges'] });
                },
                onError: (errors) => {
                    console.error('Update failed - errors:', errors);
                },
            },
        );
    };

    const handleRejectApplication = (application: RentalApplication) => {
        setRejectingApplication(application);
        setIsRejectDialogOpen(true);
    };

    return (
        <>
            <Head title="Rental Applications" />
            <div className="min-h-screen bg-slate-100/80 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 p-1.5 sm:p-2 md:p-2.5 transition-colors duration-300">
                <div className="mx-auto max-w-[1600px]">
                    <div className="rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-sm dark:shadow-xl overflow-hidden transition-colors duration-300">
                        {/* Header Section */}
                        <div className="relative border-b border-blue-500/20 dark:border-blue-400/30 bg-blue-50/40 dark:bg-blue-900/10 px-3 sm:px-3.5 py-2 sm:py-2.5 backdrop-blur-xl transition-colors duration-300">
                            <div className="relative flex items-center justify-between gap-4">
                                <div className="flex flex-col">
                                    <div className="flex items-center gap-2">
                                        <h1 className="text-base sm:text-lg font-bold tracking-tight text-blue-900 dark:text-blue-100">
                                            Rental Applications
                                        </h1>
                                        <span className="rounded-md bg-blue-600/20 dark:bg-blue-400/30 border border-blue-600/30 dark:border-blue-400/40 px-2 py-0.5 text-[11px] font-semibold text-blue-800 dark:text-blue-300">
                                            {filteredApplications.length}{' '}
                                            {filteredApplications.length === 1
                                                ? 'Application'
                                                : 'Applications'}{' '}
                                            Shown
                                        </span>
                                    </div>
                                    <p className="text-[11px] sm:text-xs text-blue-700/80 dark:text-blue-300/80 font-medium mt-0.5">
                                        Review, evaluate, and approve vendor
                                        stall rental applications.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Deferred Content */}
                        <Deferred
                            data="initialApplications"
                            fallback={<ApplicationsListSkeleton />}
                        >
                            {/* Top KPI Action Summary Cards */}
                            <RentalApplicationSummaryCards
                                applications={applications}
                                activeStatusFilter={filters.applicationStatus}
                                onSelectStatusFilter={(status) =>
                                    handleFilterChange(
                                        'applicationStatus',
                                        status,
                                    )
                                }
                            />

                            {/* Filter Bar */}
                            <RentalApplicationFilter
                                filters={filters}
                                onFilterChange={handleFilterChange}
                                onResetFilters={handleResetFilters}
                            />

                            <RentalApplicationTableList
                                applications={filteredApplications}
                                conflictGroups={page.props.conflictGroups}
                                handleViewApplication={handleViewApplication}
                                handleToggleApproval={handleToggleApproval}
                                handleRejectApplication={
                                    handleRejectApplication
                                }
                            />
                        </Deferred>
                    </div>
                </div>
            </div>

            <ViewRentalDetailsModal
                open={isViewModalOpen}
                onOpenChange={(open) => {
                    setIsViewModalOpen(open);
                    if (!open) setViewingApplication(null);
                }}
                application={viewingApplication}
            />

            <RejectApplicationDialog
                open={isRejectDialogOpen}
                onOpenChange={(open) => {
                    setIsRejectDialogOpen(open);
                    if (!open) setRejectingApplication(null);
                }}
                application={rejectingApplication}
                onSuccess={() => {
                    // Optimistic update: immediately update the local state
                    if (rejectingApplication) {
                        setApplications((prev) =>
                            prev.map((app) =>
                                app.application_id ===
                                rejectingApplication.application_id
                                    ? {
                                          ...app,
                                          application_status:
                                              'rejected' as const,
                                          rejection_reason:
                                              'Updated via rejection',
                                          reviewed_at: new Date().toISOString(),
                                          reviewed_by: page.props.auth.user.id,
                                      }
                                    : app,
                            ),
                        );
                    }
                }}
            />
        </>
    );
}

RentalApplicationsIndex.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default RentalApplicationsIndex;
