import {
    AlertTriangle,
    Building2,
    Calendar,
    CheckCircle,
    ChevronRight,
    Clock,
    MapPin,
    PhilippinePeso,
    Receipt,
    Sparkles,
    Store,
} from 'lucide-react';

import SearchBarFilter from '@/components/Filters/SearchBarFilter';
import StatusFilter, {
    type StatusOption,
} from '@/components/Filters/StatusFilter';
import { normalizePaymentStatus } from '@/consts/color';
import type { ActiveStall } from './types';
import { formatCurrency, formatFilipinoDate } from './utils';

interface VendorStallsTableProps {
    active_stalls: ActiveStall[];
    filteredStalls: ActiveStall[];
    stallSearch: string;
    setStallSearch: (value: string) => void;
    statusFilter: string;
    setStatusFilter: (value: string) => void;
    statusOptions: StatusOption[];
    onSelectStall: (stall: ActiveStall) => void;
}

function StatusPill({ stall }: { stall: ActiveStall }) {
    const isAdv =
        stall.is_advance ||
        stall.isAdvance ||
        stall.payment_status === 'advance' ||
        stall.status === 'advance';
    const normalized = isAdv
        ? 'advance'
        : normalizePaymentStatus(stall.payment_status);

    if (isAdv) {
        return (
            <div className="flex flex-col items-end gap-0.5">
                <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] sm:text-xs font-semibold bg-indigo-100 text-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300 border border-indigo-300/80 dark:border-indigo-800/60 shadow-2xs leading-tight">
                    <Sparkles className="h-3 w-3 text-indigo-600 dark:text-indigo-400 shrink-0" />
                    Paid in Advance
                </span>
                <span className="text-[10px] font-semibold text-indigo-700/80 dark:text-indigo-300/80">
                    Until{' '}
                    {stall.advance_covered_until ||
                        stall.advanceCoveredUntil ||
                        'Next Cycle'}
                </span>
            </div>
        );
    }

    if (normalized === 'completed') {
        const lastPayment =
            stall.last_payment_date || stall.payments?.[0]?.payment_date;
        return (
            <div className="flex flex-col items-end gap-0.5">
                <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] sm:text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-400 border border-emerald-300/80 dark:border-emerald-800/60 shadow-2xs leading-tight">
                    <CheckCircle className="h-3 w-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    Fully Paid
                </span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400">
                    {lastPayment
                        ? `Paid on ${formatFilipinoDate(lastPayment)}`
                        : 'Up to date'}
                </span>
            </div>
        );
    }

    if (normalized === 'partial') {
        const rem = stall.current_balance ?? stall.balance;
        return (
            <div className="flex flex-col items-end gap-0.5">
                <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] sm:text-xs font-semibold bg-orange-100 text-orange-800 dark:bg-orange-950/50 dark:text-orange-400 border border-orange-300/80 dark:border-orange-800/60 shadow-2xs leading-tight">
                    <Clock className="h-3 w-3 text-orange-600 dark:text-orange-400 shrink-0" />
                    Partial Pay
                </span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400">
                    {rem !== undefined && rem > 0
                        ? `₱${rem.toFixed(2)} left · `
                        : ''}
                    Due {formatFilipinoDate(stall.end_date)}
                </span>
            </div>
        );
    }

    if (normalized === 'overdue') {
        return (
            <div className="flex flex-col items-end gap-0.5">
                <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] sm:text-xs font-semibold bg-red-100 text-red-800 dark:bg-red-950/50 dark:text-red-400 border border-red-300/80 dark:border-red-800/60 shadow-2xs leading-tight">
                    <AlertTriangle className="h-3 w-3 text-red-600 dark:text-red-400 shrink-0" />
                    Overdue
                </span>
                <span className="text-[10px] text-red-600/80 dark:text-red-400/80 font-medium">
                    Since {formatFilipinoDate(stall.end_date)}
                </span>
            </div>
        );
    }

    return (
        <div className="flex flex-col items-end gap-0.5">
            <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] sm:text-xs font-semibold bg-yellow-100 text-yellow-800 dark:bg-yellow-950/50 dark:text-yellow-400 border border-yellow-300/80 dark:border-yellow-800/60 shadow-2xs leading-tight">
                <Clock className="h-3 w-3 text-yellow-600 dark:text-yellow-400 shrink-0" />
                Pending
            </span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400">
                Due {formatFilipinoDate(stall.end_date)}
            </span>
        </div>
    );
}

