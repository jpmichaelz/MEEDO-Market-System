import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type {
    BreadcrumbItem,
    MaintenanceCounts,
    MaintenanceStall,
    MaintenanceTicket,
} from '@/types';
import { MaintenanceHeader } from './components/MaintenanceHeader';
import { MaintenanceFilters } from './components/MaintenanceFilters';
import { MaintenanceTicketList } from './components/MaintenanceTicketList';
import { ReportMaintenanceModal } from './components/ReportMaintenanceModal';
import { PhotoLightboxModal } from './components/PhotoLightboxModal';

interface Props {
    tickets: {
        data: MaintenanceTicket[];
        links: Array<{ url: string | null; label: string; active: boolean }>;
        current_page: number;
        last_page: number;
        total: number;
    };
    counts: MaintenanceCounts;
    rentedStalls: MaintenanceStall[];
    filters: {
        status?: string;
        priority?: string;
        issue_type?: string;
        search?: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/vendor/dashboard' },
    { title: 'Stall Maintenance', href: '/vendor/maintenance-tickets' },
];

function VendorMaintenanceIndex({
    tickets,
    counts,
    rentedStalls,
    filters,
}: Props) {
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [previewPhotoUrl, setPreviewPhotoUrl] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState(filters.search || '');

    const handleFilterChange = (key: string, value: string) => {
        router.get(
            '/vendor/maintenance-tickets',
            { ...filters, [key]: value, page: 1 },
            { preserveState: true, preserveScroll: true }
        );
    };

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleFilterChange('search', searchQuery);
    };

    const handlePageChange = (url: string) => {
        router.get(url, {}, { preserveScroll: true, preserveState: true });
    };

    return (
        <>
            <Head title="Stall Maintenance & Incident Reports" />

            <div className="p-3 sm:p-4 md:p-6 bg-slate-100/90 dark:bg-[#0b0f19] min-h-screen transition-colors duration-300">
                <div className="mx-auto max-w-[1600px] space-y-4 sm:space-y-5">
                    {/* Header Banner & Summary Metrics */}
                    <MaintenanceHeader
                        counts={counts}
                        rentedStalls={rentedStalls}
                        currentStatusFilter={filters.status || 'all'}
                        onStatusFilterChange={(status) => handleFilterChange('status', status)}
                        onOpenCreateModal={() => setIsCreateOpen(true)}
                    />

                    {/* Filter & Search Bar */}
                    <MaintenanceFilters
                        statusFilter={filters.status}
                        priorityFilter={filters.priority}
                        searchQuery={searchQuery}
                        onSearchQueryChange={setSearchQuery}
                        onSearchSubmit={handleSearchSubmit}
                        onFilterChange={handleFilterChange}
                    />

                    {/* Tickets List & Pagination */}
                    <MaintenanceTicketList
                        tickets={tickets}
                        rentedStalls={rentedStalls}
                        filters={filters}
                        onPageChange={handlePageChange}
                        onOpenCreateModal={() => setIsCreateOpen(true)}
                        onPreviewPhoto={(url) => setPreviewPhotoUrl(url)}
                    />
                </div>
            </div>

            {/* Report New Issue Modal */}
            <ReportMaintenanceModal
                open={isCreateOpen}
                onOpenChange={setIsCreateOpen}
                rentedStalls={rentedStalls}
                onPreviewPhoto={(url) => setPreviewPhotoUrl(url)}
            />

            {/* Photo Lightbox Dialog */}
            <PhotoLightboxModal
                photoUrl={previewPhotoUrl}
                onClose={() => setPreviewPhotoUrl(null)}
            />
        </>
    );
}

VendorMaintenanceIndex.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default VendorMaintenanceIndex;
