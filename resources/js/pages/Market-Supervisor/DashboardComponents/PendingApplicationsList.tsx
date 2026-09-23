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

    const getEstablishmentDisplay = (establishment: string) => {
        const establishmentMap: Record<string, string> = {
            bus_terminal: 'Bus Terminal',
            public_market: 'Public Market',
            public_gymnasium: 'Public Gymnasium',
            lambago_cafe_barangay_6: 'Lambago Cafe (Brgy 6)',
            lambago_cafe_barangay_3: 'Lambago Cafe (Brgy 3)',
            memory_square: 'Memory Square',
        };
        return (
            establishmentMap[establishment] ||
            establishment.replace(/_/g, ' ')
        );
    };

    return (
        <div className="md:col-span-2 lg:col-span-2 bg-slate-50 dark:bg-[#161B26] p-3 sm:p-4 rounded-2xl shadow-sm border border-slate-200/90 dark:border-slate-800 transition-all duration-200">
            {/* Header */}
            <div className="flex items-center justify-between gap-2 mb-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                    <h2 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 tracking-tight truncate">
                        Pending Applications
                    </h2>
                    {totalConflicts > 0 && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-400/40 shrink-0">
                            <AlertTriangle className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-amber-600 dark:text-amber-400" />
                            {totalConflicts}{' '}
                            {totalConflicts === 1
                                ? 'Conflict'
                                : 'Conflicts'}
                        </span>
                    )}
                </div>

                <Link
                    href={viewAllRoute}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 transition-colors shrink-0"
                >
                    View all →
                </Link>
            </div>

            {/* Filter Tabs Bar (Horizontal scrolling on mobile) */}
            <div className="flex items-center gap-1 overflow-x-auto pb-1.5 mb-2.5 no-scrollbar text-xs">
                <button
                    type="button"
                    onClick={() => setFilter('all')}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all shrink-0 cursor-pointer ${
                        filter === 'all'
                            ? 'bg-blue-600 text-white shadow-2xs'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                >
                    All
                </button>
                <button
                    type="button"
                    onClick={() => setFilter('loi')}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all shrink-0 cursor-pointer ${
                        filter === 'loi'
                            ? 'bg-purple-600 text-white shadow-2xs'
                            : 'bg-slate-100 dark:bg-slate-800 text-purple-700 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/40'
                    }`}
                >
                    LOI
                </button>
                <button
                    type="button"
                    onClick={() => setFilter('rental')}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all shrink-0 cursor-pointer ${
                        filter === 'rental'
                            ? 'bg-blue-600 text-white shadow-2xs'
                            : 'bg-slate-100 dark:bg-slate-800 text-blue-700 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40'
                    }`}
                >
                    Rental
                </button>
                <button
                    type="button"
                    onClick={() => setFilter('contract_termination')}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all shrink-0 cursor-pointer ${
                        filter === 'contract_termination'
                            ? 'bg-rose-600 text-white shadow-2xs'
                            : 'bg-slate-100 dark:bg-slate-800 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40'
                    }`}
                >
                    CT
                </button>
                {totalConflicts > 0 && (
                    <button
                        type="button"
                        onClick={() => setFilter('conflicts')}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold transition-all shrink-0 cursor-pointer ${
                            filter === 'conflicts'
                                ? 'bg-amber-600 text-white shadow-2xs'
                                : 'bg-amber-100/80 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 hover:bg-amber-200'
                        }`}
                    >
                        <Dices className="w-3.5 h-3.5" />
                        <span>Conflicts ({totalConflicts})</span>
                    </button>
                )}
            </div>

            <div className="space-y-2">
                {/* 1. MERGED STALL CONFLICT CONTAINERS */}
                {(filter === 'all' ||
                    filter === 'conflicts' ||
                    filter === 'rental') &&
                    conflictGroups.map((group) => (
                        <div
                            key={`conflict-${group.establishment}-${group.stall_number}`}
                            className="rounded-xl p-2.5 sm:p-3 bg-amber-50/80 dark:bg-amber-950/25 border border-amber-300/80 dark:border-amber-800/60 shadow-xs space-y-2 transition-all"
                        >
                            {/* Top row: Stall info + Resolve action */}
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-600 text-white shadow-2xs shrink-0">
                                        <Dices className="w-3 h-3" />
                                        Raffle
                                    </span>
                                    <span className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white truncate">
                                        Stall #{group.stall_number}
                                    </span>
                                    <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                        • {getEstablishmentDisplay(group.establishment)}
                                    </span>
                                </div>

                                <Link
                                    href={route(
                                        'market-supervisor.rental-applications.index',
                                    )}
                                    className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white font-bold text-[11px] sm:text-xs inline-flex items-center gap-1 shadow-2xs shrink-0 transition-all cursor-pointer active:scale-95"
                                >
                                    <Dices className="w-3.5 h-3.5" />
                                    <span>Resolve</span>
                                </Link>
                            </div>

                            {/* Competing Applicants Pill List */}
                            <div className="flex items-center gap-1.5 flex-wrap pt-1.5 border-t border-amber-200/70 dark:border-amber-900/40 text-xs">
                                <span className="text-[10px] sm:text-[11px] font-semibold text-amber-900 dark:text-amber-200 shrink-0">
                                    Competing ({group.applications.length}):
                                </span>
                                <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                                    {group.applications.map((app, idx) => (
                                        <span key={app.application_id} className="inline-flex items-center gap-1">
                                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border border-amber-200/80 dark:border-amber-800/60 shadow-2xs">
                                                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                                                <span className="truncate max-w-[120px] sm:max-w-[150px]">{app.vendor_name}</span>
                                            </span>
                                            {idx < group.applications.length - 1 && (
                                                <span className="text-[10px] font-bold text-amber-700 dark:text-amber-400">
                                                    vs
                                                </span>
                                            )}
                                        </span>
                                    ))}
                                </div>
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
