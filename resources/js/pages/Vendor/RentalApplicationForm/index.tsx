import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';
import { route } from 'ziggy-js';

import ApplicationListView from './components/ApplicationListView';
import FormView from './components/FormView';
import { LoadingState } from './components/LoadingState';
import { useRentalApplicationForm } from './handlers/formHandler';

import type {
    Application,
    Filters,
    PageProps,
    RentalApplicationData,
    Stall,
} from './types';

// Constants
const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Rental Applications', href: '/vendor/rental-application' },
];

interface RentalApplicationPageProps {
    vendorData?: RentalApplicationData;
    stalls: Stall[];
    applications?: Application[];
}

// Main component
export default function RentalApplicationPage({
    vendorData,
    stalls,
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

    const formState = useRentalApplicationForm(vendorData);

    const handleNewApplication = () => {
        formState.resetForm();
        setIsLoading(true);
        setTimeout(() => {
            setIsLoading(false);
            setShowForm(true);
        }, 500);
    };

    const handleDeleteApplication = (applicationId: string) => {
        router.delete(
            route('vendor.rental-application.destroy', applicationId),
            {
                onSuccess: () => {
                    // Inertia will automatically refresh the page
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
                onBackToList={() => setShowForm(false)}
                formState={formState}
            />
        );
    }

    // Default view - show application list
    return (
        <>
            <Head title="Rental Applications" />

            <LoadingState
                isLoading={isLoading}
                message="Loading Rental Application..."
            />

            <div className="p-3 sm:p-4 lg:p-6 bg-[#F1F5F9] dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 min-h-screen transition-colors duration-300">
                <div className="max-w-[1600px] mx-auto">
                    <div className="bg-white/90 dark:bg-[#111622] rounded-xl sm:rounded-2xl shadow-xs border border-slate-200/90 dark:border-slate-800 p-3.5 sm:p-6 space-y-4 sm:space-y-6 transition-colors duration-300">
                        <ApplicationListView
                            applications={applications}
                            filters={filters}
                            setFilters={setFilters}
                            onNewApplication={handleNewApplication}
                            stalls={stalls}
                            onDeleteApplication={handleDeleteApplication}
                        />
                    </div>
                </div>
            </div>
        </>
    );
}

RentalApplicationPage.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);
