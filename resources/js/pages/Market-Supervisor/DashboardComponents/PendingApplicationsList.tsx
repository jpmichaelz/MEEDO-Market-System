import { Link } from '@inertiajs/react';
import {
    AlertTriangle,
    Dices,
    SquareArrowOutUpRight,
    Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';

import { route } from 'ziggy-js';

interface PendingApplication {
    application_id: number;
    application_type: 'rental' | 'loi' | 'contract_termination';
    application_status: string;
    submitted_at: string;
    vendor_name: string;
    stall_number: string;
    stall_establishment: string;
    has_conflict?: boolean;
    competing_count?: number;
    termination_reason?: string;
}

interface MergedConflictGroup {
    stall_number: string;
    establishment: string;
    applications: PendingApplication[];
}

interface PendingApplicationsListProps {
    pendingApplications: PendingApplication[];
}

export default function PendingApplicationsList({
    pendingApplications,
}: PendingApplicationsListProps) {
    const [filter, setFilter] = useState<
        'all' | 'loi' | 'rental' | 'contract_termination' | 'conflicts'
    >('all');

    const MAX_VISIBLE_APPLICATIONS = 2;

    // Separate merged conflicts vs regular applications
    const { conflictGroups, regularApplications } = useMemo(() => {
        const conflictsMap: Record<string, MergedConflictGroup> = {};
        const regular: PendingApplication[] = [];

        pendingApplications.forEach((app) => {
            if (app.has_conflict && app.stall_number !== 'N/A') {
                const key = `${app.stall_establishment}-${app.stall_number}`;
                if (!conflictsMap[key]) {
                    conflictsMap[key] = {
                        stall_number: app.stall_number,
                        establishment: app.stall_establishment,
                        applications: [],
                    };
                }
                conflictsMap[key].applications.push(app);
            } else {
                regular.push(app);
            }
        });

        return {
            conflictGroups: Object.values(conflictsMap),
            regularApplications: regular,
        };
    }, [pendingApplications]);

    // Filter regular applications based on current active tab
    const filteredRegularApplications = useMemo(() => {
        if (filter === 'conflicts') return [];
        if (filter === 'all') return regularApplications;
        return regularApplications.filter(
            (app) => app.application_type === filter,
        );
    }, [regularApplications, filter]);

    const visibleApplications = filteredRegularApplications.slice(
        0,
        MAX_VISIBLE_APPLICATIONS,
    );
    const hiddenCount =
        filteredRegularApplications.length - MAX_VISIBLE_APPLICATIONS;
    const totalConflicts = conflictGroups.length;

    const viewAllRoute =
        filter === 'contract_termination'
            ? route('market-supervisor.contract-terminations.index')
            : filter === 'loi'
              ? route('market-supervisor.manage-vendors.index')
              : route('market-supervisor.rental-applications.index');

    const getMoreLabel = () => {
        if (filter === 'rental')
            return `+${hiddenCount} more pending rental applications`;
        if (filter === 'loi') return `+${hiddenCount} more pending LOI vendors`;
        if (filter === 'contract_termination')
            return `+${hiddenCount} more pending termination requests`;
        return `+${hiddenCount} more pending applications`;
    };

    const getApplicationAction = (application: PendingApplication) => {
        if (application.application_type === 'loi') {
            return {
                url: route('market-supervisor.manage-vendors.index'),
                title: 'Review Letter of Intent in Manage Vendors',
                badgeBg:
                    'bg-purple-50 text-purple-600 hover:bg-purple-100 dark:bg-purple-950/60 dark:text-purple-300 dark:hover:bg-purple-900',
            };
        }
        if (application.application_type === 'contract_termination') {
            return {
                url: route('market-supervisor.contract-terminations.index'),
                title: 'Review Contract Termination Request',
                badgeBg:
                    'bg-rose-50 text-rose-600 hover:bg-rose-100 dark:bg-rose-950/60 dark:text-rose-300 dark:hover:bg-rose-900',
            };
        }
        return {
            url: route('market-supervisor.rental-applications.index'),
            title: 'Review Rental Application',
            badgeBg:
                'bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-900/60 dark:text-blue-300 dark:hover:bg-blue-800',
        };
    };

    return (
        <div className="md:col-span-2 lg:col-span-2 bg-slate-50 dark:bg-[#161B26] p-3.5 sm:p-4.5 rounded-2xl shadow-sm border border-slate-200/90 dark:border-slate-800 transition-all duration-200">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3 pb-2.5 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                    <h2 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
                        Pending Applications
                    </h2>
                    {totalConflicts > 0 && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-500 text-white shadow-xs">
                            <AlertTriangle className="w-3 h-3" />
                            {totalConflicts}{' '}
                            {totalConflicts === 1
                                ? 'Stall Conflict'
                                : 'Stall Conflicts'}
                        </span>
                    )}
                </div>

                <div className="flex items-center gap-2">
                    {/* Filter Tabs */}
                    <div className="flex bg-slate-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-0.5">
                        <button
                            type="button"
                            onClick={() => setFilter('all')}
                            className={`px-2 py-1 text-xs font-medium rounded-md transition-colors ${
                                filter === 'all'
                                    ? 'bg-blue-600 text-white'
                                    : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white'
                            }`}
                        >
                            All
                        </button>
                        <button
                            type="button"
                            onClick={() => setFilter('loi')}
                            className={`px-2 py-1 text-xs font-medium rounded-md transition-colors ${
                                filter === 'loi'
                                    ? 'bg-blue-600 text-white'
                                    : 'text-purple-600 hover:text-purple-800 dark:text-purple-400 dark:hover:text-purple-200'
                            }`}
                        >
                            LOI
                        </button>
                        <button
                            type="button"
                            onClick={() => setFilter('rental')}
                            className={`px-2 py-1 text-xs font-medium rounded-md transition-colors ${
                                filter === 'rental'
                                    ? 'bg-blue-600 text-white'
                                    : 'text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200'
                            }`}
                        >
                            Rental
                        </button>
                        <button
                            type="button"
                            onClick={() => setFilter('contract_termination')}
                            className={`px-2 py-1 text-xs font-medium rounded-md transition-colors ${
                                filter === 'contract_termination'
                                    ? 'bg-rose-600 text-white'
                                    : 'text-rose-600 hover:text-rose-800 dark:text-rose-400 dark:hover:text-rose-200'
                            }`}
                        >
                            CT
                        </button>
                        {totalConflicts > 0 && (
                            <button
                                type="button"
                                onClick={() => setFilter('conflicts')}
                                className={`px-2 py-1 text-xs font-bold rounded-md transition-colors flex items-center gap-1 ${
                                    filter === 'conflicts'
                                        ? 'bg-amber-600 text-white'
                                        : 'text-amber-700 hover:text-amber-900 dark:text-amber-400 dark:hover:text-amber-200'
                                }`}
                            >
                                <Dices className="w-3.5 h-3.5" />
                                Conflicts ({totalConflicts})
                            </button>
                        )}
                    </div>
                    <Link
                        href={viewAllRoute}
                        className="text-xs font-bold text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
                    >
                        View all →
                    </Link>
                </div>
            </div>

            <div className="space-y-2">
                {/* 1. MERGED STALL CONFLICT CONTAINERS */}
                {(filter === 'all' ||
                    filter === 'conflicts' ||
                    filter === 'rental') &&
                    conflictGroups.map((group) => (
                        <div
                            key={`conflict-${group.establishment}-${group.stall_number}`}
                            className="rounded-lg p-2.5 sm:p-3 bg-amber-50/90 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800/80 shadow-xs space-y-2 transition-all"
                        >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-black bg-amber-600 text-white shadow-2xs">
                                        <Dices className="w-3.5 h-3.5" />
                                        Raffle Required
                                    </span>
                                    <span className="font-extrabold text-sm text-slate-900 dark:text-white">
                                        Stall #{group.stall_number}
                                    </span>
                                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                                        ({group.establishment})
                                    </span>
                                </div>

                                <Link
                                    href={route(
                                        'market-supervisor.rental-applications.index',
                                    )}
                                    className="px-3 py-1 rounded-md bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-xs inline-flex items-center gap-1.5 shadow-2xs shrink-0 transition-colors"
                                >
                                    <Dices className="w-3.5 h-3.5" />
                                    <span>Resolve Raffle</span>
                                </Link>
                            </div>

                            {/* Merged Applicants List */}
                            <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-amber-200/70 dark:border-amber-900/50">
                                <span className="text-[11px] font-bold text-amber-900 dark:text-amber-200">
                                    Competing Applicants (
                                    {group.applications.length}):
                                </span>
                                {group.applications.map((app, idx) => (
                                    <span
                                        key={app.application_id}
                                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-bold bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-amber-300 dark:border-amber-800"
                                    >
                                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                                        <span>{app.vendor_name}</span>
                                        {idx <
                                            group.applications.length - 1 && (
                                            <span className="text-[10px] font-bold text-amber-700 dark:text-amber-400 ml-1">
                                                vs
                                            </span>
                                        )}
                                    </span>
                                ))}
                            </div>
                        </div>
                    ))}

                {/* 2. REGULAR APPLICATIONS LIST (Max 2 items) */}
                {filter !== 'conflicts' && (
                    <>
                        {visibleApplications.map((application) => (
                            <div
                                key={`${application.application_type}-${application.application_id}`}
                                className={`rounded-lg p-2 md:p-2.5 border transition-all duration-200 ${
                                    application.application_type ===
                                    'contract_termination'
                                        ? 'bg-rose-50/50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/40'
                                        : application.application_status ===
                                            'pending'
                                          ? 'bg-amber-50/50 dark:bg-amber-900/10 border-amber-200 dark:border-amber-800/40'
                                          : application.application_status ===
                                              'under_review'
                                            ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-300/70 dark:border-blue-600/50'
                                            : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700'
                                }`}
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex flex-wrap items-center gap-1.5 md:gap-2">
                                            <div className="flex items-center gap-1.5">
                                                <div
                                                    className={`w-1.5 h-1.5 rounded-full animate-pulse ${
                                                        application.application_type ===
                                                        'contract_termination'
                                                            ? 'bg-rose-500'
                                                            : application.application_type ===
                                                                'loi'
                                                              ? 'bg-purple-500'
                                                              : 'bg-blue-500'
                                                    }`}
                                                />
                                                <span className="text-xs font-semibold text-gray-900 dark:text-white truncate">
                                                    {application.vendor_name}
                                                </span>
                                            </div>

                                            {application.application_type ===
                                            'rental' ? (
                                                <>
                                                    <span className="text-[10px] md:text-[11px] font-medium text-gray-600 dark:text-gray-300">
                                                        • Stall{' '}
                                                        {
                                                            application.stall_number
                                                        }
                                                    </span>
                                                    <span className="text-[10px] md:text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                                        •{' '}
                                                        {
                                                            application.stall_establishment
                                                        }
                                                    </span>
                                                </>
                                            ) : application.application_type ===
                                              'loi' ? (
                                                <span className="text-[10px] md:text-[11px] text-purple-600 dark:text-purple-400 font-medium">
                                                    • Letter of Intent
                                                </span>
                                            ) : (
                                                <>
                                                    <span className="text-[10px] md:text-[11px] font-medium text-gray-600 dark:text-gray-300">
                                                        • Stall{' '}
                                                        {
                                                            application.stall_number
                                                        }
                                                    </span>
                                                    <span className="text-[10px] md:text-[11px] text-rose-600 dark:text-rose-400 font-semibold">
                                                        • Contract Termination
                                                    </span>
                                                </>
                                            )}
                                        </div>

                                        <div className="flex items-center gap-1.5 mt-0.5">
                                            <span
                                                className={`inline-flex items-center px-1.5 py-0.2 rounded-full text-[10px] md:text-[11px] font-medium ${
                                                    application.application_type ===
                                                    'contract_termination'
                                                        ? 'bg-rose-100/80 text-rose-800 dark:bg-rose-900/50 dark:text-rose-200 border border-rose-200/80 dark:border-rose-800/40'
                                                        : application.application_status ===
                                                            'pending'
                                                          ? 'bg-amber-100/80 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200'
                                                          : application.application_status ===
                                                              'under_review'
                                                            ? 'bg-blue-100/80 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200'
                                                            : 'bg-gray-100/80 text-gray-800 dark:bg-gray-700/50 dark:text-gray-300'
                                                }`}
                                            >
                                                {application.application_type ===
                                                'contract_termination'
                                                    ? 'Termination Request'
                                                    : application.application_status ===
                                                        'pending'
                                                      ? 'Pending'
                                                      : application.application_status ===
                                                          'under_review'
                                                        ? 'Under Review'
                                                        : 'Submitted'}
                                            </span>
                                            <span className="text-[10px] md:text-[11px] text-gray-400">
                                                {application.submitted_at}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-1.5 ml-2 shrink-0">
                                        <Link
                                            href={
                                                getApplicationAction(
                                                    application,
                                                ).url
                                            }
                                            className={`p-1.5 rounded-md transition-colors cursor-pointer ${getApplicationAction(application).badgeBg}`}
                                            title={
                                                getApplicationAction(
                                                    application,
                                                ).title
                                            }
                                        >
                                            <SquareArrowOutUpRight className="w-3.5 h-3.5" />
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {/* More pending applications indicator */}
                        {hiddenCount > 0 && (
                            <div className="flex items-center justify-center pt-1.5">
                                <Link
                                    href={viewAllRoute}
                                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 transition-colors"
                                >
                                    <span>{getMoreLabel()}</span>
                                    <span>→</span>
                                </Link>
                            </div>
                        )}
                    </>
                )}

                {/* Empty State */}
                {conflictGroups.length === 0 &&
                    filteredRegularApplications.length === 0 && (
                        <div className="text-center py-4 md:py-5 text-gray-500 dark:text-gray-400">
                            <div className="w-8 h-8 md:w-9 md:h-9 mx-auto mb-1.5 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                                <Users className="w-4 h-4 text-gray-400" />
                            </div>
                            <p className="text-xs font-medium text-gray-900 dark:text-white">
                                No pending applications
                            </p>
                            <p className="text-[10px] md:text-[11px] mt-0.5 text-gray-500 dark:text-gray-400">
                                All authorization queues are currently clear
                            </p>
                        </div>
                    )}
            </div>
        </div>
    );
}
