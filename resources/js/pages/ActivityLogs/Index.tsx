import { Head, router, usePage } from '@inertiajs/react';
import { Download, Trash2 } from 'lucide-react';
import React, { useMemo, useState } from 'react';

import { Button } from '@/components/ui/button';
import type { PageProps } from '@/hooks/use-sidebar-state';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';

import { ActivityLogsFilter } from './ActivityLogsFilter';
import { ActivityLogsSummaryCards } from './ActivityLogsSummaryCards';
import { ActivityLogsTable } from './ActivityLogsTable';
import { PurgeLogsDialog } from './Dialog/PurgeLogsDialog';
import type { ActivityLogsPageProps } from './types';

const breadcrumbs = [
    {
        title: 'Activity Logs',
        href: '/activity-logs',
    },
];

function ActivityLogsIndex() {
    const { props } = usePage<PageProps & ActivityLogsPageProps>();
    const {
        logs,
        filters,
        currentFilters,
        permissions,
    }: ActivityLogsPageProps = props;

    const [searchTerm, setSearchTerm] = useState(currentFilters.search || '');
    const [selectedAction, setSelectedAction] = useState(
        currentFilters.action || '',
    );
    const [selectedSubjectType, setSelectedSubjectType] = useState(
        currentFilters.subject_type || '',
    );
    const [selectedUser, setSelectedUser] = useState(
        currentFilters.user_id?.toString() || '',
    );
    const [startDate, setStartDate] = useState(currentFilters.start_date || '');
    const [endDate, setEndDate] = useState(currentFilters.end_date || '');
    const [showFilters, setShowFilters] = useState(false);

    // Dialog state for clearing old logs
    const [isClearDialogOpen, setIsClearDialogOpen] = useState(false);

    const hasActiveFilters = Boolean(
        searchTerm ||
        selectedAction ||
        selectedSubjectType ||
        selectedUser ||
        startDate ||
        endDate,
    );

    // Dynamic counts
    const criticalCount = useMemo(
        () => logs.data.filter((l) => l.is_critical).length,
        [logs.data],
    );

    const authCount = useMemo(
        () =>
            logs.data.filter(
                (l) =>
                    l.action.includes('login') ||
                    l.action.includes('logout') ||
                    l.action.includes('auth'),
            ).length,
        [logs.data],
    );

    // Apply filters using Inertia router
    const applyFilters = () => {
        const query: Record<string, string> = {};

        if (searchTerm) query.search = searchTerm;
        if (selectedAction) query.action = selectedAction;
        if (selectedSubjectType) query.subject_type = selectedSubjectType;
        if (selectedUser) query.user_id = selectedUser;
        if (startDate) query.start_date = startDate;
        if (endDate) query.end_date = endDate;

        router.get('/activity-logs', query, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    // Clear filters
    const clearFilters = () => {
        setSearchTerm('');
        setSelectedAction('');
        setSelectedSubjectType('');
        setSelectedUser('');
        setStartDate('');
        setEndDate('');
        router.get('/activity-logs', {}, { preserveState: true });
    };

    // Export logs
    const exportLogs = () => {
        const queryParams = new URLSearchParams();

        if (searchTerm) queryParams.set('search', searchTerm);
        if (selectedAction) queryParams.set('action', selectedAction);
        if (selectedSubjectType)
            queryParams.set('subject_type', selectedSubjectType);
        if (selectedUser) queryParams.set('user_id', selectedUser);
        if (startDate) queryParams.set('start_date', startDate);
        if (endDate) queryParams.set('end_date', endDate);

        window.location.href = `/activity-logs/export?${queryParams.toString()}`;
    };

    return (
        <>
            <Head title="Activity Logs" />

            <div className="min-h-screen bg-slate-100/80 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 p-1.5 sm:p-2 md:p-2.5 transition-colors duration-300">
                <div className="mx-auto max-w-[1600px] space-y-2.5 sm:space-y-3">
                    {/* Top unified container – Header and KPI Summary Cards */}
                    <div className="rounded-xl border border-slate-200/80 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-2xs dark:shadow-xl overflow-hidden transition-colors duration-300">
                        {/* Header section */}
                        <div className="relative border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40 px-3.5 sm:px-4 py-2.5 sm:py-3 transition-colors duration-300">
                            <div className="relative flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                {/* Title + Subtext */}
                                <div className="flex flex-col">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 transition-colors duration-300">
                                            Activity Logs & Audit Trail
                                        </h1>

                                        <span className="rounded-md border border-blue-200/80 bg-blue-50/90 px-2 py-0.5 text-[11px] font-semibold text-blue-700 dark:border-blue-800/60 dark:bg-blue-950/50 dark:text-blue-300 transition-colors duration-300">
                                            {logs.total}{' '}
                                            {logs.total === 1
                                                ? 'Log Entry'
                                                : 'Log Entries'}{' '}
                                            Recorded
                                        </span>
                                    </div>

                                    <p className="mt-0.5 text-[11px] sm:text-xs font-normal text-slate-500 dark:text-slate-400 transition-colors duration-300">
                                        {permissions.can_view_all
                                            ? 'Comprehensive system audit history, administrative operations, and user events.'
                                            : 'Your personal activity history and account audit trail.'}
                                    </p>
                                </div>

                                {/* Action Buttons on Header Right */}
                                <div className="flex items-center gap-2">
                                    {permissions.can_export && (
                                        <Button
                                            onClick={exportLogs}
                                            variant="outline"
                                            size="sm"
                                            className="h-8 text-xs px-3 font-semibold rounded-lg border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-2xs transition-all cursor-pointer"
                                        >
                                            <Download className="h-3.5 w-3.5 mr-1.5 text-slate-500" />
                                            Export Logs
                                        </Button>
                                    )}
                                    {permissions.can_clear_logs && (
                                        <Button
                                            onClick={() =>
                                                setIsClearDialogOpen(true)
                                            }
                                            variant="outline"
                                            size="sm"
                                            className="h-8 text-xs px-3 font-semibold rounded-lg bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border-rose-200/80 dark:border-rose-800/60 hover:bg-rose-100 dark:hover:bg-rose-900/40 shadow-2xs transition-all cursor-pointer"
                                        >
                                            <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                                            Purge Logs
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Dynamic KPI Summary Action Cards (3-Card Grid) */}
                        <div className="bg-white dark:bg-[#161B26]">
                            <ActivityLogsSummaryCards
                                totalCount={logs.total}
                                criticalCount={criticalCount}
                                authCount={authCount}
                            />
                        </div>
                    </div>

                    {/* Separate Table & Filter Container */}
                    <div className="rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-sm dark:shadow-xl overflow-hidden transition-colors duration-300">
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
                            onApplyFilters={applyFilters}
                            onResetFilters={clearFilters}
                        />

                        {/* Table Component */}
                        <ActivityLogsTable
                            logs={logs}
                            hasActiveFilters={hasActiveFilters}
                            onResetFilters={clearFilters}
                        />
                    </div>
                </div>
            </div>

            {/* Clear Logs Dialog Component */}
            <PurgeLogsDialog
                open={isClearDialogOpen}
                onOpenChange={setIsClearDialogOpen}
                onSuccess={() => router.reload()}
            />
        </>
    );
}

ActivityLogsIndex.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default ActivityLogsIndex;