function CornerStallStatusBadge({ stall }: { stall: ActiveStall }) {
    const isAdv =
        stall.is_advance ||
        stall.isAdvance ||
        stall.payment_status === 'advance' ||
        stall.status === 'advance';
    const normalized = isAdv
        ? 'advance'
        : normalizePaymentStatus(stall.payment_status);

    if (isAdv) {
        return (
            <span className="inline-flex items-center px-3 py-1 rounded-bl-xl text-xs font-bold border-b border-l shadow-2xs bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-900/60">
                Paid in Advance
            </span>
        );
    }
    if (normalized === 'completed') {
        return (
            <span className="inline-flex items-center px-3 py-1 rounded-bl-xl text-xs font-bold border-b border-l shadow-2xs bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-900/60">
                Fully Paid
            </span>
        );
    }
    if (normalized === 'partial') {
        return (
            <span className="inline-flex items-center px-3 py-1 rounded-bl-xl text-xs font-bold border-b border-l shadow-2xs bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-900/60">
                Partial Pay
            </span>
        );
    }
    if (normalized === 'overdue') {
        return (
            <span className="inline-flex items-center px-3 py-1 rounded-bl-xl text-xs font-bold border-b border-l shadow-2xs bg-red-50 text-red-700 border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-900/60">
                Overdue
            </span>
        );
    }
    return (
        <span className="inline-flex items-center px-3 py-1 rounded-bl-xl text-xs font-bold border-b border-l shadow-2xs bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-900/60">
            Pending
        </span>
    );
}

function formatEstablishmentName(name?: string | null): string {
    if (!name) return 'Municipal Facility';
    return name
        .split('_')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join(' ');
}

function getStallCardTheme(status: string | undefined | null) {
    const normalized = normalizePaymentStatus(status);
    switch (normalized) {
        case 'advance':
            return {
                card: 'border border-indigo-200/80 dark:border-indigo-900/60 bg-gradient-to-br from-indigo-50/75 via-purple-50/30 to-white dark:from-indigo-950/40 dark:via-[#131622] dark:to-[#11141F] hover:bg-indigo-100/50',
                iconBox: 'bg-indigo-100 text-indigo-700 border-indigo-200/80 dark:bg-indigo-950/70 dark:text-indigo-300 dark:border-indigo-800/60',
                divider: 'border-indigo-200/60 dark:border-indigo-900/40',
                actionText: 'text-indigo-600 dark:text-indigo-400',
            };
        case 'completed':
            return {
                card: 'border border-emerald-200/80 dark:border-emerald-900/60 bg-gradient-to-br from-emerald-50/75 via-teal-50/30 to-white dark:from-emerald-950/40 dark:via-[#131622] dark:to-[#11141F] hover:bg-emerald-100/50',
                iconBox: 'bg-emerald-100 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800/60',
                divider: 'border-emerald-200/60 dark:border-emerald-900/40',
                actionText: 'text-emerald-600 dark:text-emerald-400',
            };
        case 'partial':
            return {
                card: 'border border-orange-200/80 dark:border-orange-900/60 bg-gradient-to-br from-orange-50/75 via-amber-50/30 to-white dark:from-orange-950/40 dark:via-[#131622] dark:to-[#11141F] hover:bg-orange-100/50',
                iconBox: 'bg-orange-100 text-orange-700 border-orange-200/80 dark:bg-orange-950/70 dark:text-orange-300 dark:border-orange-800/60',
                divider: 'border-orange-200/60 dark:border-orange-900/40',
                actionText: 'text-orange-600 dark:text-orange-400',
            };
        case 'overdue':
            return {
                card: 'border border-rose-200/80 dark:border-rose-900/60 bg-gradient-to-br from-rose-50/75 via-red-50/30 to-white dark:from-rose-950/40 dark:via-[#131622] dark:to-[#11141F] hover:bg-rose-100/50',
                iconBox: 'bg-rose-100 text-rose-700 border-rose-200/80 dark:bg-rose-950/70 dark:text-rose-300 dark:border-rose-800/60',
                divider: 'border-rose-200/60 dark:border-rose-900/40',
                actionText: 'text-rose-600 dark:text-rose-400',
            };
        case 'pending':
        default:
            return {
                card: 'border border-amber-200/80 dark:border-amber-900/60 bg-gradient-to-br from-amber-50/75 via-yellow-50/30 to-white dark:from-amber-950/40 dark:via-[#131622] dark:to-[#11141F] hover:bg-amber-100/50',
                iconBox: 'bg-amber-100 text-amber-700 border-amber-200/80 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800/60',
                divider: 'border-amber-200/60 dark:border-amber-900/40',
                actionText: 'text-amber-600 dark:text-amber-400',
            };
    }
}

