import { Link } from '@inertiajs/react';
import {
    ArrowUpRight,
    Building2,
    Calendar,
    CheckCircle2,
    Clock,
    FileCheck,
    FileText,
    History,
    Layers,
    Map,
    MapPin,
    PhilippinePeso,
    ShieldAlert,
    Store,
} from 'lucide-react';
import React, { useMemo, useState } from 'react';

import { getStallStatusSvg } from '@/utils/stallStatus';
import type { StallRentalItem, vendor } from '../../type';

function formatDate(dateStr?: string | null) {
    if (!dateStr) return '—';
    try {
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return dateStr;
        return d.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    } catch {
        return dateStr;
    }
}

function formatCurrency(amount?: number | string | null) {
    if (amount === undefined || amount === null || amount === '') return '—';
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    if (isNaN(num)) return '—';
    return `₱${num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatEstablishmentName(name?: string | null) {
    if (!name) return 'Public Market';
    return name
        .replace(/_/g, ' ')
        .replace(/\b\w/g, (char) => char.toUpperCase());
}

function StallStatusBadge({ status, isApplication }: { status?: string; isApplication?: boolean }) {
    const s = (status ?? 'available').toLowerCase();

    if (isApplication || s === 'pending') {
        return (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300 capitalize">
                <span className="h-1.5 w-1.5 rounded-full shrink-0 bg-amber-500 animate-pulse" />
                Application Pending
            </span>
        );
    }

    const cfg = {
        occupied: {
            bg: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800',
            dot: 'bg-emerald-500',
            label: 'Occupied',
        },
        active: {
            bg: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800',
            dot: 'bg-emerald-500',
            label: 'Active Lease',
        },
        available: {
            bg: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800',
            dot: 'bg-blue-500',
            label: 'Available',
        },
        maintenance: {
            bg: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800',
            dot: 'bg-amber-500',
            label: 'Maintenance',
        },
        reserved: {
            bg: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-800',
            dot: 'bg-purple-500',
            label: 'Reserved',
        },
        terminated: {
            bg: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800',
            dot: 'bg-rose-500',
            label: 'Terminated',
        },
    }[s] ?? {
        bg: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
        dot: 'bg-slate-400',
        label: status ? status.replace(/_/g, ' ') : 'Unknown',
    };

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold capitalize ${cfg.bg}`}
        >
            <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${cfg.dot}`} />
            {cfg.label}
        </span>
    );
}

interface StallCardProps {
    rental: StallRentalItem & {
        is_application?: boolean;
        application_created_at?: string;
    };
    index: number;
    totalStalls: number;
}

function StallCard({ rental, index, totalStalls }: StallCardProps) {
    const stallNumber = rental.stall?.stall_number || `Stall #${index + 1}`;
    const establishmentName = formatEstablishmentName(
        rental.stall?.establishment?.name,
    );
    const sectionName = rental.stall?.section?.section_name;
    const stallStatus = rental.stall?.status || 'available';
    const rentalStatus = rental.rental_status || 'active';
    const isApplication = rental.is_application ?? (
        rentalStatus === 'pending' || 
        rentalStatus === 'approved' || 
        rentalStatus === 'under_review' ||
        // If rental_status is 'approved' from application_status join but no start_date,
        // it means the application is approved but lease hasn't started yet
        (rentalStatus === 'approved' && !rental.start_date && !rental.occupancy_start_date)
    );
    const isOccupied = !isApplication && (stallStatus === 'occupied' || rentalStatus === 'active');
    const stallImagePath = getStallStatusSvg(stallStatus, isOccupied);

    const monthlyRate =
        rental.monthly_rent ?? rental.stall?.rental_rate;
    const currentBalance = rental.current_balance;
    const hasBalanceRecord = currentBalance !== undefined && currentBalance !== null;
    const hasOverdueBalance = hasBalanceRecord && Number(currentBalance) > 0;

    return (
        <div className="flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs hover:shadow-xs transition-shadow overflow-hidden">
            {/* Header: Thumbnail + Title + Status */}
            <div className="p-3 bg-slate-50/70 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                    <div className="relative h-10 w-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-0.5 flex items-center justify-center shrink-0 overflow-hidden shadow-2xs">
                        <img
                            src={stallImagePath}
                            alt={`Stall ${stallNumber}`}
                            className="h-full w-full object-contain"
                            loading="lazy"
                        />
                        {isOccupied && (
                            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900" />
                        )}
                        {isApplication && (
                            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-amber-500 ring-2 ring-white dark:ring-slate-900" />
                        )}
                    </div>

                    <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                            <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                                Stall {stallNumber}
                            </h4>
                            {totalStalls > 1 && (
                                <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                                    #{index + 1}
                                </span>
                            )}
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 truncate">
                            <MapPin size={10} className="text-blue-500 shrink-0" />
                            <span className="truncate">{establishmentName}</span>
                            {sectionName && (
                                <>
                                    <span className="text-slate-300 dark:text-slate-600">•</span>
                                    <span className="truncate">{sectionName}</span>
                                </>
                            )}
                        </p>
                    </div>
                </div>

                <div className="shrink-0">
                    <StallStatusBadge status={rentalStatus} isApplication={isApplication} />
                </div>
            </div>

            {/* Application Notice Banner (if pending application) */}
            {isApplication && (
                <div className="px-3 py-1.5 bg-amber-50/70 dark:bg-amber-950/20 border-b border-amber-100 dark:border-amber-900/30 flex items-center justify-between gap-2 text-[11px] text-amber-800 dark:text-amber-300">
                    <span className="truncate">Awaiting supervisor approval in Rental Applications</span>
                    <Link
                        href="/market-supervisor/rental-applications"
                        className="font-semibold underline underline-offset-2 shrink-0 hover:text-amber-900"
                    >
                        Review
                    </Link>
                </div>
            )}

            {/* Content: Compact 2-column metrics */}
            <div className="p-3 grid grid-cols-2 gap-2 text-xs flex-1">
                {/* Monthly Rate */}
                <div className="flex flex-col gap-0.5 rounded-lg bg-slate-50/50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800/60 p-2">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1">
                        <PhilippinePeso size={10} />
                        Monthly Rent
                    </span>
                    <span className="font-semibold text-blue-600 dark:text-blue-400 text-xs truncate">
                        {monthlyRate !== undefined && monthlyRate !== null && Number(monthlyRate) > 0
                            ? `${formatCurrency(monthlyRate)}/mo`
                            : '—'}
                    </span>
                </div>

                {/* Balance Due / Billing Standing */}
                <div className="flex flex-col gap-0.5 rounded-lg bg-slate-50/50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800/60 p-2">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1">
                        <ShieldAlert size={10} />
                        {isApplication ? 'Billing Status' : 'Balance Due'}
                    </span>
                    <span
                        className={`font-semibold text-xs truncate ${
                            isApplication
                                ? 'text-slate-500 dark:text-slate-400'
                                : hasOverdueBalance
                                  ? 'text-amber-600 dark:text-amber-400'
                                  : 'text-emerald-600 dark:text-emerald-400'
                        }`}
                    >
                        {isApplication
                            ? 'No Active Billing'
                            : hasBalanceRecord
                              ? hasOverdueBalance
                                  ? formatCurrency(currentBalance)
                                  : '₱0.00 (Settled)'
                              : '—'}
                    </span>
                </div>

                {/* Lease Start or Application Date */}
                <div className="flex flex-col gap-0.5 rounded-lg bg-slate-50/50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800/60 p-2">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1">
                        <Calendar size={10} />
                        {isApplication ? 'Application Date' : 'Lease Start'}
                    </span>
                    <span className="font-medium text-slate-700 dark:text-slate-300 text-xs truncate">
                        {isApplication
                            ? formatDate(rental.application_created_at)
                            : formatDate(rental.start_date || rental.occupancy_start_date)}
                    </span>
                </div>

                {/* Lease Expiry or Agreement Stage */}
                <div className="flex flex-col gap-0.5 rounded-lg bg-slate-50/50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800/60 p-2">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1">
                        <Clock size={10} />
                        {isApplication ? 'Contract Status' : 'Lease Expiry'}
                    </span>
                    <span className="font-medium text-slate-700 dark:text-slate-300 text-xs truncate">
                        {isApplication ? 'Pending Approval' : formatDate(rental.end_date)}
                    </span>
                </div>
            </div>

            {/* Footer Action Bar */}
            <div className="px-3 py-2 bg-slate-50/50 dark:bg-slate-800/20 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    <Layers size={11} className="text-slate-400 shrink-0" />
                    <span className="truncate">{sectionName || 'General Section'}</span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                    <Link
                        href="/market-supervisor/stall-mapping"
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/60 shadow-2xs transition-colors"
                    >
                        <Map size={11} className="text-blue-500" />
                        <span>Map</span>
                    </Link>

                    {isApplication ? (
                        <Link
                            href="/market-supervisor/rental-applications"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-600 text-[11px] font-medium text-white hover:bg-amber-700 shadow-2xs transition-colors"
                        >
                            <FileCheck size={11} />
                            <span>Application</span>
                        </Link>
                    ) : (
                        <Link
                            href="/market-supervisor/contract-terminations"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 text-[11px] font-medium text-white hover:bg-blue-700 shadow-2xs transition-colors"
                        >
                            <span>Contract</span>
                            <ArrowUpRight size={11} />
                        </Link>
                    )}
                </div>
            </div>
        </div>
    );
}

