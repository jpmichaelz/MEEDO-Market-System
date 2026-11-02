import { Head, router, usePage } from '@inertiajs/react';
import axios from 'axios';
import React, { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { route } from 'ziggy-js';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { enqueueOutboxItem, generateClientUuid } from '@/services/offlineDb';
import { RejectApplicationDialog } from './Dialog/RejectApplicationDialog';
import RentalApplicationFilter from './RentalApplicationFilter';
import { RentalApplicationSummaryCards } from './RentalApplicationSummaryCards';
import RentalApplicationTableList from './RentalApplicationTableList';
import type { ConflictGroup } from './StallConflictSection';
import type { RentalApplication } from './types';
import { ViewRentalDetailsModal } from './ViewRentalDetailsModal';

const breadcrumbs = [
    {
        title: 'Rental Applications',
        href: '/market-supervisor/rental-applications',
    },
];

function RentalApplicationsIndex() {
    const page = usePage<{
        initialApplications?: { data: RentalApplication[] };
        conflictGroups?: ConflictGroup[];
        metrics?: { total: number; pending: number; approved: number };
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

    const initialApplications = page.props.initialApplications?.data || [];
    const urlParams = new URLSearchParams(page.url.split('?')[1] || '');
    const viewApplicationId = urlParams.get('viewApplicationId');
    const searchParam = urlParams.get('search') || '';

    const [applications, setApplications] =
        useState<RentalApplication[]>(initialApplications);
    const [prevInitialApps, setPrevInitialApps] = useState(
        page.props.initialApplications,
    );

    if (page.props.initialApplications !== prevInitialApps) {
        setPrevInitialApps(page.props.initialApplications);
        if (page.props.initialApplications?.data) {
            setApplications(page.props.initialApplications.data);
        }
    }
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [viewingApplication, setViewingApplication] =
        useState<RentalApplication | null>(null);
    const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false);
    const [rejectingApplication, setRejectingApplication] =
        useState<RentalApplication | null>(null);

    const statusParam = urlParams.get('status') || '';
    const initialStatus =
        statusParam ||
        (!searchParam &&
        !viewApplicationId &&
        initialApplications.some(
            (app) =>
                app.application_status === 'pending' ||
                app.application_status === 'under_review',
        )
            ? 'pending'
            : '');

    const [filters, setFilters] = useState({
        search: searchParam,
        alphabeticalSort: '' as '' | 'asc' | 'desc',
        dateSort: '' as '' | 'asc' | 'desc',
        applicationStatus: initialStatus,
        establishment: '',
    });

    // Auto-open application modal and filter vendor when navigating from dashboard
    useEffect(() => {
        if (viewApplicationId || searchParam) {
            if (viewApplicationId) {
                const matched = initialApplications.find(
                    (app) => String(app.application_id) === String(viewApplicationId),
                );
                if (matched) {
                    setViewingApplication(matched);
                    setIsViewModalOpen(true);
                    const vendorFullName = [
                        matched.vendor?.first_name,
                        matched.vendor?.last_name,
                    ]
                        .filter(Boolean)
                        .join(' ');
                    if (vendorFullName && !searchParam) {
                        setFilters((prev) => ({
                            ...prev,
                            search: vendorFullName,
                        }));
                    }
                }
            }
            if (typeof window !== 'undefined') {
                window.history.replaceState({}, '', window.location.pathname);
            }
        }
    }, [viewApplicationId, searchParam, initialApplications]);

    const handleViewApplication = (application: RentalApplication) => {
        setViewingApplication(application);
        setIsViewModalOpen(true);
    };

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
            const searchLower = filters.search.trim().toLowerCase();
            filtered = filtered.filter((app) => {
                const fullName = `${app.vendor?.first_name || ''} ${app.vendor?.last_name || ''}`.trim().toLowerCase();
                const firstName = (app.vendor?.first_name || '').toLowerCase();
                const lastName = (app.vendor?.last_name || '').toLowerCase();
                const email = (app.vendor?.email || '').toLowerCase();
                const stallNumber = (app.stall?.stall_number || '').toLowerCase();

                return (
                    fullName.includes(searchLower) ||
                    firstName.includes(searchLower) ||
                    lastName.includes(searchLower) ||
                    email.includes(searchLower) ||
                    stallNumber.includes(searchLower)
                );
            });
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
                    `${a.vendor?.first_name || ''} ${a.vendor?.last_name || ''}`.toLowerCase();
                const nameB =
                    `${b.vendor?.first_name || ''} ${b.vendor?.last_name || ''}`.toLowerCase();
                return filters.alphabeticalSort === 'asc'
                    ? nameA.localeCompare(nameB)
                    : nameB.localeCompare(nameA);
            });
        } else if (filters.dateSort) {
            // Date sort
            filtered.sort((a, b) => {
                const dateA = new Date(a.submitted_at).getTime();
                const dateB = new Date(b.submitted_at).getTime();
                return filters.dateSort === 'asc'
                    ? dateA - dateB
                    : dateB - dateA;
            });
        } else {
            // Default sort: "Needs Action" (Pending / Under Review) first, then newest submitted date
            filtered.sort((a, b) => {
                const getStatusPriority = (status?: string) => {
                    switch (status) {
                        case 'pending':
                            return 1;
                        case 'under_review':
                            return 2;
                        case 'approved':
                            return 3;
                        case 'draft':
                            return 4;
                        case 'rejected':
                            return 5;
                        case 'cancelled':
                            return 6;
                        default:
                            return 7;
                    }
                };

                const priorityA = getStatusPriority(a.application_status);
                const priorityB = getStatusPriority(b.application_status);

                if (priorityA !== priorityB) {
                    return priorityA - priorityB;
                }

                // Secondary sort: Newest submission first
                const dateA =
                    new Date(a.submitted_at || a.created_at).getTime() || 0;
                const dateB =
                    new Date(b.submitted_at || b.created_at).getTime() || 0;
                return dateB - dateA;
            });
        }

        return filtered;
    }, [applications, filters, conflictStallIds]);

    const [processingApplicationIds, setProcessingApplicationIds] = useState<
        number[]
    >([]);

    const handleToggleApproval = (
        application: RentalApplication,
        checked: boolean,
        occupancyStartDate?: string,
        notes?: string,
    ) => {
        const targetId = application.application_id;
        const newStatus = checked ? 'approved' : 'cancelled';

        // 1. Instant Optimistic UI update: switch turns green on approve, or cancelled/revoked on revoke
        const prevApplications = [...applications];
        setApplications((prev) =>
            prev.map((app) =>
                app.application_id === targetId
                    ? {
                          ...app,
                          application_status: newStatus,
                          rejection_reason: !checked
                              ? notes
                              : app.rejection_reason,
                      }
                    : app,
            ),
        );
        setProcessingApplicationIds((prev) => [...prev, targetId]);

        // Prepare request data
        const requestData: any = {
            application_id: targetId,
            application_status: newStatus,
        };

        if (checked) {
            requestData.occupancy_start_date = occupancyStartDate;
            if (notes) {
                requestData.notes = notes;
            }
        } else {
            requestData.rejection_reason =
                notes ||
                'Application approval was revoked by the Market Supervisor.';
            requestData.notes = notes;
        }

        // If offline, queue action into IndexedDB Outbox
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
            const clientUuid = generateClientUuid();
            const applicantName =
                [
                    application.vendor?.first_name,
                    application.vendor?.last_name,
                ]
                    .filter(Boolean)
                    .join(' ') || 'Applicant';
            const stallNum = application.stall?.stall_number || 'N/A';

            enqueueOutboxItem({
                client_uuid: clientUuid,
                action_type: 'supervisor_application_approval',
                title: `Rental App ${checked ? 'Approved' : 'Rejected'}: Stall #${stallNum}`,
                subtitle: `Applicant: ${applicantName}`,
                payload: {
                    application_id: targetId,
                    status: checked ? 'approved' : 'rejected',
                    occupancy_start_date: occupancyStartDate,
                    notes: notes,
                    rejection_reason: requestData.rejection_reason,
                },
            }).then(() => {
                setProcessingApplicationIds((prev) =>
                    prev.filter((id) => id !== targetId),
                );
                toast.success(
                    `Application ${checked ? 'approval' : 'rejection'} saved offline. Queued for sync.`,
                );
            });
            return;
        }

        // Send notification to vendor when application is approved (only if actually approved)
        let notificationSent = false;
        if (checked && application.application_status !== 'approved') {
            notificationSent = true;
        }

        router.patch(
            route('market-supervisor.rental-applications.update', targetId),
            requestData,
            {
                preserveState: true,
                preserveScroll: true,
                onSuccess: (page) => {
                    setProcessingApplicationIds((prev) =>
                        prev.filter((id) => id !== targetId),
                    );

                    const flashError = (page?.props as any)?.flash?.error;
                    if (flashError) {
                        setApplications(prevApplications);
                        return;
                    }

                    if (notificationSent) {
                        axios
                            .post(
                                route('notifications.send-vendor-notification'),
                                {
                                    application_id: targetId,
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
                        `Application ${newStatus === 'approved' ? 'approved' : 'revoked successfully'}`,
                    );
                    router.reload({ only: ['navigationBadges'] });
                },
                onError: (errors) => {
                    setProcessingApplicationIds((prev) =>
                        prev.filter((id) => id !== targetId),
                    );
                    // Rollback to previous state on failure
                    setApplications(prevApplications);
                    console.error('Update failed - errors:', errors);
                    toast.error(
                        'Failed to update application status. Changes reverted.',
                    );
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
            <div className="w-full bg-slate-100/80 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 p-1.5 sm:p-2.5 md:p-3 pb-24 sm:pb-28 md:pb-3 transition-colors duration-300">
                <div className="mx-auto max-w-[1600px] space-y-2.5 sm:space-y-3">
                    {/* Top unified container – Header and KPI Cards */}
                    <div className="rounded-xl border border-slate-200/90 dark:border-white/10 bg-slate-50 dark:bg-[#161B26] shadow-md sm:shadow-lg dark:shadow-2xl overflow-hidden transition-all duration-300">
                        {/* Header section - Refined neutral surface with blue accent elements */}
                        <div className="relative border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40 px-3 sm:px-3.5 py-2 sm:py-2.5 transition-colors duration-300">
                            <div className="relative flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                {/* Title + Subtext */}
                                <div className="flex flex-col">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 transition-colors duration-300">
                                            Rental Applications
                                        </h1>

                                        <span className="rounded-md border border-blue-200/80 bg-blue-50/90 px-2 py-0.5 text-[11px] font-semibold text-blue-700 dark:border-blue-800/60 dark:bg-blue-950/50 dark:text-blue-300 transition-colors duration-300">
                                            {filteredApplications.length}{' '}
                                            {filteredApplications.length === 1
                                                ? 'Application'
                                                : 'Applications'}{' '}
                                            Shown
                                        </span>
                                    </div>

                                    <p className="mt-0.5 text-[11px] sm:text-xs font-normal text-slate-500 dark:text-slate-400 transition-colors duration-300">
                                        Review, evaluate, and approve vendor
                                        stall rental applications.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Dynamic KPI Summary Action Cards */}
                        <div className="bg-slate-50 dark:bg-[#161B26]">
                            <RentalApplicationSummaryCards
                                applications={applications}
                                metrics={page.props.metrics}
                                activeStatusFilter={filters.applicationStatus}
                                onSelectStatusFilter={(status) =>
                                    handleFilterChange(
                                        'applicationStatus',
                                        status,
                                    )
                                }
                            />
                        </div>
                    </div>

                    {/* Separate Applications Table Container with Filter */}
                    <div className="rounded-xl border border-slate-200/90 dark:border-white/10 bg-slate-50 dark:bg-[#161B26] shadow-md sm:shadow-lg dark:shadow-2xl overflow-hidden transition-all duration-300 mb-6 sm:mb-8">
                        {/* Filter Bar */}
                        <RentalApplicationFilter
                            filters={filters}
                            onFilterChange={handleFilterChange}
                            onResetFilters={handleResetFilters}
                        />

                        <div className="p-2 sm:p-2.5 md:p-3 pb-3 sm:pb-4 md:pb-5">
                            <RentalApplicationTableList
                                applications={filteredApplications}
                                conflictGroups={page.props.conflictGroups}
                                processingApplicationIds={
                                    processingApplicationIds
                                }
                                handleViewApplication={handleViewApplication}
                                handleToggleApproval={handleToggleApproval}
                                handleRejectApplication={
                                    handleRejectApplication
                                }
                            />
                        </div>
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
                isProcessing={
                    viewingApplication
                        ? processingApplicationIds.includes(
                              viewingApplication.application_id,
                          )
                        : false
                }
                onToggleApproval={handleToggleApproval}
                onRejectApplication={handleRejectApplication}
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
