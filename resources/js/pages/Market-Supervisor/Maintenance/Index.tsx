import { Head, useForm } from '@inertiajs/react';
import {
    AlertCircle,
    Building2,
    CheckCircle2,
    Clock,
    Eye,
    Flame,
    Layers,
    Loader2,
    Phone,
    Search,
    ShieldAlert,
    Sparkles,
    User,
    Wrench,
    X,
    XCircle,
    Zap,
} from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { enqueueOutboxItem, generateClientUuid } from '@/services/offlineDb';
import type {
    BreadcrumbItem,
    MaintenanceCounts,
    MaintenanceStaff,
    MaintenanceTicket,
    TicketIssueType,
    TicketPriority,
    TicketStatus,
} from '@/types';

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
    staffList: MaintenanceStaff[];
    filters?: {
        status?: string;
        priority?: string;
        issue_type?: string;
        search?: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/market-supervisor/dashboard' },
    {
        title: 'Maintenance Workspace',
        href: '/market-supervisor/maintenance-tickets',
    },
];

function SupervisorMaintenanceIndex({ tickets, counts, staffList }: Props) {
    const [selectedTicket, setSelectedTicket] =
        useState<MaintenanceTicket | null>(null);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [lightboxPhotoUrl, setLightboxPhotoUrl] = useState<string | null>(
        null,
    );

    // Pure local React filter state (keeps URL clean as /market-supervisor/maintenance-tickets)
    const [filters, setFilters] = useState({
        status: 'all',
        priority: 'all',
        issue_type: 'all',
        search: '',
    });
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const PAGE_SIZE = 15;

    const { data, setData, patch, processing, errors, reset } = useForm<{
        status: TicketStatus;
        priority: TicketPriority;
        assigned_staff_id: string;
        resolution_notes: string;
    }>({
        status: 'pending',
        priority: 'medium',
        assigned_staff_id: '',
        resolution_notes: '',
    });

    const openDrawer = (ticket: MaintenanceTicket) => {
        setSelectedTicket(ticket);
        setData({
            status: ticket.status,
            priority: ticket.priority,
            assigned_staff_id: ticket.assigned_staff_id
                ? String(ticket.assigned_staff_id)
                : '',
            resolution_notes: ticket.resolution_notes || '',
        });
        setIsDrawerOpen(true);
    };

    const handleUpdateTicket = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedTicket) return;

        // If currently offline, queue into IndexedDB Outbox
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
            const clientUuid = generateClientUuid();
            await enqueueOutboxItem({
                client_uuid: clientUuid,
                action_type: 'supervisor_ticket_status',
                title: `Ticket #${selectedTicket.ticket_number} Updated`,
                subtitle: `Status: ${data.status} • Urgency: ${data.priority}`,
                payload: {
                    ticket_id: selectedTicket.ticket_id,
                    status: data.status,
                    assigned_staff_id: data.assigned_staff_id || null,
                    supervisor_notes: data.resolution_notes,
                },
            });

            toast.success(
                `Ticket #${selectedTicket.ticket_number} update saved offline. Queued for sync.`,
            );
            setIsDrawerOpen(false);
            setSelectedTicket(null);
            return;
        }

        patch(
            `/market-supervisor/maintenance-tickets/${selectedTicket.ticket_id}`,
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success(
                        `Ticket ${selectedTicket.ticket_number} updated successfully!`,
                    );
                    setIsDrawerOpen(false);
                    setSelectedTicket(null);
                },
                onError: () => {
                    toast.error(
                        'Failed to update ticket. Please check inputs.',
                    );
                },
            },
        );
    };

    const handleFilterChange = (key: string, value: string) => {
        setFilters((prev) => ({
            ...prev,
            [key]: value,
        }));
        setCurrentPage(1);
    };

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleFilterChange('search', searchQuery);
    };

    const handleResetFilters = () => {
        setFilters({
            status: 'all',
            priority: 'all',
            issue_type: 'all',
            search: '',
        });
        setSearchQuery('');
        setCurrentPage(1);
    };

    // Extract raw tickets list
    const rawTickets: MaintenanceTicket[] = React.useMemo(() => {
        if (Array.isArray(tickets)) return tickets;
        return tickets?.data || [];
    }, [tickets]);

    const totalTickets = React.useMemo(() => {
        if (Array.isArray(tickets)) return tickets.length;
        return tickets?.total ?? rawTickets.length;
    }, [tickets, rawTickets.length]);

    // Instant in-memory client-side filtering without reloading or changing URL
    const filteredTickets = React.useMemo(() => {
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
            if (
                filters.issue_type &&
                filters.issue_type !== 'all' &&
                (ticket.issue_type || '').toLowerCase() !==
                    filters.issue_type.toLowerCase()
            ) {
                return false;
            }
            if (filters.search && filters.search.trim() !== '') {
                const searchLower = filters.search.trim().toLowerCase();
                const ticketNum = (ticket.ticket_number || '').toLowerCase();
                const title = (ticket.title || '').toLowerCase();
                const description = (ticket.description || '').toLowerCase();
                const stallNumber = (
                    ticket.stall?.stall_number || ''
                ).toLowerCase();
                const vendorName =
                    `${ticket.vendor?.first_name || ''} ${ticket.vendor?.last_name || ''}`.toLowerCase();
                const staffName =
                    `${ticket.assigned_staff?.first_name || ''} ${ticket.assigned_staff?.last_name || ''}`.toLowerCase();

                const match =
                    ticketNum.includes(searchLower) ||
                    title.includes(searchLower) ||
                    description.includes(searchLower) ||
                    stallNumber.includes(searchLower) ||
                    vendorName.includes(searchLower) ||
                    staffName.includes(searchLower);

                if (!match) return false;
            }
            return true;
        });
    }, [rawTickets, filters]);

    // Client-side pagination
    const totalPages = Math.max(
        1,
        Math.ceil(filteredTickets.length / PAGE_SIZE),
    );
    const paginatedTickets = React.useMemo(() => {
        const start = (currentPage - 1) * PAGE_SIZE;
        return filteredTickets.slice(start, start + PAGE_SIZE);
    }, [filteredTickets, currentPage, PAGE_SIZE]);

    const getStatusBadge = (status: TicketStatus) => {
        switch (status) {
            case 'pending':
                return (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 border border-amber-200 text-amber-700 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-300">
                        <Clock className="w-3 h-3 text-amber-500 animate-pulse" />{' '}
                        Pending Review
                    </span>
                );
            case 'in_progress':
                return (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 border border-blue-200 text-blue-700 dark:bg-blue-950/40 dark:border-blue-800 dark:text-blue-300">
                        <Wrench className="w-3 h-3 text-blue-500 animate-spin" />{' '}
                        In Progress
                    </span>
                );
            case 'resolved':
                return (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 border border-emerald-200 text-emerald-700 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-300">
                        <CheckCircle2 className="w-3 h-3 text-emerald-500" />{' '}
                        Resolved
                    </span>
                );
            case 'cancelled':
                return (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 border border-slate-300 text-slate-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300">
                        <XCircle className="w-3 h-3 text-slate-400" /> Cancelled
                    </span>
                );
        }
    };

    const getPriorityBadge = (priority: TicketPriority) => {
        switch (priority) {
            case 'urgent':
                return (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 border border-rose-300 text-rose-700 dark:bg-rose-950/50 dark:border-rose-800 dark:text-rose-300 animate-pulse">
                        <ShieldAlert className="w-3 h-3 text-rose-600" /> Urgent
                    </span>
                );
            case 'high':
                return (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-orange-50 border border-orange-200 text-orange-700 dark:bg-orange-950/40 dark:border-orange-800 dark:text-orange-300">
                        High Priority
                    </span>
                );
            case 'medium':
                return (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700">
                        Medium
                    </span>
                );
            case 'low':
                return (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-50 text-slate-500 border border-slate-200 dark:bg-slate-900 dark:text-slate-400 dark:border-slate-800">
                        Low
                    </span>
                );
        }
    };

    const getIssueIcon = (type: TicketIssueType) => {
        switch (type) {
            case 'electrical':
                return <Zap className="h-3.5 w-3.5 text-amber-500" />;
            case 'plumbing':
                return <Wrench className="h-3.5 w-3.5 text-blue-500" />;
            case 'roof_leak':
                return <Layers className="h-3.5 w-3.5 text-indigo-500" />;
            case 'structural':
                return <Building2 className="h-3.5 w-3.5 text-stone-500" />;
            case 'pest_control':
                return <Flame className="h-3.5 w-3.5 text-red-500" />;
            case 'cleanliness':
                return <Sparkles className="h-3.5 w-3.5 text-teal-500" />;
            default:
                return <AlertCircle className="h-3.5 w-3.5 text-zinc-500" />;
        }
    };

    const getCategoryBadge = (type: TicketIssueType) => {
        switch (type) {
            case 'electrical':
                return (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200/80 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60">
                        <Zap className="h-3 w-3 text-amber-500" /> Electrical
                    </span>
                );
            case 'plumbing':
                return (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200/80 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800/60">
                        <Wrench className="h-3 w-3 text-blue-500" /> Plumbing
                    </span>
                );
            case 'roof_leak':
                return (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200/80 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-800/60">
                        <Layers className="h-3 w-3 text-indigo-500" /> Roof Leak
                    </span>
                );
            case 'structural':
                return (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-stone-100 text-stone-700 border border-stone-200/80 dark:bg-stone-900/40 dark:text-stone-300 dark:border-stone-800/60">
                        <Building2 className="h-3 w-3 text-stone-500" />{' '}
                        Structural
                    </span>
                );
            case 'pest_control':
                return (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-red-50 text-red-700 border border-red-200/80 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800/60">
                        <Flame className="h-3 w-3 text-red-500" /> Pest Control
                    </span>
                );
            case 'cleanliness':
                return (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-teal-50 text-teal-700 border border-teal-200/80 dark:bg-teal-950/40 dark:text-teal-300 dark:border-teal-800/60">
                        <Sparkles className="h-3 w-3 text-teal-500" />{' '}
                        Cleanliness
                    </span>
                );
            default:
                return (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200/80 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700/60">
                        <AlertCircle className="h-3 w-3 text-slate-500" /> Other
                    </span>
                );
        }
    };

    return (
        <>
            <Head title="Stall Maintenance & Incident Management" />

            <div className="w-full bg-slate-100/80 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 p-1 sm:p-1.5 md:p-2 pb-24 sm:pb-28 md:pb-3 transition-colors duration-300">
                <div className="mx-auto max-w-[1600px] space-y-2 sm:space-y-2.5">
                    {/* Top unified container – Header and KPI Summary Cards */}
                    <div className="rounded-xl border border-slate-200/80 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-2xs dark:shadow-xl overflow-hidden transition-colors duration-300">
                        {/* Header section - Refined neutral surface matching Manage Vendors / Rental Applications */}
                        <div className="relative border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40 px-3 sm:px-3.5 py-2 sm:py-2.5 transition-colors duration-300">
                            <div className="relative flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                {/* Title + Subtext */}
                                <div className="flex flex-col">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <div className="h-6 w-6 rounded-md bg-blue-50 dark:bg-blue-950/60 border border-blue-200/80 dark:border-blue-800/60 flex items-center justify-center text-blue-600 dark:text-blue-400">
                                            <Wrench className="w-3.5 h-3.5" />
                                        </div>
                                        <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 transition-colors duration-300">
                                            Stall Maintenance & Incident
                                            Workspace
                                        </h1>

                                        <span className="rounded-md border border-blue-200/80 bg-blue-50/90 px-2 py-0.5 text-[11px] font-semibold text-blue-700 dark:border-blue-800/60 dark:bg-blue-950/50 dark:text-blue-300 transition-colors duration-300">
                                            {totalTickets}{' '}
                                            {totalTickets === 1
                                                ? 'Incident'
                                                : 'Incidents'}{' '}
                                            Logged
                                        </span>

                                        {counts.urgent && counts.urgent > 0 ? (
                                            <span className="inline-flex items-center gap-1 rounded-md border border-rose-300 bg-rose-50 px-2 py-0.5 text-[11px] font-bold text-rose-800 dark:border-rose-800/60 dark:bg-rose-950/50 dark:text-rose-300">
                                                <ShieldAlert className="h-3 w-3 text-rose-600 animate-bounce" />
                                                {counts.urgent} Urgent
                                            </span>
                                        ) : null}
                                    </div>

                                    <p className="mt-0.5 text-[11px] sm:text-xs font-normal text-slate-500 dark:text-slate-400 transition-colors duration-300">
                                        Triage vendor incident reports, assign
                                        repair technicians, update job statuses,
                                        and record resolution notes.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Interactive Summary Action Cards */}
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 sm:gap-3 px-2.5 sm:px-3 py-2 sm:py-2.5 bg-white dark:bg-[#161B26]">
                            {/* Total Tickets */}
                            <button
                                type="button"
                                onClick={() => {
                                    setFilters((prev) => ({
                                        ...prev,
                                        status: 'all',
                                        priority: 'all',
                                    }));
                                    setCurrentPage(1);
                                }}
                                className={`group relative flex flex-col justify-between p-2.5 sm:p-3 rounded-xl border-2 transition-all duration-200 text-left cursor-pointer ${
                                    filters.status === 'all' &&
                                    filters.priority !== 'urgent'
                                        ? 'bg-blue-300/40 dark:bg-blue-900/50 border-blue-600 ring-2 ring-blue-500/30 dark:border-blue-400'
                                        : 'bg-blue-300/20 hover:bg-blue-300/35 dark:bg-blue-950/40 dark:hover:bg-blue-900/40 border-blue-300/70 dark:border-blue-700/60'
                                }`}
                            >
                                <div className="flex items-center justify-between gap-1">
                                    <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-blue-900 dark:text-blue-300 truncate">
                                        Total Tickets
                                    </span>
                                    <div className="p-1 rounded-md bg-white/80 dark:bg-slate-900/80 text-blue-700 dark:text-blue-300 shadow-xs shrink-0">
                                        <Layers className="w-3.5 h-3.5" />
                                    </div>
                                </div>
                                <div className="mt-1 flex items-baseline justify-between gap-1">
                                    <span className="text-base sm:text-lg font-bold tracking-tight text-blue-950 dark:text-blue-200">
                                        {counts.total}
                                    </span>
                                    <span
                                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-semibold border truncate ${
                                            filters.status === 'all' &&
                                            filters.priority !== 'urgent'
                                                ? 'bg-blue-600 text-white border-blue-600 dark:bg-blue-500 shadow-xs'
                                                : 'text-blue-800 dark:text-blue-300 bg-white/75 dark:bg-slate-900/60 border-blue-200 dark:border-blue-800'
                                        }`}
                                    >
                                        All logs
                                    </span>
                                </div>
                            </button>

                            {/* Pending Review */}
                            <button
                                type="button"
                                onClick={() => {
                                    handleFilterChange(
                                        'status',
                                        filters.status === 'pending'
                                            ? 'all'
                                            : 'pending',
                                    );
                                }}
                                className={`group relative flex flex-col justify-between p-2.5 sm:p-3 rounded-xl border-2 transition-all duration-200 text-left cursor-pointer ${
                                    filters.status === 'pending'
                                        ? 'bg-amber-300/40 dark:bg-amber-900/50 border-amber-600 ring-2 ring-amber-500/30 dark:border-amber-400'
                                        : 'bg-amber-300/20 hover:bg-amber-300/35 dark:bg-amber-950/40 dark:hover:bg-amber-900/40 border-amber-300/70 dark:border-amber-700/60'
                                }`}
                            >
                                <div className="flex items-center justify-between gap-1">
                                    <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-amber-900 dark:text-amber-300 truncate">
                                        Pending Review
                                    </span>
                                    <div className="p-1 rounded-md bg-white/80 dark:bg-slate-900/80 text-amber-700 dark:text-amber-300 shadow-xs shrink-0">
                                        <Clock className="w-3.5 h-3.5" />
                                    </div>
                                </div>
                                <div className="mt-1 flex items-baseline justify-between gap-1">
                                    <span className="text-base sm:text-lg font-bold tracking-tight text-amber-950 dark:text-amber-200">
                                        {counts.pending}
                                    </span>
                                    <span
                                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-semibold border truncate ${
                                            filters.status === 'pending'
                                                ? 'bg-amber-600 text-white border-amber-600 dark:bg-amber-500 shadow-xs'
                                                : 'text-amber-800 dark:text-amber-300 bg-white/75 dark:bg-slate-900/60 border-amber-200 dark:border-amber-800'
                                        }`}
                                    >
                                        {counts.pending > 0 && (
                                            <span className="relative flex h-1.5 w-1.5 shrink-0">
                                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                                                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-amber-500" />
                                            </span>
                                        )}
                                        {counts.pending > 0
                                            ? 'Needs triage'
                                            : 'All clear'}
                                    </span>
                                </div>
                            </button>

                            {/* In Progress */}
                            <button
                                type="button"
                                onClick={() => {
                                    handleFilterChange(
                                        'status',
                                        filters.status === 'in_progress'
                                            ? 'all'
                                            : 'in_progress',
                                    );
                                }}
                                className={`group relative flex flex-col justify-between p-2.5 sm:p-3 rounded-xl border-2 transition-all duration-200 text-left cursor-pointer ${
                                    filters.status === 'in_progress'
                                        ? 'bg-blue-300/40 dark:bg-blue-900/50 border-blue-600 ring-2 ring-blue-500/30 dark:border-blue-400'
                                        : 'bg-blue-300/20 hover:bg-blue-300/35 dark:bg-blue-950/40 dark:hover:bg-blue-900/40 border-blue-300/70 dark:border-blue-700/60'
                                }`}
                            >
                                <div className="flex items-center justify-between gap-1">
                                    <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-blue-900 dark:text-blue-300 truncate">
                                        In Progress
                                    </span>
                                    <div className="p-1 rounded-md bg-white/80 dark:bg-slate-900/80 text-blue-700 dark:text-blue-300 shadow-xs shrink-0">
                                        <Wrench className="w-3.5 h-3.5" />
                                    </div>
                                </div>
                                <div className="mt-1 flex items-baseline justify-between gap-1">
                                    <span className="text-base sm:text-lg font-bold tracking-tight text-blue-950 dark:text-blue-200">
                                        {counts.in_progress}
                                    </span>
                                    <span
                                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-semibold border truncate ${
                                            filters.status === 'in_progress'
                                                ? 'bg-blue-600 text-white border-blue-600 dark:bg-blue-500 shadow-xs'
                                                : 'text-blue-800 dark:text-blue-300 bg-white/75 dark:bg-slate-900/60 border-blue-200 dark:border-blue-800'
                                        }`}
                                    >
                                        Active repair
                                    </span>
                                </div>
                            </button>

                            {/* Resolved */}
                            <button
                                type="button"
                                onClick={() => {
                                    handleFilterChange(
                                        'status',
                                        filters.status === 'resolved'
                                            ? 'all'
                                            : 'resolved',
                                    );
                                }}
                                className={`group relative flex flex-col justify-between p-2.5 sm:p-3 rounded-xl border-2 transition-all duration-200 text-left cursor-pointer ${
                                    filters.status === 'resolved'
                                        ? 'bg-emerald-300/40 dark:bg-emerald-900/50 border-emerald-600 ring-2 ring-emerald-500/30 dark:border-emerald-400'
                                        : 'bg-emerald-300/20 hover:bg-emerald-300/35 dark:bg-emerald-950/40 dark:hover:bg-emerald-900/40 border-emerald-300/70 dark:border-emerald-700/60'
                                }`}
                            >
                                <div className="flex items-center justify-between gap-1">
                                    <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-emerald-900 dark:text-emerald-300 truncate">
                                        Resolved
                                    </span>
                                    <div className="p-1 rounded-md bg-white/80 dark:bg-slate-900/80 text-emerald-700 dark:text-emerald-300 shadow-xs shrink-0">
                                        <CheckCircle2 className="w-3.5 h-3.5" />
                                    </div>
                                </div>
                                <div className="mt-1 flex items-baseline justify-between gap-1">
                                    <span className="text-base sm:text-lg font-bold tracking-tight text-emerald-950 dark:text-emerald-200">
                                        {counts.resolved}
                                    </span>
                                    <span
                                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-semibold border truncate ${
                                            filters.status === 'resolved'
                                                ? 'bg-emerald-600 text-white border-emerald-600 dark:bg-emerald-500 shadow-xs'
                                                : 'text-emerald-800 dark:text-emerald-300 bg-white/75 dark:bg-slate-900/60 border-emerald-200 dark:border-emerald-800'
                                        }`}
                                    >
                                        Completed
                                    </span>
                                </div>
                            </button>

                            {/* Urgent Hazards */}
                            <button
                                type="button"
                                onClick={() =>
                                    handleFilterChange(
                                        'priority',
                                        filters.priority === 'urgent'
                                            ? 'all'
                                            : 'urgent',
                                    )
                                }
                                className={`group relative flex flex-col justify-between p-2.5 sm:p-3 rounded-xl border-2 transition-all duration-200 text-left cursor-pointer col-span-2 sm:col-span-1 ${
                                    filters.priority === 'urgent'
                                        ? 'bg-rose-300/40 dark:bg-rose-900/50 border-rose-600 ring-2 ring-rose-500/30 dark:border-rose-400'
                                        : 'bg-rose-300/20 hover:bg-rose-300/35 dark:bg-rose-950/40 dark:hover:bg-rose-900/40 border-rose-300/70 dark:border-rose-700/60'
                                }`}
                            >
                                <div className="flex items-center justify-between gap-1">
                                    <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-rose-900 dark:text-rose-300 truncate">
                                        Urgent
                                    </span>
                                    <div className="p-1 rounded-md bg-white/80 dark:bg-slate-900/80 text-rose-700 dark:text-rose-300 shadow-xs shrink-0">
                                        <ShieldAlert className="w-3.5 h-3.5" />
                                    </div>
                                </div>
                                <div className="mt-1 flex items-baseline justify-between gap-1">
                                    <span className="text-base sm:text-lg font-bold tracking-tight text-rose-950 dark:text-rose-200">
                                        {counts.urgent ?? 0}
                                    </span>
                                    <span
                                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-semibold border truncate ${
                                            filters.priority === 'urgent'
                                                ? 'bg-rose-600 text-white border-rose-600 dark:bg-rose-500 shadow-xs'
                                                : (counts.urgent ?? 0) > 0
                                                  ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                                                  : 'text-rose-800 dark:text-rose-300 bg-white/75 dark:bg-slate-900/60 border-rose-200 dark:border-rose-800'
                                        }`}
                                    >
                                        {(counts.urgent ?? 0) > 0
                                            ? 'Critical'
                                            : 'None'}
                                    </span>
                                </div>
                            </button>
                        </div>
                    </div>

                    {/* Unified Workspace Container – Filter Bar + Data Table */}
                    <div className="rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-sm dark:shadow-xl overflow-hidden transition-colors duration-300">
                        {/* Integrated Filter Bar */}
                        <div className="bg-white dark:bg-slate-950 border-b border-slate-200/80 dark:border-slate-800 px-3 sm:px-3.5 md:px-4 py-2 sm:py-2.5 transition-colors duration-300">
                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-2 flex-1 w-full">
                                    {/* Search Input */}
                                    <form
                                        onSubmit={handleSearchSubmit}
                                        className="relative flex-1 min-w-[200px]"
                                    >
                                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                                        <Input
                                            type="text"
                                            aria-label="Search maintenance tickets"
                                            placeholder="Search by ticket #, stall, vendor..."
                                            value={searchQuery}
                                            onChange={(e) =>
                                                setSearchQuery(e.target.value)
                                            }
                                            className="h-8 text-xs pl-8 pr-3 bg-white dark:bg-slate-900 border-slate-300/80 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-lg shadow-xs focus-visible:ring-2 focus-visible:ring-blue-500/80 focus-visible:border-blue-500"
                                        />
                                    </form>

                                    {/* Status Filter Dropdown */}
                                    <div className="relative shrink-0">
                                        <select
                                            aria-label="Filter tickets by status"
                                            value={filters.status || 'all'}
                                            onChange={(e) =>
                                                handleFilterChange(
                                                    'status',
                                                    e.target.value,
                                                )
                                            }
                                            className="h-8 px-2.5 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-300/80 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-lg shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-500/80 focus:border-blue-500 transition-all appearance-none pr-7 cursor-pointer"
                                        >
                                            <option value="all">
                                                All Statuses
                                            </option>
                                            <option value="pending">
                                                Pending Review
                                            </option>
                                            <option value="in_progress">
                                                In Progress
                                            </option>
                                            <option value="resolved">
                                                Resolved
                                            </option>
                                            <option value="cancelled">
                                                Cancelled
                                            </option>
                                        </select>
                                        <div className="absolute inset-y-0 right-0 pr-2 flex items-center pointer-events-none text-slate-400">
                                            <svg
                                                className="w-3.5 h-3.5"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={2}
                                                    d="M19 9l-7 7-7-7"
                                                />
                                            </svg>
                                        </div>
                                    </div>

                                    {/* Priority Filter Dropdown */}
                                    <div className="relative shrink-0">
                                        <select
                                            aria-label="Filter tickets by priority"
                                            value={filters.priority || 'all'}
                                            onChange={(e) =>
                                                handleFilterChange(
                                                    'priority',
                                                    e.target.value,
                                                )
                                            }
                                            className="h-8 px-2.5 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-300/80 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-lg shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-500/80 focus:border-blue-500 transition-all appearance-none pr-7 cursor-pointer"
                                        >
                                            <option value="all">
                                                All Priorities
                                            </option>
                                            <option value="urgent">
                                                🚨 Urgent Priority
                                            </option>
                                            <option value="high">
                                                High Priority
                                            </option>
                                            <option value="medium">
                                                Medium Priority
                                            </option>
                                            <option value="low">
                                                Low Priority
                                            </option>
                                        </select>
                                        <div className="absolute inset-y-0 right-0 pr-2 flex items-center pointer-events-none text-slate-400">
                                            <svg
                                                className="w-3.5 h-3.5"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={2}
                                                    d="M19 9l-7 7-7-7"
                                                />
                                            </svg>
                                        </div>
                                    </div>

                                    {/* Category Filter Dropdown */}
                                    <div className="relative shrink-0">
                                        <select
                                            aria-label="Filter tickets by category"
                                            value={filters.issue_type || 'all'}
                                            onChange={(e) =>
                                                handleFilterChange(
                                                    'issue_type',
                                                    e.target.value,
                                                )
                                            }
                                            className="h-8 px-2.5 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-300/80 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-lg shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-500/80 focus:border-blue-500 transition-all appearance-none pr-7 cursor-pointer"
                                        >
                                            <option value="all">
                                                All Categories
                                            </option>
                                            <option value="electrical">
                                                Electrical
                                            </option>
                                            <option value="plumbing">
                                                Plumbing
                                            </option>
                                            <option value="roof_leak">
                                                Roof Leak
                                            </option>
                                            <option value="structural">
                                                Structural
                                            </option>
                                            <option value="pest_control">
                                                Pest Control
                                            </option>
                                            <option value="cleanliness">
                                                Cleanliness
                                            </option>
                                            <option value="other">
                                                Other Issue
                                            </option>
                                        </select>
                                        <div className="absolute inset-y-0 right-0 pr-2 flex items-center pointer-events-none text-slate-400">
                                            <svg
                                                className="w-3.5 h-3.5"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={2}
                                                    d="M19 9l-7 7-7-7"
                                                />
                                            </svg>
                                        </div>

                                        {/* Reset Filter Button */}
                                        {(searchQuery ||
                                            (filters.status &&
                                                filters.status !== 'all') ||
                                            (filters.priority &&
                                                filters.priority !== 'all') ||
                                            (filters.issue_type &&
                                                filters.issue_type !==
                                                    'all')) && (
                                            <button
                                                type="button"
                                                onClick={handleResetFilters}
                                                className="h-8 px-2.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-all flex items-center gap-1 cursor-pointer"
                                            >
                                                <X className="w-3 h-3" />
                                                Reset
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Tickets Table */}
                        <div className="overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                            <Table className="w-full">
                                <TableHeader className="bg-slate-50/80 dark:bg-slate-900/60">
                                    <TableRow className="border-slate-200/80 dark:border-slate-800">
                                        <TableHead className="w-[110px] text-xs font-bold text-slate-700 dark:text-slate-300">
                                            Ticket #
                                        </TableHead>
                                        <TableHead className="w-[180px] text-xs font-bold text-slate-700 dark:text-slate-300">
                                            Stall & Vendor
                                        </TableHead>
                                        <TableHead className="text-xs font-bold text-slate-700 dark:text-slate-300">
                                            Issue Summary
                                        </TableHead>
                                        <TableHead className="w-[130px] text-xs font-bold text-slate-700 dark:text-slate-300">
                                            Status
                                        </TableHead>
                                        <TableHead className="w-[120px] text-xs font-bold text-slate-700 dark:text-slate-300">
                                            Reported Date
                                        </TableHead>
                                        <TableHead className="text-right text-xs font-bold text-slate-700 dark:text-slate-300 w-[90px]">
                                            Action
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {paginatedTickets.length === 0 ? (
                                        <TableRow>
                                            <TableCell
                                                colSpan={6}
                                                className="text-center py-12 text-slate-500 text-sm"
                                            >
                                                <div className="mx-auto w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800/60 flex items-center justify-center mb-2.5">
                                                    <Wrench className="h-6 w-6 text-slate-400" />
                                                </div>
                                                No maintenance incident tickets
                                                found matching your query.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        paginatedTickets.map((ticket) => (
                                            <TableRow
                                                key={ticket.ticket_id}
                                                className="hover:bg-slate-50/80 dark:hover:bg-slate-850/60 transition-colors cursor-pointer border-slate-100 dark:border-slate-800/60 group"
                                                onClick={() =>
                                                    openDrawer(ticket)
                                                }
                                            >
                                                <TableCell className="whitespace-nowrap font-mono font-medium text-xs text-slate-900 dark:text-slate-100">
                                                    <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700/80 text-[11px] font-semibold">
                                                        {ticket.ticket_number}
                                                    </span>
                                                </TableCell>

                                                <TableCell className="whitespace-nowrap">
                                                    <div className="flex flex-col">
                                                        <div className="flex items-center gap-1.5">
                                                            <span className="font-semibold text-xs text-slate-900 dark:text-white">
                                                                Stall #
                                                                {ticket.stall
                                                                    ?.stall_number ||
                                                                    'N/A'}
                                                            </span>
                                                            {ticket.stall
                                                                ?.establishment
                                                                ?.name && (
                                                                <span className="text-[10px] text-slate-400 dark:text-slate-500 font-normal">
                                                                    (
                                                                    {
                                                                        ticket
                                                                            .stall
                                                                            .establishment
                                                                            .name
                                                                    }
                                                                    )
                                                                </span>
                                                            )}
                                                        </div>
                                                        <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                                                            <User className="w-3 h-3 text-slate-400 shrink-0" />
                                                            {ticket.vendor
                                                                ? `${ticket.vendor.first_name} ${ticket.vendor.last_name}`
                                                                : 'Unregistered Vendor'}
                                                        </span>
                                                    </div>
                                                </TableCell>

                                                <TableCell>
                                                    <div className="flex flex-col gap-1">
                                                        <div className="flex items-center gap-1.5 flex-wrap">
                                                            {getCategoryBadge(
                                                                ticket.issue_type,
                                                            )}
                                                            {ticket.priority ===
                                                                'urgent' && (
                                                                <span className="inline-flex items-center gap-1 text-[9px] font-bold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800 px-1.5 py-0.2 rounded animate-pulse">
                                                                    <ShieldAlert className="w-2.5 h-2.5 text-rose-600" />{' '}
                                                                    Urgent
                                                                </span>
                                                            )}
                                                            {ticket.photo_url && (
                                                                <span className="inline-flex items-center gap-0.5 text-[9px] font-medium text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800/60 px-1.5 py-0.2 rounded">
                                                                    Photo
                                                                </span>
                                                            )}
                                                        </div>
                                                        <span
                                                            className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate block"
                                                            title={ticket.title}
                                                        >
                                                            {ticket.title}
                                                        </span>
                                                    </div>
                                                </TableCell>

                                                <TableCell className="whitespace-nowrap">
                                                    {getStatusBadge(
                                                        ticket.status,
                                                    )}
                                                </TableCell>

                                                <TableCell className="whitespace-nowrap">
                                                    <div className="flex flex-col text-slate-500 dark:text-slate-400">
                                                        <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                                                            {new Date(
                                                                ticket.created_at,
                                                            ).toLocaleDateString(
                                                                'en-US',
                                                                {
                                                                    month: 'short',
                                                                    day: 'numeric',
                                                                    year: 'numeric',
                                                                },
                                                            )}
                                                        </span>
                                                        <span className="text-[10px] text-slate-400 dark:text-slate-500">
                                                            {new Date(
                                                                ticket.created_at,
                                                            ).toLocaleTimeString(
                                                                'en-US',
                                                                {
                                                                    hour: 'numeric',
                                                                    minute: '2-digit',
                                                                },
                                                            )}
                                                        </span>
                                                    </div>
                                                </TableCell>

                                                <TableCell
                                                    className="text-right whitespace-nowrap"
                                                    onClick={(e) =>
                                                        e.stopPropagation()
                                                    }
                                                >
                                                    <Button
                                                        size="sm"
                                                        onClick={() =>
                                                            openDrawer(ticket)
                                                        }
                                                        className="h-7.5 px-3 text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-50/90 dark:bg-blue-950/60 hover:bg-blue-600 hover:text-white dark:hover:bg-blue-600 dark:hover:text-white border border-blue-200/80 dark:border-blue-800/80 hover:border-blue-600 shadow-2xs rounded-lg transition-all duration-200 cursor-pointer inline-flex items-center gap-1.5 group/btn"
                                                    >
                                                        <Wrench className="w-3 h-3 text-blue-600 dark:text-blue-400 group-hover/btn:text-white transition-colors" />
                                                        <span>Manage</span>
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </div>

                        {/* Pagination Controls */}
                        {totalPages > 1 && (
                            <div className="flex items-center justify-between px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30">
                                <span className="text-xs text-slate-500">
                                    Showing page {currentPage} of {totalPages} (
                                    {filteredTickets.length} total tickets)
                                </span>
                                <div className="flex items-center gap-1">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={currentPage <= 1}
                                        onClick={() =>
                                            setCurrentPage((p) =>
                                                Math.max(1, p - 1),
                                            )
                                        }
                                        className="h-8 text-xs px-2.5 rounded-xl cursor-pointer disabled:opacity-50"
                                    >
                                        Previous
                                    </Button>

                                    {Array.from(
                                        { length: totalPages },
                                        (_, i) => i + 1,
                                    )
                                        .filter(
                                            (p) =>
                                                p === 1 ||
                                                p === totalPages ||
                                                Math.abs(p - currentPage) <= 1,
                                        )
                                        .map((p, idx, arr) => {
                                            const prev = arr[idx - 1];
                                            return (
                                                <React.Fragment key={p}>
                                                    {prev && p - prev > 1 && (
                                                        <span className="px-1 text-slate-400 text-xs">
                                                            ...
                                                        </span>
                                                    )}
                                                    <Button
                                                        variant={
                                                            currentPage === p
                                                                ? 'default'
                                                                : 'outline'
                                                        }
                                                        size="sm"
                                                        onClick={() =>
                                                            setCurrentPage(p)
                                                        }
                                                        className={`h-8 text-xs px-2.5 rounded-xl cursor-pointer ${currentPage === p ? 'bg-blue-600 text-white' : ''}`}
                                                    >
                                                        {p}
                                                    </Button>
                                                </React.Fragment>
                                            );
                                        })}

                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={currentPage >= totalPages}
                                        onClick={() =>
                                            setCurrentPage((p) =>
                                                Math.min(totalPages, p + 1),
                                            )
                                        }
                                        className="h-8 text-xs px-2.5 rounded-xl cursor-pointer disabled:opacity-50"
                                    >
                                        Next
                                    </Button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Slide-Over Drawer: Ticket Triage & Resolution */}
            <Sheet open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
                <SheetContent className="sm:max-w-lg overflow-y-auto p-6">
                    {selectedTicket && (
                        <div className="space-y-5">
                            <SheetHeader className="pb-4 border-b border-slate-100 dark:border-slate-800">
                                <div className="flex items-center justify-between">
                                    <span className="font-mono font-bold text-xs bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700">
                                        {selectedTicket.ticket_number}
                                    </span>
                                    {getStatusBadge(selectedTicket.status)}
                                </div>
                                <SheetTitle className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-2">
                                    {selectedTicket.title}
                                </SheetTitle>
                                <SheetDescription className="text-xs text-slate-500">
                                    Reported on{' '}
                                    {new Date(
                                        selectedTicket.created_at,
                                    ).toLocaleString()}
                                </SheetDescription>
                            </SheetHeader>

                            {/* Location & Vendor Info Card */}
                            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 p-4 space-y-2 text-xs">
                                <div className="flex items-center justify-between">
                                    <span className="text-slate-500 flex items-center gap-1.5">
                                        <Building2 className="h-3.5 w-3.5 text-blue-500" />{' '}
                                        Stall Location:
                                    </span>
                                    <span className="font-bold text-slate-900 dark:text-white">
                                        Stall #
                                        {selectedTicket.stall?.stall_number ||
                                            'N/A'}{' '}
                                        (
                                        {selectedTicket.stall?.section
                                            ?.section_name ||
                                            selectedTicket.stall?.establishment
                                                ?.name ||
                                            'Public Market'}
                                        )
                                    </span>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-slate-500 flex items-center gap-1.5">
                                        <User className="h-3.5 w-3.5 text-blue-500" />{' '}
                                        Reporting Vendor:
                                    </span>
                                    <span className="font-bold text-slate-900 dark:text-white">
                                        {selectedTicket.vendor?.first_name}{' '}
                                        {selectedTicket.vendor?.last_name}
                                    </span>
                                </div>

                                {selectedTicket.vendor?.contact_number && (
                                    <div className="flex items-center justify-between">
                                        <span className="text-slate-500 flex items-center gap-1.5">
                                            <Phone className="h-3.5 w-3.5 text-blue-500" />{' '}
                                            Contact:
                                        </span>
                                        <span className="font-mono font-medium text-slate-900 dark:text-white">
                                            {
                                                selectedTicket.vendor
                                                    .contact_number
                                            }
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* Incident Description */}
                            <div className="space-y-1.5">
                                <Label className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                                    Incident Description
                                </Label>
                                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-line shadow-2xs">
                                    {selectedTicket.description}
                                </div>
                            </div>

                            {/* Photo Proof Preview */}
                            {selectedTicket.photo_url ? (
                                <div className="space-y-1.5">
                                    <Label className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                                        Attached Photo Evidence
                                    </Label>
                                    <div
                                        className="relative group rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 cursor-pointer max-h-48 bg-slate-900 shadow-2xs"
                                        onClick={() =>
                                            setLightboxPhotoUrl(
                                                selectedTicket.photo_url ||
                                                    null,
                                            )
                                        }
                                    >
                                        <img
                                            src={selectedTicket.photo_url}
                                            alt="Incident proof"
                                            className="w-full h-48 object-cover group-hover:scale-105 transition-transform"
                                        />
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white gap-1.5 text-xs font-semibold">
                                            <Eye className="h-4 w-4" /> Click to
                                            Enlarge
                                        </div>
                                    </div>
                                </div>
                            ) : null}

                            {/* Update & Triage Form */}
                            <form
                                onSubmit={handleUpdateTicket}
                                className="space-y-4 pt-3 border-t border-slate-100 dark:border-slate-800"
                            >
                                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                                    Supervisor Action & Triage
                                </h4>

                                <div className="grid grid-cols-2 gap-3">
                                    {/* Status Selector */}
                                    <div className="space-y-1.5">
                                        <Label
                                            htmlFor="drawer_status"
                                            className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                                        >
                                            Ticket Status
                                        </Label>
                                        <Select
                                            value={data.status}
                                            onValueChange={(
                                                val: TicketStatus,
                                            ) => setData('status', val)}
                                        >
                                            <SelectTrigger
                                                id="drawer_status"
                                                className="text-xs h-10 rounded-xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800"
                                            >
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent className="rounded-xl">
                                                <SelectItem value="pending">
                                                    🟡 Pending Review
                                                </SelectItem>
                                                <SelectItem value="in_progress">
                                                    🔵 In Progress
                                                </SelectItem>
                                                <SelectItem value="resolved">
                                                    🟢 Resolved
                                                </SelectItem>
                                                <SelectItem value="cancelled">
                                                    ⚪ Cancelled
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                        {errors.status && (
                                            <p className="text-xs text-rose-500">
                                                {errors.status}
                                            </p>
                                        )}
                                    </div>

                                    {/* Priority Selector */}
                                    <div className="space-y-1.5">
                                        <Label
                                            htmlFor="drawer_priority"
                                            className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                                        >
                                            Priority
                                        </Label>
                                        <Select
                                            value={data.priority}
                                            onValueChange={(
                                                val: TicketPriority,
                                            ) => setData('priority', val)}
                                        >
                                            <SelectTrigger
                                                id="drawer_priority"
                                                className="text-xs h-10 rounded-xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800"
                                            >
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent className="rounded-xl">
                                                <SelectItem value="low">
                                                    Low
                                                </SelectItem>
                                                <SelectItem value="medium">
                                                    Medium
                                                </SelectItem>
                                                <SelectItem value="high">
                                                    High
                                                </SelectItem>
                                                <SelectItem value="urgent">
                                                    🚨 Urgent
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                        {errors.priority && (
                                            <p className="text-xs text-rose-500">
                                                {errors.priority}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Assign Staff */}
                                <div className="space-y-1.5">
                                    <Label
                                        htmlFor="assigned_staff_id"
                                        className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                                    >
                                        Assign Maintenance Staff
                                    </Label>
                                    <Select
                                        value={
                                            data.assigned_staff_id ||
                                            'unassigned'
                                        }
                                        onValueChange={(val) =>
                                            setData(
                                                'assigned_staff_id',
                                                val === 'unassigned' ? '' : val,
                                            )
                                        }
                                    >
                                        <SelectTrigger
                                            id="assigned_staff_id"
                                            className="text-xs h-10 rounded-xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800"
                                        >
                                            <SelectValue placeholder="Select technician" />
                                        </SelectTrigger>
                                        <SelectContent className="rounded-xl">
                                            <SelectItem value="unassigned">
                                                -- Unassigned --
                                            </SelectItem>
                                            {staffList.map((staff) => (
                                                <SelectItem
                                                    key={staff.staff_id}
                                                    value={String(
                                                        staff.staff_id,
                                                    )}
                                                >
                                                    {staff.first_name}{' '}
                                                    {staff.last_name} (
                                                    {staff.position || 'Staff'})
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errors.assigned_staff_id && (
                                        <p className="text-xs text-rose-500">
                                            {errors.assigned_staff_id}
                                        </p>
                                    )}
                                </div>

                                {/* Resolution Notes */}
                                <div className="space-y-1.5">
                                    <Label
                                        htmlFor="resolution_notes"
                                        className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                                    >
                                        Resolution Notes / Field Feedback
                                    </Label>
                                    <Textarea
                                        id="resolution_notes"
                                        placeholder="Record parts replaced, actions taken, or reasons for closure..."
                                        value={data.resolution_notes}
                                        onChange={(e) =>
                                            setData(
                                                'resolution_notes',
                                                e.target.value,
                                            )
                                        }
                                        rows={3}
                                        className="text-xs rounded-xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800"
                                    />
                                    {errors.resolution_notes && (
                                        <p className="text-xs text-rose-500">
                                            {errors.resolution_notes}
                                        </p>
                                    )}
                                </div>

                                <div className="flex items-center justify-end gap-2 pt-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setIsDrawerOpen(false)}
                                        disabled={processing}
                                        className="rounded-xl text-xs"
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        type="submit"
                                        size="sm"
                                        disabled={processing}
                                        className="bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-xs px-4"
                                    >
                                        {processing ? (
                                            <>
                                                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />{' '}
                                                Saving...
                                            </>
                                        ) : (
                                            'Save Changes'
                                        )}
                                    </Button>
                                </div>
                            </form>
                        </div>
                    )}
                </SheetContent>
            </Sheet>

            {/* Photo Full Lightbox Modal */}
            <Dialog
                open={!!lightboxPhotoUrl}
                onOpenChange={() => setLightboxPhotoUrl(null)}
            >
                <DialogContent className="sm:max-w-3xl p-3 bg-background/95 rounded-2xl">
                    <div className="relative flex items-center justify-center max-h-[85vh] overflow-hidden rounded-xl bg-black/5">
                        {lightboxPhotoUrl && (
                            <img
                                src={lightboxPhotoUrl}
                                alt="Enlarged incident proof"
                                className="w-full h-auto max-h-[80vh] object-contain rounded-xl"
                            />
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}

SupervisorMaintenanceIndex.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default SupervisorMaintenanceIndex;
