import { Link } from '@inertiajs/react';
import { AlertTriangle, ChevronRight, Dices, Users } from 'lucide-react';
import { useMemo } from 'react';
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
    const MAX_VISIBLE_ITEMS = 4;

    // Group conflicting applications by stall vs regular applications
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

    const totalConflicts = conflictGroups.length;
    const totalCount = pendingApplications.length;

    // Allocate top slots to conflicts, then regular items up to MAX_VISIBLE_ITEMS
    const visibleConflicts = conflictGroups.slice(0, MAX_VISIBLE_ITEMS);
    const remainingSlots = Math.max(
        0,
        MAX_VISIBLE_ITEMS - visibleConflicts.length,
    );
    const visibleRegular = regularApplications.slice(0, remainingSlots);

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
            establishmentMap[establishment] || establishment.replace(/_/g, ' ')
        );
    };

    const getApplicationConfig = (app: PendingApplication) => {
        switch (app.application_type) {
            case 'loi':
                return {
                    url: route('market-supervisor.manage-vendors.index', {
                        viewVendorId: app.application_id,
                        tab: 'documents',
                    }),
                    label: 'LOI',
                    tagClass:
                        'bg-purple-50 text-purple-700 border-purple-200/80 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-800/60',
                    locationText: 'Letter of Intent Review',
                };
            case 'contract_termination':
                return {
                    url: route('market-supervisor.contract-terminations.index', {
                        reviewRentalId: app.application_id,
                    }),
                    label: 'Termination',
                    tagClass:
                        'bg-rose-50 text-rose-700 border-rose-200/80 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60',
                    locationText: `Stall ${app.stall_number} • ${getEstablishmentDisplay(app.stall_establishment)}`,
                };
            case 'rental':
            default:
                return {
                    url: route('market-supervisor.rental-applications.index', {
                        viewApplicationId: app.application_id,
                        search: app.vendor_name !== 'N/A' ? app.vendor_name : undefined,
                    }),
                    label: 'Rental',
                    tagClass:
                        'bg-blue-50 text-blue-700 border-blue-200/80 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800/60',
                    locationText: `Stall ${app.stall_number} • ${getEstablishmentDisplay(app.stall_establishment)}`,
                };
        }
    };

    return (
        <div className="md:col-span-2 lg:col-span-2 bg-white dark:bg-[#161B26] p-3.5 sm:p-4 rounded-xl shadow-md border border-slate-200/90 dark:border-slate-800 transition-all duration-200 flex flex-col justify-between">
            <div>
                {/* Header */}
                <div className="flex items-center justify-between gap-2 mb-3 pb-2.5 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-2 min-w-0">
                        <h2 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                            Pending Applications
                        </h2>
                        {totalCount > 0 && (
                            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                {totalCount}
                            </span>
                        )}
                        {totalConflicts > 0 && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-400/40 shrink-0">
                                <AlertTriangle className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400" />
                                {totalConflicts}{' '}
                                {totalConflicts === 1
                                    ? 'Conflict'
                                    : 'Conflicts'}
                            </span>
                        )}
                    </div>

                    <Link
                        href={route(
                            'market-supervisor.rental-applications.index',
                        )}
                        className="text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors shrink-0"
                    >
                        View all →
                    </Link>
                </div>

                {/* Applications List */}
                <div className="space-y-1.5">
                    {/* 1. COMPACT STALL CONFLICT ROWS */}
                    {visibleConflicts.map((group) => (
                        <Link
                            key={`conflict-${group.establishment}-${group.stall_number}`}
                            href={route(
                                'market-supervisor.rental-applications.index',
                            )}
                            className="group flex items-center justify-between gap-3 p-2.5 rounded-lg bg-amber-50/70 hover:bg-amber-100/70 dark:bg-amber-950/25 dark:hover:bg-amber-950/40 border border-amber-400 dark:border-amber-600/80 hover:border-amber-500 dark:hover:border-amber-500 transition-all duration-150"
                        >
                            <div className="flex items-center gap-2.5 min-w-0">
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-600 text-white shrink-0">
                                    <Dices className="w-3 h-3" />
                                    Raffle
                                </span>
                                <div className="min-w-0">
                                    <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white truncate">
                                        Stall #{group.stall_number} •{' '}
                                        {getEstablishmentDisplay(
                                            group.establishment,
                                        )}
                                    </p>
                                    <p className="text-[11px] text-amber-800 dark:text-amber-300 truncate">
                                        {group.applications.length} competing
                                        applicants • Raffle needed
                                    </p>
                                </div>
                            </div>

                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 dark:text-amber-300 group-hover:translate-x-0.5 transition-transform shrink-0">
                                Resolve <ChevronRight className="w-3.5 h-3.5" />
                            </span>
                        </Link>
                    ))}

                    {/* 2. REGULAR APPLICATIONS */}
                    {visibleRegular.map((app) => {
                        const config = getApplicationConfig(app);
                        const isUnderReview =
                            app.application_status === 'under_review';

                        return (
                            <Link
                                key={`${app.application_type}-${app.application_id}`}
                                href={config.url}
                                className="group flex items-center justify-between gap-3 p-2.5 rounded-lg bg-slate-50/70 hover:bg-slate-100 dark:bg-slate-900/50 dark:hover:bg-slate-800/70 border border-slate-300 dark:border-slate-600 hover:border-slate-400 dark:hover:border-slate-500 transition-all duration-150"
                            >
                                <div className="flex items-center gap-2.5 min-w-0">
                                    <span
                                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border shrink-0 ${config.tagClass}`}
                                    >
                                        {config.label}
                                    </span>
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-1.5">
                                            <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
                                                {app.vendor_name}
                                            </p>
                                            {isUnderReview && (
                                                <span className="px-1.5 py-0.2 rounded text-[9px] font-medium bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300">
                                                    Under Review
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                            {config.locationText}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                    <span className="text-[11px] text-slate-400 dark:text-slate-500 hidden sm:inline">
                                        {app.submitted_at}
                                    </span>
                                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200 group-hover:translate-x-0.5 transition-all" />
                                </div>
                            </Link>
                        );
                    })}

                    {/* 3. EMPTY STATE */}
                    {totalCount === 0 && (
                        <div className="text-center py-6 text-slate-500 dark:text-slate-400">
                            <div className="w-9 h-9 mx-auto mb-2 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                                <Users className="w-4 h-4 text-slate-400" />
                            </div>
                            <p className="text-xs font-semibold text-slate-900 dark:text-white">
                                No pending applications
                            </p>
                            <p className="text-[11px] mt-0.5 text-slate-500 dark:text-slate-400">
                                All authorization queues are currently clear
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
