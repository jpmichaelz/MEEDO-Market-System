import { Head, router, usePage } from '@inertiajs/react';
import {
    Activity,
    FileSpreadsheet,
    History,
    LayoutList,
    RefreshCw,
    Trash2,
} from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import type { PageProps } from '@/hooks/use-sidebar-state';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';

import { ActivityLogsFilter } from './ActivityLogsFilter';
import { ActivityLogsSummaryCards } from './ActivityLogsSummaryCards';
import { ActivityLogsTable } from './ActivityLogsTable';
import { ActivityTimelineView } from './components/ActivityTimelineView';
import { LogInspectorSheet } from './components/LogInspectorSheet';
import { PurgeLogsDialog } from './Dialog/PurgeLogsDialog';
import type { ActivityLogsPageProps, LogEntry } from './types';

const breadcrumbs = [
    {
        title: 'Activity Logs',
        href: '/activity-logs',
    },
];

function ActivityLogsIndex() {
    const { props } = usePage<PageProps & ActivityLogsPageProps>();
    const { logs, filters, permissions }: ActivityLogsPageProps = props;

    // Pure React filter state (keeps URL clean as /activity-logs without page reloads)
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

    // Dialog state for clearing old/all logs permanently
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

    // Dynamic KPI metrics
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

        toast.info('Generating audit CSV export...');
        window.location.href = `/activity-logs/export?${queryParams.toString()}`;
        setTimeout(() => setIsExporting(false), 2000);
    };

    // Reload logs from server
    const handleReload = () => {
        setIsReloading(true);
        router.reload({
            onFinish: () => {
                setIsReloading(false);
                toast.success('Activity logs refreshed');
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
            <Head title="Activity Logs" />

            <div className="min-h-screen bg-slate-100/90 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 p-2 sm:p-3 md:p-4 pb-28 sm:pb-32 md:pb-6 transition-colors duration-300">
                <div className="mx-auto max-w-[1600px] space-y-3 sm:space-y-3.5">
                    {/* Top Container – Header and KPI Cards */}
                    <div className="rounded-xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#151B28] shadow-md sm:shadow-lg dark:shadow-2xl overflow-hidden transition-all duration-300">
                        {/* Header Section */}
                        <div className="relative border-b border-slate-200/90 dark:border-slate-800/90 bg-slate-50/90 dark:bg-slate-900/60 px-3.5 sm:px-4.5 py-3 sm:py-3.5 transition-colors">
                            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                                {/* Title + Subtext */}
                                <div className="flex flex-col">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <div className="p-1.5 rounded-lg bg-blue-600 dark:bg-blue-500 text-white shadow-xs">
                                            <Activity className="h-4 w-4" />
                                        </div>
                                        <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
                                            Activity Logs & Audit Trail
                                        </h1>

                                        <span className="rounded-full border border-blue-200 bg-blue-50/90 px-2 py-0.5 text-[11px] font-bold text-blue-700 dark:border-blue-800/80 dark:bg-blue-950/60 dark:text-blue-300 shadow-2xs">
                                            {rawLogs.length.toLocaleString()}{' '}
                                            {rawLogs.length === 1
                                                ? 'Entry'
                                                : 'Entries'}
                                        </span>
                                    </div>

                                    <p className="mt-0.5 text-[11px] sm:text-xs font-normal text-slate-500 dark:text-slate-400">
                                        {permissions.can_view_all
                                            ? 'Comprehensive system audit history, administrative operations, and user events.'
                                            : permissions.role === 'market_supervisor'
                                            ? 'Market operations audit trail, stall rental events, and departmental activity.'
                                            : 'Your personal activity history and verified account audit trail.'}
                                    </p>
                                </div>

                                {/* Action Buttons on Header */}
                                <div className="flex items-center gap-1.5 flex-wrap">
                                    <Button
                                        onClick={handleReload}
                                        variant="outline"
                                        size="sm"
                                        disabled={isReloading}
                                        aria-label="Refresh activity logs"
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
                                            aria-label="Export activity logs to CSV"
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
                                            aria-label="Clear or purge activity logs"
                                            className="h-7.5 text-xs px-2.5 font-semibold rounded-lg bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border-rose-200/90 dark:border-rose-800/60 hover:bg-rose-100 dark:hover:bg-rose-900/40 cursor-pointer shadow-2xs"
                                        >
                                            <Trash2 className="h-3 w-3 mr-1" />
                                            Clear / Purge Logs
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Interactive KPI Summary Cards */}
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
                    </div>

                    {/* Main Table & Filter Container */}
                    <div className="rounded-xl border border-slate-200/90 dark:border-white/10 bg-white dark:bg-[#151B28] shadow-md sm:shadow-lg dark:shadow-2xl overflow-hidden transition-all duration-300">
                        {/* Filter Bar Component */}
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
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 px-3 sm:px-4 py-2.5 border-b border-slate-200/90 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/40">
                            {/* Quick Filter Chips - Scrollable on mobile */}
                            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1 flex-shrink-0">
                                    Quick Filter:
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setSelectedAction('')}
                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex-shrink-0 shadow-2xs ${
                                        !selectedAction
                                            ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 ring-2 ring-slate-900/20 dark:ring-white/20'
                                            : 'bg-white dark:bg-slate-800 border border-slate-300/80 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-750'
                                    }`}
                                >
                                    All
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setSelectedAction('login')}
                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex-shrink-0 shadow-2xs ${
                                        selectedAction === 'login'
                                            ? 'bg-emerald-600 text-white ring-2 ring-emerald-500/30'
                                            : 'bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100/70 dark:hover:bg-emerald-900/50'
                                    }`}
                                >
                                    Auth
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setSelectedAction('create')}
                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex-shrink-0 shadow-2xs ${
                                        selectedAction === 'create'
                                            ? 'bg-indigo-600 text-white ring-2 ring-indigo-500/30'
                                            : 'bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 text-indigo-800 dark:text-indigo-300 hover:bg-indigo-100/70 dark:hover:bg-indigo-900/50'
                                    }`}
                                >
                                    Creations
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setSelectedAction('update')}
                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex-shrink-0 shadow-2xs ${
                                        selectedAction === 'update'
                                            ? 'bg-blue-600 text-white ring-2 ring-blue-500/30'
                                            : 'bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-300 hover:bg-blue-100/70 dark:hover:bg-blue-900/50'
                                    }`}
                                >
                                    Modifications
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setSelectedAction('delete')}
                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex-shrink-0 shadow-2xs ${
                                        selectedAction === 'delete'
                                            ? 'bg-rose-600 text-white ring-2 ring-rose-500/30'
                                            : 'bg-rose-50/60 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300 hover:bg-rose-100/70 dark:hover:bg-rose-900/50'
                                    }`}
                                >
                                    Deletions
                                </button>
                            </div>

                            {/* View Switcher Controls (Table vs Timeline) */}
                            <div className="flex items-center gap-1 bg-slate-200/80 dark:bg-slate-950 p-1 rounded-lg border border-slate-300/80 dark:border-slate-800 self-end sm:self-auto flex-shrink-0">
                                <button
                                    type="button"
                                    onClick={() => setViewMode('table')}
                                    className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
                                        viewMode === 'table'
                                            ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-xs'
                                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                                    }`}
                                >
                                    <LayoutList className="w-3.5 h-3.5" />
                                    Table
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setViewMode('timeline')}
                                    className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold transition-all cursor-pointer ${
                                        viewMode === 'timeline'
                                            ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-xs'
                                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                                    }`}
                                >
                                    <History className="w-3.5 h-3.5" />
                                    Timeline
                                </button>
                            </div>
                        </div>

                        {/* View Body */}
                        {viewMode === 'table' ? (
                            <ActivityLogsTable
                                logs={paginatedPayload}
                                hasActiveFilters={hasActiveFilters}
                                onResetFilters={clearFilters}
                                onInspectLog={handleInspectLog}
                                onPageChange={(page) => setCurrentPage(page)}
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
                </div>
            </div>

            {/* Audit Log Inspector Slide-over Drawer */}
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

            {/* Clear / Purge Logs Dialog Component */}
            <PurgeLogsDialog
                open={isClearDialogOpen}
                onOpenChange={setIsClearDialogOpen}
                onSuccess={() => handleReload()}
                title="Purge & Clear Activity Logs"
            />
        </>
    );
}

ActivityLogsIndex.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default ActivityLogsIndex;
