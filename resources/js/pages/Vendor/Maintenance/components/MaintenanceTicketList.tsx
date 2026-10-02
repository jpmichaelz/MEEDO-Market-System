import React from 'react';
import { Plus, Wrench } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { MaintenanceStall, MaintenanceTicket } from '@/types';
import { MaintenanceTicketCard } from './MaintenanceTicketCard';

interface MaintenanceTicketListProps {
    tickets: {
        data: MaintenanceTicket[];
        links: Array<{ url: string | null; label: string; active: boolean }>;
        current_page: number;
        last_page: number;
        total: number;
    };
    rentedStalls: MaintenanceStall[];
    filters: {
        status?: string;
        priority?: string;
        issue_type?: string;
        search?: string;
    };
    onPageChange: (url: string) => void;
    onOpenCreateModal: () => void;
    onPreviewPhoto: (url: string) => void;
}

export const MaintenanceTicketList: React.FC<MaintenanceTicketListProps> = ({
    tickets,
    rentedStalls,
    filters,
    onPageChange,
    onOpenCreateModal,
    onPreviewPhoto,
}) => {
    if (tickets.data.length === 0) {
        return (
            <div className="bg-white dark:bg-[#111622] rounded-xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-10 text-center shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.10)]">
                <div className="mx-auto w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 flex items-center justify-center text-blue-600 dark:text-blue-400 mb-3 shadow-xs">
                    <Wrench className="h-6 w-6 sm:h-7 sm:w-7" />
                </div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                    No Maintenance Tickets Found
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto mt-1 leading-relaxed">
                    {filters.search || filters.status || filters.priority
                        ? 'No incident reports match your current search or filters. Try resetting your filter selections.'
                        : 'You currently have no active or historical maintenance reports filed. Everything is in order!'}
                </p>
                {rentedStalls.length > 0 && !filters.search && !filters.status && (
                    <Button
                        onClick={onOpenCreateModal}
                        className="mt-4 bg-blue-600 hover:bg-blue-700 active:scale-98 text-white rounded-xl text-xs sm:text-sm font-semibold h-10 px-4 cursor-pointer"
                    >
                        <Plus className="mr-1.5 h-4 w-4" /> Report an Issue
                    </Button>
                )}
            </div>
        );
    }

    return (
        <div className="space-y-3 sm:space-y-3.5">
            {tickets.data.map((ticket) => (
                <MaintenanceTicketCard
                    key={ticket.ticket_id}
                    ticket={ticket}
                    onPreviewPhoto={onPreviewPhoto}
                />
            ))}

            {/* Pagination */}
            {tickets.last_page > 1 && (
                <div className="flex flex-wrap items-center justify-center gap-1.5 pt-3 sm:pt-4">
                    {tickets.links.map((link, idx) => (
                        <Button
                            key={idx}
                            variant={link.active ? 'default' : 'outline'}
                            size="sm"
                            disabled={!link.url}
                            onClick={() => link.url && onPageChange(link.url)}
                            dangerouslySetInnerHTML={{ __html: link.label }}
                            className={`rounded-xl text-xs h-8 px-2.5 sm:px-3 ${link.active ? 'bg-blue-600 text-white' : ''}`}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};
