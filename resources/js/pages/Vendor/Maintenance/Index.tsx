import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type {
    BreadcrumbItem,
    MaintenanceCounts,
    MaintenanceStall,
    MaintenanceTicket,
} from '@/types';
import { Head } from '@inertiajs/react';
import React, { useMemo, useState } from 'react';
import { MaintenanceFilters } from './components/MaintenanceFilters';
import { MaintenanceHeader } from './components/MaintenanceHeader';
import { MaintenanceTicketList } from './components/MaintenanceTicketList';
import { PhotoLightboxModal } from './components/PhotoLightboxModal';
import { ReportMaintenanceModal } from './components/ReportMaintenanceModal';

interface Props {
    tickets:
        | {
              data: MaintenanceTicket[];
              links?: Array<{
                  url: string | null;
                  label: string;
                  active: boolean;
              }>;
              current_page?: number;
              last_page?: number;
              total?: number;
          }
        | MaintenanceTicket[];
    counts: MaintenanceCounts;
    rentedStalls: MaintenanceStall[];
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/vendor/dashboard' },
    { title: 'Stall Maintenance', href: '/vendor/maintenance-tickets' },
];

function VendorMaintenanceIndex({ tickets, counts, rentedStalls }: Props) {
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [previewPhotoUrl, setPreviewPhotoUrl] = useState<string | null>(null);
    const [selectedStallId, setSelectedStallId] = useState<
        string | number | null
    >(null);

    // Check query params on mount (e.g. from My Stall page shortcut)
    React.useEffect(() => {
        if (typeof window === 'undefined') return;
        const params = new URLSearchParams(window.location.search);
        if (params.get('action') === 'report') {
            const stallIdParam = params.get('stall_id');
            if (stallIdParam) {
                setSelectedStallId(stallIdParam);
            }
            setIsCreateOpen(true);
            // Clean up the URL query params without reloading to maintain clean URL rule
            window.history.replaceState({}, '', window.location.pathname);
        }
    }, []);

    // Pure local React filter state (keeps URL clean as /vendor/maintenance-tickets)
    const [filters, setFilters] = useState({
        status: 'all',
        priority: 'all',
        search: '',
    });

    const handleFilterChange = (key: string, value: string) => {
        setFilters((prev) => ({
            ...prev,
            [key]: value,
        }));
    };

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
    };

    // Extract raw tickets list
    const rawTickets: MaintenanceTicket[] = useMemo(() => {
        if (Array.isArray(tickets)) return tickets;
        return tickets?.data || [];
    }, [tickets]);

    // Instant in-memory client-side filtering
    const filteredTickets = useMemo(() => {
        return rawTickets.filter((ticket) => {
            if (
                filters.status &&
                filters.status !== 'all' &&
                (ticket.status || '').toLowerCase() !==
                    filters.status.toLowerCase()
            ) {
                return false;
            }
            if (
                filters.priority &&
                filters.priority !== 'all' &&
                (ticket.priority || '').toLowerCase() !==
                    filters.priority.toLowerCase()
            ) {
                return false;
            }
            if (filters.search && filters.search.trim() !== '') {
                const q = filters.search.toLowerCase();
                const ticketNum = (ticket.ticket_number || '').toLowerCase();
                const title = (ticket.title || '').toLowerCase();
                const stallNum = (
                    ticket.stall?.stall_number || ''
                ).toLowerCase();
                const issueType = (ticket.issue_type || '').toLowerCase();

                return (
                    ticketNum.includes(q) ||
                    title.includes(q) ||
                    stallNum.includes(q) ||
                    issueType.includes(q)
                );
            }
            return true;
        });
    }, [rawTickets, filters]);

    const ticketListPayload = {
        data: filteredTickets,
        links: [],
        current_page: 1,
        last_page: 1,
        total: filteredTickets.length,
    };

    return (
        <>
            <Head title="Stall Maintenance & Incident Reports" />

            <div className="w-full text-slate-900 dark:text-slate-100 transition-colors duration-300">
                <div className="mx-auto max-w-[1600px] space-y-2.5 sm:space-y-3">
                    {/* Header Banner & Summary Metrics */}
                    <MaintenanceHeader
                        counts={counts}
                        rentedStalls={rentedStalls}
                        currentStatusFilter={filters.status}
                        onStatusFilterChange={(status) =>
                            handleFilterChange('status', status)
                        }
                        onOpenCreateModal={() => setIsCreateOpen(true)}
                    />

                    {/* Filter & Search Bar */}
                    <MaintenanceFilters
                        statusFilter={filters.status}
                        priorityFilter={filters.priority}
                        searchQuery={filters.search}
                        onSearchQueryChange={(query) =>
                            handleFilterChange('search', query)
                        }
                        onSearchSubmit={handleSearchSubmit}
                        onFilterChange={handleFilterChange}
                    />

                    {/* Tickets List */}
                    <MaintenanceTicketList
                        tickets={ticketListPayload}
                        rentedStalls={rentedStalls}
                        filters={filters}
                        onPageChange={() => {}}
                        onOpenCreateModal={() => setIsCreateOpen(true)}
                        onPreviewPhoto={(url) => setPreviewPhotoUrl(url)}
                    />
                </div>
            </div>

            {/* Report New Issue Modal */}
            <ReportMaintenanceModal
                open={isCreateOpen}
                onOpenChange={(open) => {
                    setIsCreateOpen(open);
                    if (!open) setSelectedStallId(null);
                }}
                rentedStalls={rentedStalls}
                initialStallId={selectedStallId}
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