interface StallTabsProps {
    vendor: vendor | null;
}

export const StallTabs = React.memo(function StallTabs({
    vendor,
}: StallTabsProps) {
    const [selectedFilter, setSelectedFilter] = useState<'all' | 'active' | 'history'>('all');

    // Parse all stall rentals for this vendor
    const allRentals = useMemo<
        (StallRentalItem & {
            is_application?: boolean;
            application_created_at?: string;
        })[]
    >(() => {
        const list = vendor?.vendor?.stallRentals ?? vendor?.stallRentals;
        if (Array.isArray(list) && list.length > 0) {
            return list.map((r) => ({
                ...r,
                // 'pending' stall rental = awaiting supervisor approval
                // 'approved' with no start_date = approved application, lease not yet activated
                is_application: r.rental_status === 'pending' ||
                    (r.rental_status === 'approved' && !r.start_date && !r.occupancy_start_date),
            }));
        }

        // Fallback to flat joined fields from rental_applications / stalls
        const fallbackStallNumber =
            vendor?.stall_number ?? vendor?.vendor?.stall_number;

        if (fallbackStallNumber) {
            const currentRentalStatus =
                vendor?.rental_status || 'approved';
            // 'approved' from rental_applications.application_status means approved
            // application but the stall_rental (active lease) hasn't been created yet
            const isAppPending =
                currentRentalStatus === 'pending' ||
                currentRentalStatus === 'approved' ||
                currentRentalStatus === 'under_review';

            return [
                {
                    rental_id: vendor?.application_id || 1,
                    rental_status: currentRentalStatus,
                    is_application: isAppPending,
                    application_created_at: vendor?.application_created_at,
                    monthly_rent: vendor?.stall_rental_rate,
                    stall: {
                        stall_number: fallbackStallNumber,
                        status: vendor?.stall_status || 'occupied',
                        rental_rate: vendor?.stall_rental_rate,
                        establishment: {
                            id: 1,
                            name: vendor?.establishment || 'Public Market',
                        },
                        section: vendor?.section_name
                            ? {
                                  section_id: 1,
                                  section_name: vendor.section_name,
                              }
                            : null,
                    },
                },
            ];
        }

        return [];
    }, [vendor]);

    // Partition into active vs terminated
    const activeRentals = useMemo(() => {
        return allRentals.filter(
            (r) =>
                r.rental_status === 'active' ||
                r.rental_status === 'occupied' ||
                r.is_application ||
                r.rental_status === 'pending',
        );
    }, [allRentals]);

    const terminatedRentals = useMemo(() => {
        return allRentals.filter((r) => r.rental_status === 'terminated');
    }, [allRentals]);

    const filteredRentals = useMemo(() => {
        if (selectedFilter === 'active') return activeRentals;
        if (selectedFilter === 'history') return terminatedRentals;
        return allRentals;
    }, [selectedFilter, allRentals, activeRentals, terminatedRentals]);

    // Aggregate Metrics
    const totalMonthlyRent = useMemo(() => {
        return activeRentals.reduce((sum, r) => {
            const val = r.monthly_rent ?? r.stall?.rental_rate;
            return sum + (Number(val) || 0);
        }, 0);
    }, [activeRentals]);

    const totalBalanceDue = useMemo(() => {
        return activeRentals.reduce((sum, r) => {
            if (r.is_application) return sum;
            return sum + (Number(r.current_balance) || 0);
        }, 0);
    }, [activeRentals]);

    // Empty state
    if (allRentals.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40 p-8 sm:p-12 text-center shadow-xs">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-950/40 text-blue-500 mb-3 ring-8 ring-blue-50/50 dark:ring-blue-950/20">
                    <Store size={24} />
                </div>
                <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    No Stalls Assigned
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xs">
                    This vendor currently does not have any active stall assignments or applications.
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                    <Link
                        href="/market-supervisor/rental-applications"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 transition-colors"
                    >
                        <span>Applications</span>
                    </Link>
                    <Link
                        href="/market-supervisor/stall-mapping"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/60 transition-colors"
                    >
                        <span>Stall Maps</span>
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-3">
            {/* ── Compact Slim Summary Bar ── */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5 sm:px-3.5 shadow-2xs">
                {/* Left: Summary Metrics */}
                <div className="flex items-center gap-4 text-xs flex-wrap">
                    <div className="flex items-center gap-1.5">
                        <Store size={13} className="text-blue-500 shrink-0" />
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {allRentals.length} Stall{allRentals.length > 1 ? 's' : ''}
                        </span>
                        <span className="text-[11px] text-slate-400">
                            ({activeRentals.length} active/pending)
                        </span>
                    </div>

                    {totalMonthlyRent > 0 && (
                        <>
                            <span className="text-slate-200 dark:text-slate-700 hidden sm:inline">|</span>
                            <div className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
                                <span>Monthly Rate:</span>
                                <span className="font-semibold text-blue-600 dark:text-blue-400">
                                    {formatCurrency(totalMonthlyRent)}/mo
                                </span>
                            </div>
                        </>
                    )}

                    <span className="text-slate-200 dark:text-slate-700 hidden sm:inline">|</span>
                    <div className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
                        <span>Balance:</span>
                        <span
                            className={`font-semibold ${
                                totalBalanceDue > 0
                                    ? 'text-amber-600 dark:text-amber-400'
                                    : 'text-emerald-600 dark:text-emerald-400'
                            }`}
                        >
                            {totalBalanceDue > 0 ? formatCurrency(totalBalanceDue) : '₱0.00'}
                        </span>
                    </div>
                </div>

                {/* Right: Inline Filter (when multiple stalls exist) */}
                {allRentals.length > 1 && (
                    <div className="flex items-center gap-1 self-start sm:self-auto bg-slate-100 dark:bg-slate-800/80 p-0.5 rounded-lg shrink-0">
                        <button
                            type="button"
                            onClick={() => setSelectedFilter('all')}
                            className={`px-2 py-0.5 rounded text-[11px] font-medium transition-all cursor-pointer ${
                                selectedFilter === 'all'
                                    ? 'bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-2xs'
                                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                            }`}
                        >
                            All ({allRentals.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setSelectedFilter('active')}
                            className={`px-2 py-0.5 rounded text-[11px] font-medium transition-all cursor-pointer ${
                                selectedFilter === 'active'
                                    ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-300 shadow-2xs'
                                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                            }`}
                        >
                            Active ({activeRentals.length})
                        </button>
                        {terminatedRentals.length > 0 && (
                            <button
                                type="button"
                                onClick={() => setSelectedFilter('history')}
                                className={`px-2 py-0.5 rounded text-[11px] font-medium transition-all cursor-pointer ${
                                    selectedFilter === 'history'
                                        ? 'bg-white dark:bg-slate-700 text-rose-600 dark:text-rose-300 shadow-2xs'
                                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                                }`}
                            >
                                History ({terminatedRentals.length})
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* ── Responsive Grid of Compact Stall Cards ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredRentals.map((rental, index) => (
                    <StallCard
                        key={rental.rental_id || index}
                        rental={rental}
                        index={index}
                        totalStalls={filteredRentals.length}
                    />
                ))}
            </div>
        </div>
    );
});

StallTabs.displayName = 'StallTabs';
