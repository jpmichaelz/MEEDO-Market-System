import { Head, router, usePage } from '@inertiajs/react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { route } from 'ziggy-js';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { vendor } from '../Manage-vendors/type';
import { ViewVendorModal } from '../Manage-vendors/View';
import RentalApplicationTableList from './RentalApplicationTableList';

const breadcrumbs = [
    {
        title: 'Rental Applications',
        href: '/market-supervisor/rental-applications',
    },
];

export default function RentalApplicationsIndex() {
    const page = usePage<{ initialApplications?: { data: vendor[] } }>();
    const initialApplications = useMemo(
        () => page.props.initialApplications?.data || [],
        [page.props.initialApplications],
    );

    const [filters, setFilters] = useState({
        search: '',
        approval_status: 'pending',
        sort: 'desc',
    });
    const [loading, setLoading] = useState(false);
    const [applications, setApplications] = useState(initialApplications);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [viewingApplication, setViewingApplication] = useState<vendor | null>(
        null,
    );

    const fetchFilteredApplications = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams(filters).toString();
            const response = await fetch(
                `/market-supervisor/rental-applications?${params}`,
                {
                    headers: {
                        Accept: 'application/json',
                        'X-Requested-With': 'XMLHttpRequest',
                    },
                },
            );

            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const data = await response.json();
            setApplications(data.data);
        } catch (err) {
            console.error('Failed to load applications:', err);
            toast.error('Failed to update application list');
        } finally {
            setLoading(false);
        }
    }, [filters]);

    useEffect(() => {
        fetchFilteredApplications();
    }, [filters, fetchFilteredApplications]);

    const handleViewApplication = (application: vendor) => {
        setViewingApplication(application);
        setIsViewModalOpen(true);
    };

    const handleToggleApproval = (application: vendor, checked: boolean) => {
        const newStatus = checked ? 'approved' : 'pending';

        router.patch(
            route('market-supervisor.vendors.approve', {
                id: application.user_id,
            }),
            { approval_status: newStatus },
            {
                onSuccess: () => {
                    toast.success(
                        `Application ${newStatus === 'approved' ? 'approved' : 'revoked'}`,
                    );
                    setApplications((prev) =>
                        prev.map((app) =>
                            app.user_id === application.user_id
                                ? {
                                      ...app,
                                      vendor: {
                                          ...app.vendor!,
                                          approval_status: newStatus,
                                      },
                                  }
                                : app,
                        ),
                    );
                },
                onError: () => {
                    toast.error('Failed to update approval status');
                },
            },
        );
    };

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Rental Applications" />
            <div className="min-h-screen bg-slate-50 dark:bg-[#0F111A] text-slate-900 dark:text-white p-4 md:p-8 transition-colors duration-300">
                <div className="mx-auto max-w-7xl space-y-6">
                    <div className="rounded-2xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-2xl overflow-hidden transition-colors duration-300">
                        {/* Header Section */}
                        <div className="relative border-b border-blue-500/10 dark:border-blue-500/20 bg-blue-50/40 dark:bg-blue-900/10 px-6 py-4 backdrop-blur-xl transition-colors duration-300">
                            <div className="absolute inset-0 bg-gradient-to-b from-white/40 dark:from-white/5 to-transparent pointer-events-none" />
                            <div className="relative flex items-center justify-between gap-4">
                                <div className="flex flex-col">
                                    <div className="flex items-center gap-3">
                                        <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                                            Rental Applications
                                        </h1>
                                        <span className="rounded-md bg-blue-600/10 dark:bg-blue-500/20 border border-blue-600/20 dark:border-blue-500/30 px-2 py-0.5 text-xs font-bold text-blue-700 dark:text-blue-400">
                                            {applications.length} Pending
                                            Approval
                                        </span>
                                    </div>
                                    <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                                        Review and approve stall rental
                                        applications from vendors.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Search bar placeholder */}
                        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex gap-4">
                            <input
                                type="text"
                                placeholder="Search applicants..."
                                className="flex-1 bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                value={filters.search}
                                onChange={(e) =>
                                    setFilters((prev) => ({
                                        ...prev,
                                        search: e.target.value,
                                    }))
                                }
                            />
                        </div>

                        <RentalApplicationTableList
                            applications={applications}
                            loading={loading}
                            handleViewApplication={handleViewApplication}
                            handleToggleApproval={handleToggleApproval}
                        />
                    </div>
                </div>
            </div>

            <ViewVendorModal
                open={isViewModalOpen}
                onOpenChange={(open) => {
                    setIsViewModalOpen(open);
                    if (!open) setViewingApplication(null);
                }}
                vendor={viewingApplication}
            />
        </AppSidebarLayout>
    );
}