export default function VendorStallsTable({
    active_stalls,
    filteredStalls,
    stallSearch,
    setStallSearch,
    statusFilter,
    setStatusFilter,
    statusOptions,
    onSelectStall,
}: VendorStallsTableProps) {
    return (
        <div className="space-y-4">
            {/* Search and Filters Header */}
            <div className="space-y-2">
                <div className="flex items-center gap-2 sm:gap-3 justify-between">
                    <div className="flex-1 min-w-0">
                        <SearchBarFilter
                            value={stallSearch}
                            onChange={setStallSearch}
                            placeholder="Search stall, facility..."
                            className="w-full"
                        />
                    </div>

                    <div className="shrink-0">
                        <StatusFilter
                            value={statusFilter}
                            onChange={setStatusFilter}
                            options={statusOptions}
                            emptyLabel="Status"
                            className="cursor-pointer shrink-0 text-xs font-semibold px-2 sm:px-3 h-9"
                        />
                    </div>
                </div>

                {/* Active Stalls Count Badge below Search */}
                <div className="flex items-center gap-2 pt-0.5">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border border-blue-600/30 bg-blue-600/15 text-blue-800 dark:border-blue-400/40 dark:bg-blue-400/20 dark:text-blue-300 shadow-2xs">
                        <Store className="w-3.5 h-3.5" />
                        {active_stalls.length} Active Stall{active_stalls.length === 1 ? '' : 's'}
                    </span>
                    {stallSearch && (
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                            • Showing {filteredStalls.length} matching
                        </span>
                    )}
                </div>
            </div>

            {/* List of Active Rentals / Cards */}
            {active_stalls.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 p-12 text-center">
                    <Store className="mx-auto mb-3 h-10 w-10 text-slate-400 dark:text-slate-600" />
                    <h3 className="text-base font-semibold text-slate-800 dark:text-slate-200">
                        No Active Rentals Found
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                        This vendor currently does not have any active stall or
                        space rentals with recorded payment history.
                    </p>
                </div>
            ) : filteredStalls.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 p-12 text-center">
                    <Store className="mx-auto mb-3 h-10 w-10 text-slate-400 dark:text-slate-600" />
                    <h3 className="text-base font-semibold text-slate-800 dark:text-slate-200">
                        No Matching Rentals
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        Try adjusting your search query or status filter.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                    {filteredStalls.map((stall) => {
                        const establishmentFormatted = formatEstablishmentName(
                            stall.stall.establishment?.name,
                        );
                        const paymentCount = stall.payments?.length || 0;
                        const isAdv =
                            stall.is_advance ||
                            stall.isAdvance ||
                            stall.payment_status === 'advance' ||
                            stall.status === 'advance';
                        const effectiveStatus = isAdv
                            ? 'advance'
                            : stall.payment_status;
                        const theme = getStallCardTheme(effectiveStatus);

                        return (
                            <div
                                key={stall.rental_id}
                                onClick={() => onSelectStall(stall)}
                                className={`group relative rounded-xl border p-4 sm:p-5 shadow-xs hover:shadow-md transition-all duration-200 cursor-pointer flex flex-col justify-between overflow-hidden ${theme.card}`}
                            >
                                {/* Corner Status Badge sticking directly to Top-Right Corner */}
                                <div className="absolute top-0 right-0 z-10">
                                    <CornerStallStatusBadge stall={stall} />
                                </div>

                                <div>
                                    {/* Top Row: Unit Badge & Info */}
                                    <div className={`flex items-start justify-between gap-2 pb-3 border-b pr-24 ${theme.divider}`}>
                                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                            <div className={`h-10 w-10 rounded-xl border flex items-center justify-center group-hover:scale-105 transition-transform shrink-0 shadow-2xs ${theme.iconBox}`}>
                                                <Store className="w-5 h-5" />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5 truncate">
                                                    {stall.stall.stall_number}
                                                </h3>
                                                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5 truncate">
                                                    <Building2 className="w-3 h-3 text-slate-400 shrink-0" />
                                                    {stall.stall.section
                                                        ?.section_name
                                                        ? `${establishmentFormatted} – ${stall.stall.section.section_name}`
                                                        : establishmentFormatted}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Middle Details Grid */}
                                    <div className="grid grid-cols-2 gap-2.5 py-3.5 text-xs">
                                        {stall.stall.section?.section_name && (
                                            <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                                                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                                <span className="truncate">
                                                    Section:{' '}
                                                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                                                        {
                                                            stall.stall.section
                                                                .section_name
                                                        }
                                                    </span>
                                                </span>
                                            </div>
                                        )}

                                        <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                                            <PhilippinePeso className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                                            <span>
                                                Rent:{' '}
                                                <span className="font-semibold text-slate-800 dark:text-slate-200">
                                                    {formatCurrency(
                                                        stall.monthly_rent,
                                                        'PHP',
                                                    )}
                                                </span>
                                                /mo
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 col-span-2">
                                            <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                            <span>
                                                Contract:{' '}
                                                <span className="font-medium text-slate-700 dark:text-slate-300">
                                                    {formatFilipinoDate(
                                                        stall.start_date,
                                                    )}{' '}
                                                    –{' '}
                                                    {formatFilipinoDate(
                                                        stall.end_date,
                                                    )}
                                                </span>
                                            </span>
                                        </div>

                                        {isAdv && (
                                            <div className="col-span-2 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-800/60 text-indigo-900 dark:text-indigo-200">
                                                <Sparkles className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                                                <span className="text-[11px] font-medium">
                                                    Advance payment active until{' '}
                                                    <span className="font-bold text-indigo-700 dark:text-indigo-300">
                                                        {stall.advance_covered_until ||
                                                            stall.advanceCoveredUntil ||
                                                            'Next Cycle'}
                                                    </span>
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Bottom Action Footer */}
                                <div className={`pt-3 border-t flex items-center justify-between text-xs ${theme.divider}`}>
                                    <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-medium">
                                        <Receipt className="w-3.5 h-3.5 text-blue-500" />
                                        {paymentCount} payment record
                                        {paymentCount === 1 ? '' : 's'}
                                    </span>

                                    <div className={`inline-flex items-center gap-1 text-xs font-semibold group-hover:translate-x-0.5 transition-transform ${theme.actionText}`}>
                                        <span>View Payment Ledger</span>
                                        <ChevronRight className="w-4 h-4" />
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
