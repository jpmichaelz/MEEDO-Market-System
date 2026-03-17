import { Head, router, usePage } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { route } from 'ziggy-js';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { ViewVendorModal } from '../Manage-vendors/View';
import RentalApplicationFilter from './RentalApplicationFilter';
import RentalApplicationTableList from './RentalApplicationTableList';

interface RentalApplication {
    application_id: number;
    vendor_id: number;
    stall_id: number;
    application_status: 'draft' | 'under_review' | 'approved' | 'pending';
    submitted_at: string;
    reviewed_at?: string;
    reviewed_by?: number;
    rejection_reason?: string;
    notes?: string;
    created_at: string;
    updated_at: string;

    // Nested objects
    vendor: {
        vendor_id: number;
        user_id: number;
        first_name: string;
        last_name: string;
        email: string;
        contact_number: string;
        address?: string;
        approval_status: string;
        account_status: string;
    };

    stall: {
        stall_id: number;
        stall_number: string;
        rental_rate: string;
        status: string;
        establishment: 'terminal' | 'public_market' | 'public_gymnasium';
    };
}

const breadcrumbs = [
    {
        title: 'Rental Applications',
        href: '/market-supervisor/rental-applications',
    },
];

export default function RentalApplicationsIndex() {
    const page = usePage<{
        initialApplications?: { data: RentalApplication[] };
    }>();
    const initialApplications = useMemo(
        () => page.props.initialApplications?.data || [],
        [page.props.initialApplications],
    );

    console.log('Initial applications loaded:', initialApplications);

    const [applications, setApplications] =
        useState<RentalApplication[]>(initialApplications);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [viewingApplication, setViewingApplication] =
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
    });

    const handleFilterChange = (key: string, value: string) => {
        setFilters((prev) => ({
            ...prev,
            [key]: value,
        }));
    };

    // Apply filters to applications
    const filteredApplications = useMemo(() => {
        let filtered = [...applications];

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
    }, [applications, filters]);

    const handleToggleApproval = (
        application: RentalApplication,
        checked: boolean,
    ) => {
        const newStatus = checked ? 'approved' : 'pending';

        console.log('Toggling approval:', {
            applicationId: application.application_id,
            currentStatus: application.application_status,
            newStatus: newStatus,
            checked: checked,
        });

        router.patch(
            route(
                'market-supervisor.rental-applications.update',
                application.application_id,
            ),
            { application_status: newStatus },
            {
                onSuccess: () => {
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
                },
                onError: (errors) => {
                    console.error('Update failed:', errors);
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
                                            {filteredApplications.length}{' '}
                                            Applications
                                        </span>
                                    </div>
                                    <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                                        Review and approve stall rental
                                        applications from vendors.
                                    </p>
                                </div>
                            </div>
                        </div>
                        <RentalApplicationFilter
                            filters={filters}
                            onFilterChange={handleFilterChange}
                        />

                        <RentalApplicationTableList
                            applications={filteredApplications}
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
                vendor={
                    viewingApplication
                        ? {
                              user_id: viewingApplication.vendor.user_id,
                              first_name: viewingApplication.vendor.first_name,
                              last_name: viewingApplication.vendor.last_name,
                              email: viewingApplication.vendor.email,
                              contact_number:
                                  viewingApplication.vendor.contact_number,
                              role: 'vendor',
                              image_url: '',
                              vendor: {
                                  first_name:
                                      viewingApplication.vendor.first_name,
                                  last_name:
                                      viewingApplication.vendor.last_name,
                                  email: viewingApplication.vendor.email,
                                  contact_number:
                                      viewingApplication.vendor.contact_number,
                                  address: viewingApplication.vendor.address,
                                  approval_status:
                                      viewingApplication.vendor.approval_status,
                                  account_status:
                                      viewingApplication.vendor.account_status,
                              },
                              created_at: viewingApplication.created_at,
                          }
                        : null
                }
            />
        </AppSidebarLayout>
    );
}
