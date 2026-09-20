import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

import { toast } from 'sonner';
import { route } from 'ziggy-js';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';

import ApplicationUnselectedModal from '../components/ApplicationUnselectedModal';
import ApplicationListView from './components/ApplicationListView';
import FormView from './components/FormView';
import { LoadingState } from './components/LoadingState';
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
    { title: 'Rental Applications', href: '/vendor/rental-application' },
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

    const formState = useRentalApplicationForm(vendorData);

    const handleNewApplication = () => {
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
    if (showForm) {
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
            <Head title="Rental Applications" />

            <div className="min-h-screen bg-slate-100/80 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 p-1 sm:p-1.5 md:p-2 transition-colors duration-300">
                <div className="mx-auto max-w-[1600px] space-y-2 sm:space-y-2.5">
                    <div className="bg-slate-50/90 dark:bg-[#111622] rounded-xl sm:rounded-2xl shadow-xs border border-slate-200/90 dark:border-slate-800 p-3 sm:p-4 md:p-5 space-y-3 sm:space-y-4 transition-colors duration-300">
                        <ApplicationListView
                            applications={applications}
                            filters={filters}
                            setFilters={setFilters}
                            onNewApplication={handleNewApplication}
                            stalls={stalls}
                            onDeleteApplication={handleDeleteApplication}
                            isDeleting={isDeleting}
                        />
                    </div>
                </div>
            </div>

            {applications.find((app) => app.status?.toLowerCase() === 'rejected') && (
                <ApplicationUnselectedModal
                    vendor={vendorData ? { vendor_id: 0, first_name: vendorData.name } : undefined}
                    statusDetails={(() => {
                        const rejApp = applications.find((app) => app.status?.toLowerCase() === 'rejected');
                        return rejApp ? {
                            application_id: Number(rejApp.id),
                            stall_number: rejApp.stallNumber,
                            establishment_name: rejApp.stallLocation || 'Market',
                            application_status: 'rejected',
                            rejection_reason: (rejApp as any).rejection_reason || 'Application was rejected by the Market Supervisor.',
                        } : null;
                    })()}
                    onDismissAndApply={() => {
                        const rejApp = applications.find((app) => app.status?.toLowerCase() === 'rejected');
                        if (rejApp) handleDeleteApplication(rejApp.id);
                    }}
                />
            )}
        </>
    );
}

RentalApplicationPage.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);
