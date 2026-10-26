import { Head, router, usePage } from '@inertiajs/react';
import {
    Archive,
    FileSpreadsheet,
    FileText,
    History,
    LayoutList,
    RefreshCw,
    Trash2,
    UserX,
} from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import type { PageProps } from '@/hooks/use-sidebar-state';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';

import { ActivityLogsFilter } from '../ActivityLogs/ActivityLogsFilter';
import { ActivityLogsSummaryCards } from '../ActivityLogs/ActivityLogsSummaryCards';
import { ActivityLogsTable } from '../ActivityLogs/ActivityLogsTable';
import { ActivityTimelineView } from '../ActivityLogs/components/ActivityTimelineView';
import { LogInspectorSheet } from '../ActivityLogs/components/LogInspectorSheet';
import { PurgeLogsDialog } from '../ActivityLogs/Dialog/PurgeLogsDialog';
import type { ActivityLogsPageProps, LogEntry } from '../ActivityLogs/types';
import { ArchivedVendorsTable, type ArchivedVendor } from './components/ArchivedVendorsTable';

const breadcrumbs = [{ title: 'Archive & Logs Repository', href: '/archive' }];

export default function ArchiveIndex() {
    const { props } = usePage<PageProps & ActivityLogsPageProps & { archivedVendors?: ArchivedVendor[] }>();
    const { logs, filters, permissions, archivedVendors = [] } = props as any;

    const [activeTab, setActiveTab] = useState<
        'logs' | 'vendors' | 'applications'
    >('logs');

    // Pure React filter state (keeps URL clean as /archive without page reloads)
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedAction, setSelectedAction] = useState('');
    const [selectedSubjectType, setSelectedSubjectType] = useState('');
    const [selectedUser, setSelectedUser] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [showFilters, setShowFilters] = useState(false);

    // View mode: 'table' vs 'timeline'
    const [viewMode, setViewMode] = useState<'table' | 'timeline'>('table');

    // Selected log for Inspector Sheet
    const [selectedLog, setSelectedLog] = useState<LogEntry | null>(null);
    const [isInspectorOpen, setIsInspectorOpen] = useState(false);

    // Dialog state for clearing old/all logs
    const [isClearDialogOpen, setIsClearDialogOpen] = useState(false);
    const [isExporting, setIsExporting] = useState(false);
    const [isReloading, setIsReloading] = useState(false);

    // Client-side pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 15;

    const rawLogs: LogEntry[] = useMemo(() => {
        if (Array.isArray(logs)) return logs;
        return logs?.data || [];
    }, [logs]);

    const hasActiveFilters = Boolean(
        searchTerm ||
        selectedAction ||
        selectedSubjectType ||
        selectedUser ||
        startDate ||
        endDate,
    );

    // Dynamic KPI counts across total raw logs
    const criticalCount = useMemo(
        () =>
            rawLogs.filter(
                (l) =>
                    l.is_critical ||
                    ['delete', 'destroy', 'purge', 'terminate'].includes(
                        (l.action || '').toLowerCase(),
                    ),
            ).length,
        [rawLogs],
    );

    const authCount = useMemo(
        () =>
            rawLogs.filter(
                (l) =>
                    (l.action || '').toLowerCase().includes('login') ||
                    (l.action || '').toLowerCase().includes('logout') ||
                    (l.action || '').toLowerCase().includes('auth'),
            ).length,
        [rawLogs],
    );

    const entityCount = useMemo(
        () =>
            rawLogs.filter(
                (l) =>
                    (l.action || '').toLowerCase().includes('create') ||
                    (l.action || '').toLowerCase().includes('update') ||
                    (l.action || '').toLowerCase().includes('store') ||
                    Boolean(l.subject_name),
            ).length,
        [rawLogs],
    );

    // Instant in-memory client-side filtering
    const filteredLogs = useMemo(() => {
        return rawLogs.filter((l) => {
            if (selectedAction && selectedAction !== 'all') {
                const act = (l.action || '').toLowerCase();
                const sel = selectedAction.toLowerCase();
                if (
                    sel === 'login' &&
                    !act.includes('login') &&
                    !act.includes('auth')
                )
                    return false;
                if (
                    sel === 'delete' &&
                    !act.includes('delete') &&
                    !act.includes('purge') &&
                    !act.includes('destroy') &&
                    !act.includes('terminate')
                )
                    return false;
                if (
                    sel === 'create' &&
                    !act.includes('create') &&
                    !act.includes('store') &&
                    !act.includes('register')
                )
                    return false;
                if (
                    sel === 'update' &&
                    !act.includes('update') &&
                    !act.includes('edit') &&
                    !act.includes('modify')
                )
                    return false;
                if (
                    !['login', 'delete', 'create', 'update'].includes(sel) &&
                    act !== sel
                )
                    return false;
            }
            if (selectedSubjectType && selectedSubjectType !== 'all') {
                if (l.subject_type !== selectedSubjectType) return false;
            }
            if (selectedUser && selectedUser !== 'all') {
                if (l.user_id?.toString() !== selectedUser.toString())
                    return false;
            }
            if (startDate) {
                const start = new Date(startDate).setHours(0, 0, 0, 0);
                const logDate = new Date(l.created_at).getTime();
                if (logDate < start) return false;
            }
            if (endDate) {
                const end = new Date(endDate).setHours(23, 59, 59, 999);
                const logDate = new Date(l.created_at).getTime();
                if (logDate > end) return false;
            }
            if (searchTerm && searchTerm.trim() !== '') {
                const q = searchTerm.toLowerCase();
                const desc = (l.description || '').toLowerCase();
                const user = (l.user?.username || '').toLowerCase();
                const subj = (l.subject_name || '').toLowerCase();
                const agent = (l.user_agent || '').toLowerCase();
                return (
                    desc.includes(q) ||
                    user.includes(q) ||
                    subj.includes(q) ||
                    agent.includes(q)
                );
            }
            return true;
        });
    }, [
        rawLogs,
        selectedAction,
        selectedSubjectType,
        selectedUser,
        startDate,
        endDate,
        searchTerm,
    ]);

    // Reset pagination when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [
        searchTerm,
        selectedAction,
        selectedSubjectType,
        selectedUser,
        startDate,
        endDate,
    ]);

    const totalPages = Math.max(1, Math.ceil(filteredLogs.length / pageSize));

    const paginatedLogs = useMemo(() => {
        const start = (currentPage - 1) * pageSize;
        return filteredLogs.slice(start, start + pageSize);
    }, [filteredLogs, currentPage, pageSize]);

    const paginationLinks = useMemo(() => {
        const links = [];
        links.push({
            url: currentPage > 1 ? '#' : null,
            label: '&laquo; Prev',
            active: false,
            page: Math.max(1, currentPage - 1),
        });

        for (let i = 1; i <= totalPages; i++) {
            links.push({
                url: '#',
                label: String(i),
                active: i === currentPage,
                page: i,
            });
        }

        links.push({
            url: currentPage < totalPages ? '#' : null,
            label: 'Next &raquo;',
            active: false,
            page: Math.min(totalPages, currentPage + 1),
        });
        return links;
    }, [currentPage, totalPages]);

    const paginatedPayload = {
        data: paginatedLogs,
        current_page: currentPage,
        last_page: totalPages,
        per_page: pageSize,
        total: filteredLogs.length,
        from: filteredLogs.length > 0 ? (currentPage - 1) * pageSize + 1 : 0,
        to: Math.min(currentPage * pageSize, filteredLogs.length),
        links: paginationLinks,
    };

    // Clear filters in React state
    const clearFilters = () => {
        setSearchTerm('');
        setSelectedAction('');
        setSelectedSubjectType('');
        setSelectedUser('');
        setStartDate('');
        setEndDate('');
        setCurrentPage(1);
    };

    // Quick filter click from Summary Cards
    const handleSelectFilterCard = (cardId: string) => {
        if (cardId === 'all') {
            clearFilters();
        } else if (cardId === 'auth') {
            setSelectedAction('login');
        } else if (cardId === 'critical') {
            setSelectedAction('delete');
        } else if (cardId === 'mutations') {
            setSelectedAction('create');
        }
    };

    // Export logs
    const exportLogs = () => {
        setIsExporting(true);
        const queryParams = new URLSearchParams();

        if (searchTerm) queryParams.set('search', searchTerm);
        if (selectedAction) queryParams.set('action', selectedAction);
        if (selectedSubjectType)
            queryParams.set('subject_type', selectedSubjectType);
        if (selectedUser) queryParams.set('user_id', selectedUser);
        if (startDate) queryParams.set('start_date', startDate);
        if (endDate) queryParams.set('end_date', endDate);

        toast.info('Exporting archive records to CSV...');
        window.location.href = `/activity-logs/export?${queryParams.toString()}`;
        setTimeout(() => setIsExporting(false), 2000);
    };

    // Reload from server
    const handleReload = () => {
        setIsReloading(true);
        router.reload({
            onFinish: () => {
                setIsReloading(false);
                toast.success('Archive refreshed');
            },
        });
    };

    // Inspect log handler
    const handleInspectLog = (log: LogEntry) => {
        setSelectedLog(log);
        setIsInspectorOpen(true);
    };

    return (
        <>
            <Head title="Archive & System Repository" />

            <div className="min-h-screen bg-slate-100/70 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 p-2.5 sm:p-3 md:p-4 pb-28 sm:pb-32 md:pb-6 transition-colors duration-300">
                <div className="mx-auto max-w-[1600px] space-y-3 sm:space-y-3.5">
                    {/* Header & Navigation Container */}
                    <div className="rounded-xl border border-slate-200/90 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-2xs dark:shadow-xl overflow-hidden transition-colors">
                        <div className="relative border-b border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40 px-3 sm:px-4 py-2.5 sm:py-3 transition-colors">
                            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                                        <div className="p-1.5 rounded-lg bg-blue-600 text-white shadow-2xs">
                                            <Archive className="h-3.5 w-3.5" />
                                        </div>
                                        <h1 className="text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-slate-100">
                                            Archive & Activity Repository
                                        </h1>
                                        <span className="rounded-md border border-blue-200/90 bg-blue-50 px-1.5 sm:px-2 py-0.2 text-[10px] sm:text-[11px] font-bold text-blue-700 dark:border-blue-800/60 dark:bg-blue-950/50 dark:text-blue-300">
                                            {activeTab === 'vendors'
                                                ? `${archivedVendors.length.toLocaleString()} Archived ${archivedVendors.length === 1 ? 'Vendor' : 'Vendors'}`
                                                : `${rawLogs.length.toLocaleString()} Entries`}
                                        </span>
                                    </div>
                                    <p className="mt-0.5 text-[11px] sm:text-xs font-normal text-slate-500 dark:text-slate-400">
                                        Historical audit records, vendor lifecycle trails, and compliance repository.
                                    </p>
                                </div>

                                <div className="flex items-center gap-1.5 flex-wrap">
                                    <Button
                                        onClick={handleReload}
                                        variant="outline"
                                        size="sm"
                                        disabled={isReloading}
                                        aria-label="Refresh repository records"
                                        className="h-7.5 text-xs px-2.5 font-semibold rounded-lg border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer shadow-2xs"
                                    >
                                        <RefreshCw
                                            className={`h-3 w-3 mr-1 text-slate-500 ${
                                                isReloading
                                                    ? 'animate-spin'
                                                    : ''
                                            }`}
                                        />
                                        Refresh
                                    </Button>

                                    {permissions.can_export && (
                                        <Button
                                            onClick={exportLogs}
                                            variant="outline"
                                            size="sm"
                                            disabled={isExporting}
                                            aria-label="Export archive records to CSV"
                                            className="h-7.5 text-xs px-2.5 font-semibold rounded-lg border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer shadow-2xs"
                                        >
                                            <FileSpreadsheet className="h-3 w-3 mr-1 text-emerald-600 dark:text-emerald-400" />
                                            Export CSV
                                        </Button>
                                    )}

                                    {permissions.can_clear_logs && (
                                        <Button
                                            onClick={() =>
                                                setIsClearDialogOpen(true)
                                            }
                                            variant="outline"
                                            size="sm"
                                            aria-label="Clear or purge archive logs"
                                            className="h-7.5 text-xs px-2.5 font-semibold rounded-lg bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border-rose-200/90 dark:border-rose-800/60 hover:bg-rose-100 dark:hover:bg-rose-900/40 cursor-pointer shadow-2xs"
                                        >
                                            <Trash2 className="h-3 w-3 mr-1" />
                                            Clear / Purge Archive
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Navigation Tabs - Balanced 3-column on Mobile */}
                        <div className="px-2.5 sm:px-4 py-2 border-b border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#161B26]">
                            <div
                                role="tablist"
                                aria-label="Archive Sections"
                                className="flex items-center gap-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-1 shadow-2xs w-full sm:w-max"
                            >
                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={activeTab === 'logs'}
                                    onClick={() => setActiveTab('logs')}
                                    className={`flex-1 sm:flex-initial px-2 sm:px-3 py-1.5 sm:py-1 text-[11px] sm:text-xs font-bold rounded-md transition-all cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 ${
                                        activeTab === 'logs'
                                            ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-2xs'
                                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                                    }`}
                                >
                                    <History className="w-3.5 h-3.5 shrink-0" />
                                    <span className="hidden sm:inline">Audit Activity Logs</span>
                                    <span className="sm:hidden">Logs</span>
                                    <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold shrink-0">
                                        {rawLogs.length}
                                    </span>
                                </button>

                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={activeTab === 'vendors'}
                                    onClick={() => setActiveTab('vendors')}
                                    className={`flex-1 sm:flex-initial px-2 sm:px-3 py-1.5 sm:py-1 text-[11px] sm:text-xs font-bold rounded-md transition-all cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 ${
                                        activeTab === 'vendors'
                                            ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-2xs'
                                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                                    }`}
                                >
                                    <UserX className="w-3.5 h-3.5 shrink-0" />
                                    <span className="hidden sm:inline">Archived Vendors</span>
                                    <span className="sm:hidden">Vendors</span>
                                    <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold shrink-0">
                                        {archivedVendors.length}
                                    </span>
                                </button>

                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={activeTab === 'applications'}
                                    onClick={() => setActiveTab('applications')}
                                    className={`flex-1 sm:flex-initial px-2 sm:px-3 py-1.5 sm:py-1 text-[11px] sm:text-xs font-bold rounded-md transition-all cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 ${
                                        activeTab === 'applications'
                                            ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-2xs'
                                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                                    }`}
                                >
                                    <FileText className="w-3.5 h-3.5 shrink-0" />
                                    <span className="hidden sm:inline">Archived Applications</span>
                                    <span className="sm:hidden">Apps</span>
                                </button>
                            </div>
                        </div>

                        {/* Interactive Summary Cards for Logs Tab */}
                        {activeTab === 'logs' && (
                            <ActivityLogsSummaryCards
                                totalCount={rawLogs.length}
                                criticalCount={criticalCount}
                                authCount={authCount}
                                entityCount={entityCount}
                                activeQuickFilter={
                                    selectedAction === 'login'
                                        ? 'auth'
                                        : selectedAction === 'delete'
                                          ? 'critical'
                                          : selectedAction === 'create'
                                            ? 'mutations'
                                            : 'all'
                                }
                                onSelectFilterCard={handleSelectFilterCard}
                            />
                        )}
                    </div>

                    {/* Tab Contents */}
                    {activeTab === 'logs' ? (
                        <div className="rounded-xl border border-slate-200/90 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-2xs dark:shadow-xl overflow-hidden transition-colors">
                            <ActivityLogsFilter
                                searchTerm={searchTerm}
                                onSearchChange={setSearchTerm}
                                selectedAction={selectedAction}
                                onActionChange={setSelectedAction}
                                selectedSubjectType={selectedSubjectType}
                                onSubjectTypeChange={setSelectedSubjectType}
                                selectedUser={selectedUser}
                                onUserChange={setSelectedUser}
                                startDate={startDate}
                                onStartDateChange={setStartDate}
                                endDate={endDate}
                                onEndDateChange={setEndDate}
                                showFilters={showFilters}
                                onToggleShowFilters={() =>
                                    setShowFilters((prev) => !prev)
                                }
                                hasActiveFilters={hasActiveFilters}
                                filters={filters}
                                canViewAll={permissions.can_view_all}
                                onApplyFilters={() => {}}
                                onResetFilters={clearFilters}
                            />

                            {/* View Mode Bar + Quick Filter Chips */}
                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 px-3 py-2 border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-900/20">
                                <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5 pr-6">
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-0.5 flex-shrink-0">
                                        Filter:
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => setSelectedAction('')}
                                        className={`px-2 py-0.5 rounded-md text-[11px] font-semibold transition-all cursor-pointer flex-shrink-0 ${
                                            !selectedAction
                                                ? 'bg-blue-600 text-white shadow-2xs'
                                                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                                        }`}
                                    >
                                        All
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setSelectedAction('login')
                                        }
                                        className={`px-2 py-0.5 rounded-md text-[11px] font-semibold transition-all cursor-pointer flex-shrink-0 ${
                                            selectedAction === 'login'
                                                ? 'bg-emerald-600 text-white shadow-2xs'
                                                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                                        }`}
                                    >
                                        Auth
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setSelectedAction('create')
                                        }
                                        className={`px-2 py-0.5 rounded-md text-[11px] font-semibold transition-all cursor-pointer flex-shrink-0 ${
                                            selectedAction === 'create'
                                                ? 'bg-indigo-600 text-white shadow-2xs'
                                                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                                        }`}
                                    >
                                        Creations
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setSelectedAction('update')
                                        }
                                        className={`px-2 py-0.5 rounded-md text-[11px] font-semibold transition-all cursor-pointer flex-shrink-0 ${
                                            selectedAction === 'update'
                                                ? 'bg-blue-600 text-white shadow-2xs'
                                                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                                        }`}
                                    >
                                        Modifications
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setSelectedAction('delete')
                                        }
                                        className={`px-2 py-0.5 rounded-md text-[11px] font-semibold transition-all cursor-pointer flex-shrink-0 ${
                                            selectedAction === 'delete'
                                                ? 'bg-rose-600 text-white shadow-2xs'
                                                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                                        }`}
                                    >
                                        Deletions
                                    </button>
                                </div>

                                <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-950 p-0.5 rounded-lg border border-slate-200/80 dark:border-slate-800 self-end sm:self-auto flex-shrink-0">
                                    <button
                                        type="button"
                                        onClick={() => setViewMode('table')}
                                        className={`flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
                                            viewMode === 'table'
                                                ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-2xs'
                                                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                                        }`}
                                    >
                                        <LayoutList className="w-3 h-3" />
                                        Table
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setViewMode('timeline')}
                                        className={`flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
                                            viewMode === 'timeline'
                                                ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-2xs'
                                                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                                        }`}
                                    >
                                        <History className="w-3 h-3" />
                                        Timeline
                                    </button>
                                </div>
                            </div>

                            {viewMode === 'table' ? (
                                <ActivityLogsTable
                                    logs={paginatedPayload}
                                    hasActiveFilters={hasActiveFilters}
                                    onResetFilters={clearFilters}
                                    onInspectLog={handleInspectLog}
                                    onPageChange={(page) =>
                                        setCurrentPage(page)
                                    }
                                />
                            ) : (
                                <ActivityTimelineView
                                    logs={filteredLogs}
                                    onInspectLog={handleInspectLog}
                                    hasActiveFilters={hasActiveFilters}
                                    onResetFilters={clearFilters}
                                />
                            )}
                        </div>
                    ) : activeTab === 'vendors' ? (
                        <ArchivedVendorsTable
                            vendors={archivedVendors}
                            canRestore={permissions?.can_restore_vendors ?? true}
                            canDelete={permissions?.can_delete_vendors ?? true}
                            onReload={() => {
                                router.reload({ only: ['archivedVendors'] });
                            }}
                        />
                    ) : (
                        <div className="rounded-xl border border-slate-200/90 dark:border-white/5 bg-white dark:bg-[#161B26] p-6 sm:p-8 text-center shadow-2xs dark:shadow-xl">
                            <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 w-12 h-12 mx-auto mb-3 flex items-center justify-center border border-indigo-200 dark:border-indigo-800/60 shadow-2xs">
                                <FileText className="w-6 h-6" />
                            </div>
                            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                                Archived Applications Repository
                            </h3>
                            <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 leading-relaxed">
                                Preserved Letter of Intent (LOI) filings,
                                processed rental submissions, and expired lease
                                requests preserved for municipal compliance.
                            </p>
                            <div className="mt-4 flex justify-center">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        setActiveTab('logs');
                                        setSelectedSubjectType(
                                            'RentalApplication',
                                        );
                                    }}
                                    className="h-7.5 text-xs font-semibold rounded-lg"
                                >
                                    <History className="w-3 h-3 mr-1" />
                                    View Rental Application Audit Trails
                                </Button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Audit Log Inspector Drawer */}
            <LogInspectorSheet
                log={selectedLog}
                open={isInspectorOpen}
                onOpenChange={setIsInspectorOpen}
                onFilterByUser={(userId) => {
                    setSelectedUser(userId.toString());
                }}
                onFilterByAction={(action) => {
                    setSelectedAction(action);
                }}
                canClearLogs={permissions.can_clear_logs}
                onLogDeleted={handleReload}
            />

            {/* Purge Logs Dialog */}
            <PurgeLogsDialog
                open={isClearDialogOpen}
                onOpenChange={setIsClearDialogOpen}
                onSuccess={() => handleReload()}
                title="Purge & Clear Archive Records"
            />
        </>
    );
}

ArchiveIndex.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);
