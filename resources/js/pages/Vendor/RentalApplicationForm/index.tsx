import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';
import { toast } from 'sonner';
import { route } from 'ziggy-js';

import ApplicationUnselectedModal from '../components/ApplicationUnselectedModal';
import ApplicationListView from './components/ApplicationListView';
import FormView from './components/FormView';
import PendingApplicationLimitModal from './components/PendingApplicationLimitModal';
import { useRentalApplicationForm } from './handlers/formHandler';

import type {
    Application,
    Filters,
    PageProps,
    RentalApplicationData,
    Section,
    Stall,
} from './types';

// Constants
const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'My Rental application lists',
        href: '/vendor/rental-application',
    },
];

interface RentalApplicationPageProps {
    vendorData?: RentalApplicationData;
    stalls: Stall[];
    sections?: Section[];
    applications?: Application[];
}

// Main component
export default function RentalApplicationPage({
    vendorData,
    stalls,
    sections = [],
    applications = [],
}: RentalApplicationPageProps) {
    usePage<PageProps>();

    const [showForm, setShowForm] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [filters, setFilters] = useState<Filters>({
        search: '',
        statusFilter: '',
        dateSortFilter: '' as '' | 'asc' | 'desc',
    });

    const [isDeleting, setIsDeleting] = useState(false);
    const [showLimitModal, setShowLimitModal] = useState(false);

    const pendingApplications = applications.filter((app) => {
        const s = (app.status || '').toLowerCase();
        return s === 'pending' || s === 'under_review';
    });
    const isPendingLimitReached = pendingApplications.length >= 3;

    const formState = useRentalApplicationForm(vendorData);

    const handleNewApplication = () => {
        if (isPendingLimitReached) {
            setShowLimitModal(true);
            return;
        }
        formState.resetForm();
        setShowForm(true);
    };

    const handleDeleteApplication = (
        applicationId: string,
        onSuccessCallback?: () => void,
    ) => {
        setIsDeleting(true);
        router.delete(
            route('vendor.rental-application.destroy', applicationId),
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success('Rental application deleted successfully.');
                    onSuccessCallback?.();
                },
                onError: () => {
                    toast.error('Failed to delete application.');
                },
                onFinish: () => {
                    setIsDeleting(false);
                },
            },
        );
    };

    // Show form view
    if (showForm && !isPendingLimitReached) {
        return (
            <FormView
                vendorData={vendorData}
                stalls={stalls}
                sections={sections}
                onBackToList={() => setShowForm(false)}
                formState={formState}
            />
        );
    }

    // Default view - show application list
    return (
        <>
            <Head title="My Rental application lists" />

            <div className="w-full text-slate-900 dark:text-slate-100 transition-colors duration-300">
                <div className="mx-auto max-w-[1600px] space-y-2 sm:space-y-2.5">
                    <div className="bg-white dark:bg-[#111622] rounded-xl sm:rounded-2xl shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.10)] border border-slate-200 dark:border-slate-800 p-3 sm:p-4 space-y-2.5 sm:space-y-3 transition-colors duration-300">
                        <ApplicationListView
                            applications={applications}
                            filters={filters}
                            setFilters={setFilters}
                            onNewApplication={handleNewApplication}
                            stalls={stalls}
                            onDeleteApplication={handleDeleteApplication}
                            isDeleting={isDeleting}
                            isLimitReached={isPendingLimitReached}
                        />
                    </div>
                </div>
            </div>

            <PendingApplicationLimitModal
                open={showLimitModal}
                onOpenChange={setShowLimitModal}
                pendingApplications={pendingApplications}
                maxLimit={3}
            />

            {(() => {
                const hasActiveApplications = applications.some((app) => {
                    const s = app.status?.toLowerCase();
                    return s === 'pending' || s === 'under_review';
                });

                if (hasActiveApplications) return null;

                const rejApp = applications.find(
                    (app) => app.status?.toLowerCase() === 'rejected',
                );
                if (!rejApp) return null;

                return (
                    <ApplicationUnselectedModal
                        vendor={
                            vendorData
                                ? { vendor_id: 0, first_name: vendorData.name }
                                : undefined
                        }
                        statusDetails={{
                            application_id: Number(rejApp.id),
                            stall_number: rejApp.stallNumber,
                            establishment_name:
                                rejApp.stallLocation || 'Market',
                            application_status: 'rejected',
                            rejection_reason:
                                (rejApp as any).rejection_reason ||
                                'Application was rejected by the Market Supervisor.',
                        }}
                        onDismissAndApply={() => {
                            handleDeleteApplication(rejApp.id);
                        }}
                    />
                );
            })()}
        </>
    );
}

RentalApplicationPage.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);
