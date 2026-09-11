import { Head, router, useForm } from '@inertiajs/react';
import {
    AlertCircle,
    Building2,
    Calendar,
    CheckCircle2,
    Clock,
    Eye,
    Filter,
    Flame,
    Layers,
    Loader2,
    Phone,
    Plus,
    Search,
    ShieldAlert,
    Sparkles,
    User,
    UserCheck,
    Wrench,
    X,
    XCircle,
    Zap,
} from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
} from '@/components/ui/dialog';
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
    tickets: {
        data: MaintenanceTicket[];
        links: Array<{ url: string | null; label: string; active: boolean }>;
        current_page: number;
        last_page: number;
        total: number;
    };
    counts: MaintenanceCounts;
    staffList: MaintenanceStaff[];
    filters: {
        status?: string;
        priority?: string;
        issue_type?: string;
        search?: string;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/market-supervisor/dashboard' },
    { title: 'Maintenance Workspace', href: '/market-supervisor/maintenance-tickets' },
];

function SupervisorMaintenanceIndex({
    tickets,
    counts,
    staffList,
    filters,
}: Props) {
    const [selectedTicket, setSelectedTicket] = useState<MaintenanceTicket | null>(null);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [lightboxPhotoUrl, setLightboxPhotoUrl] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState(filters.search || '');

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
            assigned_staff_id: ticket.assigned_staff_id ? String(ticket.assigned_staff_id) : '',
            resolution_notes: ticket.resolution_notes || '',
        });
        setIsDrawerOpen(true);
    };

    const handleUpdateTicket = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedTicket) return;

        patch(`/market-supervisor/maintenance-tickets/${selectedTicket.ticket_id}`, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success(`Ticket ${selectedTicket.ticket_number} updated successfully!`);
                setIsDrawerOpen(false);
                setSelectedTicket(null);
            },
            onError: () => {
                toast.error('Failed to update ticket. Please check inputs.');
            },
        });
    };

    const handleFilterChange = (key: string, value: string) => {
        const nextFilters: Record<string, string | undefined> = { ...filters, [key]: value };
        const cleanParams: Record<string, string> = {};

        Object.entries(nextFilters).forEach(([k, v]) => {
            if (v && v !== 'all' && String(v).trim() !== '' && !(k === 'page' && String(v) === '1')) {
                cleanParams[k] = String(v).trim();
            }
        });

        router.get(
            '/market-supervisor/maintenance-tickets',
            cleanParams,
            { preserveState: true, preserveScroll: true, replace: true }
        );
    };

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleFilterChange('search', searchQuery);
    };

    const getStatusBadge = (status: TicketStatus) => {
        switch (status) {
            case 'pending':
                return (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 border border-amber-200 text-amber-700 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-300">
                        <Clock className="w-3 h-3 text-amber-500 animate-pulse" /> Pending Review
                    </span>
                );
            case 'in_progress':
                return (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 border border-blue-200 text-blue-700 dark:bg-blue-950/40 dark:border-blue-800 dark:text-blue-300">
                        <Wrench className="w-3 h-3 text-blue-500 animate-spin" /> In Progress
                    </span>
                );
            case 'resolved':
                return (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 border border-emerald-200 text-emerald-700 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-300">
                        <CheckCircle2 className="w-3 h-3 text-emerald-500" /> Resolved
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

    return (
        <>
            <Head title="Stall Maintenance & Incident Management" />

            <div className="min-h-screen bg-slate-100/80 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 p-1 sm:p-1.5 md:p-2 transition-colors duration-300">
                <div className="mx-auto max-w-[1600px] space-y-2 sm:space-y-2.5">
                    {/* Top Header Card */}
                    <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-gradient-to-b from-slate-50/80 via-white to-slate-50/80 dark:from-[#111827] dark:via-[#0e1422] dark:to-[#111827] shadow-xs p-4 sm:p-5 transition-colors duration-300">
                        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 border border-blue-200/70 dark:border-blue-800/40 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            <div className="flex items-start sm:items-center gap-3.5">
                                <div className="p-2.5 sm:p-3 rounded-xl bg-blue-600 text-white shadow-xs shrink-0">
                                    <Wrench className="w-6 h-6" />
                                </div>
                                <div>
                                    <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                        Stall Maintenance & Incident Workspace
                                    </h1>
                                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                                        Triage vendor incident reports, assign repair technicians, update job statuses, and record resolution notes.
                                    </p>
                                </div>
                            </div>

                            {counts.urgent && counts.urgent > 0 ? (
                                <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 dark:bg-rose-950/50 dark:border-rose-800 dark:text-rose-300 text-xs font-bold shrink-0 shadow-2xs">
                                    <ShieldAlert className="h-4 w-4 text-rose-600 animate-bounce" />
                                    <span>{counts.urgent} Urgent {counts.urgent === 1 ? 'Incident' : 'Incidents'}</span>
                                </div>
                            ) : null}
                        </div>

                        {/* Interactive Summary Metrics Cards */}
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-4">
                            {/* Total Tickets */}
                            <button
                                type="button"
                                onClick={() => handleFilterChange('status', 'all')}
                                className={`p-4 rounded-xl border text-left transition-all duration-200 flex flex-col justify-between cursor-pointer ${
                                    (filters.status || 'all') === 'all'
                                        ? 'bg-blue-50/90 dark:bg-blue-950/40 border-blue-500 ring-2 ring-blue-500/20'
                                        : 'bg-white dark:bg-[#161B26] border-slate-200 dark:border-slate-800 hover:border-slate-300'
                                }`}
                            >
                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                                        Total Tickets
                                    </span>
                                    <div className="p-1.5 rounded-lg bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400">
                                        <Layers className="w-3.5 h-3.5" />
                                    </div>
                                </div>
                                <div className="mt-2">
                                    <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                                        {counts.total}
                                    </h2>
                                    <span className="text-[11px] text-slate-500 dark:text-slate-400">All logged reports</span>
                                </div>
                            </button>

                            {/* Pending Review */}
                            <button
                                type="button"
                                onClick={() => handleFilterChange('status', 'pending')}
                                className={`p-4 rounded-xl border text-left transition-all duration-200 flex flex-col justify-between cursor-pointer ${
                                    filters.status === 'pending'
                                        ? 'bg-amber-50/90 dark:bg-amber-950/40 border-amber-500 ring-2 ring-amber-500/20'
                                        : 'bg-white dark:bg-[#161B26] border-slate-200 dark:border-slate-800 hover:border-amber-300'
                                }`}
                            >
                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                                        Pending Review
                                    </span>
                                    <div className="p-1.5 rounded-lg bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400">
                                        <Clock className="w-3.5 h-3.5" />
                                    </div>
                                </div>
                                <div className="mt-2">
                                    <h2 className="text-xl sm:text-2xl font-black text-amber-600 dark:text-amber-400">
                                        {counts.pending}
                                    </h2>
                                    <span className="text-[11px] text-slate-500 dark:text-slate-400">Needs triage</span>
                                </div>
                            </button>

                            {/* In Progress */}
                            <button
                                type="button"
                                onClick={() => handleFilterChange('status', 'in_progress')}
                                className={`p-4 rounded-xl border text-left transition-all duration-200 flex flex-col justify-between cursor-pointer ${
                                    filters.status === 'in_progress'
                                        ? 'bg-blue-50/90 dark:bg-blue-950/40 border-blue-500 ring-2 ring-blue-500/20'
                                        : 'bg-white dark:bg-[#161B26] border-slate-200 dark:border-slate-800 hover:border-blue-300'
                                }`}
                            >
                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                                        In Progress
                                    </span>
                                    <div className="p-1.5 rounded-lg bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400">
                                        <Wrench className="w-3.5 h-3.5" />
                                    </div>
                                </div>
                                <div className="mt-2">
                                    <h2 className="text-xl sm:text-2xl font-black text-blue-600 dark:text-blue-400">
                                        {counts.in_progress}
                                    </h2>
                                    <span className="text-[11px] text-slate-500 dark:text-slate-400">Technician active</span>
                                </div>
                            </button>

                            {/* Resolved */}
                            <button
                                type="button"
                                onClick={() => handleFilterChange('status', 'resolved')}
                                className={`p-4 rounded-xl border text-left transition-all duration-200 flex flex-col justify-between cursor-pointer ${
                                    filters.status === 'resolved'
                                        ? 'bg-emerald-50/90 dark:bg-emerald-950/40 border-emerald-500 ring-2 ring-emerald-500/20'
                                        : 'bg-white dark:bg-[#161B26] border-slate-200 dark:border-slate-800 hover:border-emerald-300'
                                }`}
                            >
                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                                        Resolved
                                    </span>
                                    <div className="p-1.5 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400">
                                        <CheckCircle2 className="w-3.5 h-3.5" />
                                    </div>
                                </div>
                                <div className="mt-2">
                                    <h2 className="text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400">
                                        {counts.resolved}
                                    </h2>
                                    <span className="text-[11px] text-slate-500 dark:text-slate-400">Repairs completed</span>
                                </div>
                            </button>

                            {/* Urgent */}
                            <button
                                type="button"
                                onClick={() => handleFilterChange('priority', 'urgent')}
                                className={`p-4 rounded-xl border text-left transition-all duration-200 flex flex-col justify-between cursor-pointer col-span-2 md:col-span-1 ${
                                    filters.priority === 'urgent'
                                        ? 'bg-rose-50/90 dark:bg-rose-950/40 border-rose-500 ring-2 ring-rose-500/20'
                                        : 'bg-white dark:bg-[#161B26] border-slate-200 dark:border-slate-800 hover:border-rose-300'
                                }`}
                            >
                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                                        Urgent
                                    </span>
                                    <div className="p-1.5 rounded-lg bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400">
                                        <ShieldAlert className="w-3.5 h-3.5" />
                                    </div>
                                </div>
                                <div className="mt-2">
                                    <h2 className="text-xl sm:text-2xl font-black text-rose-600 dark:text-rose-400">
                                        {counts.urgent ?? 0}
                                    </h2>
                                    <span className="text-[11px] text-slate-500 dark:text-slate-400">Critical hazards</span>
                                </div>
                            </button>
                        </div>
                    </div>

                    {/* Filter Toolbar */}
                    <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
                        {/* Status Filter Tabs */}
                        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-white dark:bg-[#161B26] rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-2xs">
                            {[
                                { key: 'all', label: 'All' },
                                { key: 'pending', label: 'Pending' },
                                { key: 'in_progress', label: 'In Progress' },
                                { key: 'resolved', label: 'Resolved' },
                            ].map((tab) => {
                                const isActive = (filters.status || 'all') === tab.key;
                                return (
                                    <button
                                        key={tab.key}
                                        type="button"
                                        onClick={() => handleFilterChange('status', tab.key)}
                                        className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                                            isActive
                                                ? 'bg-blue-600 text-white shadow-xs'
                                                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
                                        }`}
                                    >
                                        {tab.label}
                                    </button>
                                );
                            })}
                        </div>

                        {/* Search & Select Filters */}
                        <div className="flex flex-wrap items-center gap-2">
                            <form onSubmit={handleSearchSubmit} className="relative flex-1 sm:w-64">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                <Input
                                    type="text"
                                    placeholder="Search ticket, stall, vendor..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-9 text-xs h-10 rounded-xl bg-white dark:bg-[#161B26] border-slate-200 dark:border-slate-800 focus-visible:ring-blue-500 shadow-2xs"
                                />
                            </form>

                            <Select
                                value={filters.priority || 'all'}
                                onValueChange={(val) => handleFilterChange('priority', val)}
                            >
                                <SelectTrigger className="h-10 w-[125px] text-xs rounded-xl bg-white dark:bg-[#161B26] border-slate-200 dark:border-slate-800 shadow-2xs">
                                    <Filter className="h-3.5 w-3.5 mr-1 text-slate-400" />
                                    <SelectValue placeholder="Priority" />
                                </SelectTrigger>
                                <SelectContent className="rounded-xl">
                                    <SelectItem value="all">All Priority</SelectItem>
                                    <SelectItem value="urgent">🚨 Urgent</SelectItem>
                                    <SelectItem value="high">High</SelectItem>
                                    <SelectItem value="medium">Medium</SelectItem>
                                    <SelectItem value="low">Low</SelectItem>
                                </SelectContent>
                            </Select>

                            <Select
                                value={filters.issue_type || 'all'}
                                onValueChange={(val) => handleFilterChange('issue_type', val)}
                            >
                                <SelectTrigger className="h-10 w-[140px] text-xs rounded-xl bg-white dark:bg-[#161B26] border-slate-200 dark:border-slate-800 shadow-2xs">
                                    <SelectValue placeholder="Category" />
                                </SelectTrigger>
                                <SelectContent className="rounded-xl">
                                    <SelectItem value="all">All Categories</SelectItem>
                                    <SelectItem value="electrical">Electrical</SelectItem>
                                    <SelectItem value="plumbing">Plumbing</SelectItem>
                                    <SelectItem value="roof_leak">Roof Leak</SelectItem>
                                    <SelectItem value="structural">Structural</SelectItem>
                                    <SelectItem value="pest_control">Pest Control</SelectItem>
                                    <SelectItem value="cleanliness">Cleanliness</SelectItem>
                                    <SelectItem value="other">Other</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* Tickets Table */}
                    <div className="bg-white dark:bg-[#161B26] rounded-2xl border border-slate-200/90 dark:border-slate-800 overflow-hidden shadow-2xs">
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader className="bg-slate-50/80 dark:bg-slate-900/60">
                                    <TableRow className="border-slate-200/80 dark:border-slate-800">
                                        <TableHead className="w-[130px] text-xs font-bold text-slate-700 dark:text-slate-300">Ticket #</TableHead>
                                        <TableHead className="text-xs font-bold text-slate-700 dark:text-slate-300">Stall & Vendor</TableHead>
                                        <TableHead className="text-xs font-bold text-slate-700 dark:text-slate-300">Issue Summary</TableHead>
                                        <TableHead className="text-xs font-bold text-slate-700 dark:text-slate-300">Priority</TableHead>
                                        <TableHead className="text-xs font-bold text-slate-700 dark:text-slate-300">Status</TableHead>
                                        <TableHead className="text-xs font-bold text-slate-700 dark:text-slate-300">Assigned Staff</TableHead>
                                        <TableHead className="text-xs font-bold text-slate-700 dark:text-slate-300">Reported Date</TableHead>
                                        <TableHead className="text-right text-xs font-bold text-slate-700 dark:text-slate-300">Action</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {tickets.data.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={8} className="text-center py-12 text-slate-500 text-sm">
                                                <div className="mx-auto w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800/60 flex items-center justify-center mb-2.5">
                                                    <Wrench className="h-6 w-6 text-slate-400" />
                                                </div>
                                                No maintenance incident tickets found matching your query.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        tickets.data.map((ticket) => (
                                            <TableRow
                                                key={ticket.ticket_id}
                                                className="hover:bg-slate-50 dark:hover:bg-slate-850/60 transition-colors cursor-pointer border-slate-100 dark:border-slate-800/60"
                                                onClick={() => openDrawer(ticket)}
                                            >
                                                <TableCell className="font-mono font-bold text-xs text-slate-900 dark:text-slate-100">
                                                    {ticket.ticket_number}
                                                </TableCell>

                                                <TableCell>
                                                    <div className="flex flex-col">
                                                        <span className="font-semibold text-xs text-slate-900 dark:text-white">
                                                            Stall #{ticket.stall?.stall_number || 'N/A'}
                                                        </span>
                                                        <span className="text-[11px] text-slate-500">
                                                            {ticket.vendor?.first_name} {ticket.vendor?.last_name}
                                                        </span>
                                                    </div>
                                                </TableCell>

                                                <TableCell className="max-w-[260px]">
                                                    <div className="flex items-center gap-1.5 mb-0.5">
                                                        {getIssueIcon(ticket.issue_type)}
                                                        <span className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                                                            {ticket.title}
                                                        </span>
                                                    </div>
                                                    <p className="text-[11px] text-slate-500 truncate">
                                                        {ticket.description}
                                                    </p>
                                                </TableCell>

                                                <TableCell>{getPriorityBadge(ticket.priority)}</TableCell>

                                                <TableCell>{getStatusBadge(ticket.status)}</TableCell>

                                                <TableCell>
                                                    {ticket.assigned_staff ? (
                                                        <span className="text-xs text-slate-800 dark:text-slate-200 font-medium flex items-center gap-1">
                                                            <UserCheck className="h-3.5 w-3.5 text-blue-500" />
                                                            {ticket.assigned_staff.first_name} {ticket.assigned_staff.last_name}
                                                        </span>
                                                    ) : (
                                                        <span className="text-xs text-slate-400 italic">
                                                            Unassigned
                                                        </span>
                                                    )}
                                                </TableCell>

                                                <TableCell className="text-xs text-slate-500 whitespace-nowrap">
                                                    {new Date(ticket.created_at).toLocaleDateString('en-US', {
                                                        month: 'short',
                                                        day: 'numeric',
                                                        year: 'numeric',
                                                    })}
                                                </TableCell>

                                                <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => openDrawer(ticket)}
                                                        className="h-8 px-3 text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-xl font-semibold cursor-pointer"
                                                    >
                                                        Manage
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </div>

                        {/* Pagination Links */}
                        {tickets.last_page > 1 && (
                            <div className="flex items-center justify-between px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30">
                                <span className="text-xs text-slate-500">
                                    Showing page {tickets.current_page} of {tickets.last_page} ({tickets.total} total tickets)
                                </span>
                                <div className="flex items-center gap-1">
                                    {tickets.links.map((link, idx) => (
                                        <Button
                                            key={idx}
                                            variant={link.active ? 'default' : 'outline'}
                                            size="sm"
                                            disabled={!link.url}
                                            onClick={() => link.url && router.get(link.url, {}, { preserveScroll: true, preserveState: true })}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                            className={`h-8 text-xs px-2.5 rounded-xl ${link.active ? 'bg-blue-600 text-white' : ''}`}
                                        />
                                    ))}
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
                                    Reported on {new Date(selectedTicket.created_at).toLocaleString()}
                                </SheetDescription>
                            </SheetHeader>

                            {/* Location & Vendor Info Card */}
                            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 p-4 space-y-2 text-xs">
                                <div className="flex items-center justify-between">
                                    <span className="text-slate-500 flex items-center gap-1.5">
                                        <Building2 className="h-3.5 w-3.5 text-blue-500" /> Stall Location:
                                    </span>
                                    <span className="font-bold text-slate-900 dark:text-white">
                                        Stall #{selectedTicket.stall?.stall_number || 'N/A'} (
                                        {selectedTicket.stall?.section?.section_name || selectedTicket.stall?.establishment?.name || 'Public Market'})
                                    </span>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-slate-500 flex items-center gap-1.5">
                                        <User className="h-3.5 w-3.5 text-blue-500" /> Reporting Vendor:
                                    </span>
                                    <span className="font-bold text-slate-900 dark:text-white">
                                        {selectedTicket.vendor?.first_name} {selectedTicket.vendor?.last_name}
                                    </span>
                                </div>

                                {selectedTicket.vendor?.contact_number && (
                                    <div className="flex items-center justify-between">
                                        <span className="text-slate-500 flex items-center gap-1.5">
                                            <Phone className="h-3.5 w-3.5 text-blue-500" /> Contact:
                                        </span>
                                        <span className="font-mono font-medium text-slate-900 dark:text-white">
                                            {selectedTicket.vendor.contact_number}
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
                                        onClick={() => setLightboxPhotoUrl(selectedTicket.photo_url || null)}
                                    >
                                        <img
                                            src={selectedTicket.photo_url}
                                            alt="Incident proof"
                                            className="w-full h-48 object-cover group-hover:scale-105 transition-transform"
                                        />
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white gap-1.5 text-xs font-semibold">
                                            <Eye className="h-4 w-4" /> Click to Enlarge
                                        </div>
                                    </div>
                                </div>
                            ) : null}

                            {/* Update & Triage Form */}
                            <form onSubmit={handleUpdateTicket} className="space-y-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                                    Supervisor Action & Triage
                                </h4>

                                <div className="grid grid-cols-2 gap-3">
                                    {/* Status Selector */}
                                    <div className="space-y-1.5">
                                        <Label htmlFor="drawer_status" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Ticket Status
                                        </Label>
                                        <Select
                                            value={data.status}
                                            onValueChange={(val: TicketStatus) => setData('status', val)}
                                        >
                                            <SelectTrigger id="drawer_status" className="text-xs h-10 rounded-xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent className="rounded-xl">
                                                <SelectItem value="pending">🟡 Pending Review</SelectItem>
                                                <SelectItem value="in_progress">🔵 In Progress</SelectItem>
                                                <SelectItem value="resolved">🟢 Resolved</SelectItem>
                                                <SelectItem value="cancelled">⚪ Cancelled</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        {errors.status && <p className="text-xs text-rose-500">{errors.status}</p>}
                                    </div>

                                    {/* Priority Selector */}
                                    <div className="space-y-1.5">
                                        <Label htmlFor="drawer_priority" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Priority
                                        </Label>
                                        <Select
                                            value={data.priority}
                                            onValueChange={(val: TicketPriority) => setData('priority', val)}
                                        >
                                            <SelectTrigger id="drawer_priority" className="text-xs h-10 rounded-xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent className="rounded-xl">
                                                <SelectItem value="low">Low</SelectItem>
                                                <SelectItem value="medium">Medium</SelectItem>
                                                <SelectItem value="high">High</SelectItem>
                                                <SelectItem value="urgent">🚨 Urgent</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        {errors.priority && <p className="text-xs text-rose-500">{errors.priority}</p>}
                                    </div>
                                </div>

                                {/* Assign Staff */}
                                <div className="space-y-1.5">
                                    <Label htmlFor="assigned_staff_id" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                        Assign Maintenance Staff
                                    </Label>
                                    <Select
                                        value={data.assigned_staff_id || 'unassigned'}
                                        onValueChange={(val) => setData('assigned_staff_id', val === 'unassigned' ? '' : val)}
                                    >
                                        <SelectTrigger id="assigned_staff_id" className="text-xs h-10 rounded-xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800">
                                            <SelectValue placeholder="Select technician" />
                                        </SelectTrigger>
                                        <SelectContent className="rounded-xl">
                                            <SelectItem value="unassigned">-- Unassigned --</SelectItem>
                                            {staffList.map((staff) => (
                                                <SelectItem key={staff.staff_id} value={String(staff.staff_id)}>
                                                    {staff.first_name} {staff.last_name} ({staff.position || 'Staff'})
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errors.assigned_staff_id && (
                                        <p className="text-xs text-rose-500">{errors.assigned_staff_id}</p>
                                    )}
                                </div>

                                {/* Resolution Notes */}
                                <div className="space-y-1.5">
                                    <Label htmlFor="resolution_notes" className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                        Resolution Notes / Field Feedback
                                    </Label>
                                    <Textarea
                                        id="resolution_notes"
                                        placeholder="Record parts replaced, actions taken, or reasons for closure..."
                                        value={data.resolution_notes}
                                        onChange={(e) => setData('resolution_notes', e.target.value)}
                                        rows={3}
                                        className="text-xs rounded-xl bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800"
                                    />
                                    {errors.resolution_notes && (
                                        <p className="text-xs text-rose-500">{errors.resolution_notes}</p>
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
                                                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> Saving...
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
            <Dialog open={!!lightboxPhotoUrl} onOpenChange={() => setLightboxPhotoUrl(null)}>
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
