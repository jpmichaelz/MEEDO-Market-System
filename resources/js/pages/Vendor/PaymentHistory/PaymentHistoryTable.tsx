import {
    AlertCircle,
    Building2,
    Calendar,
    CheckCircle,
    ChevronRight,
    Clock,
    Eye,
    MapPin,
    PhilippinePeso,
    Receipt,
    Sparkles,
    Store,
    XCircle,
} from 'lucide-react';

import SearchBarFilter from '@/components/Filters/SearchBarFilter';
import StatusFilter, {
    type StatusOption,
} from '@/components/Filters/StatusFilter';
import { Button } from '@/components/ui/button';
import {
    getPaymentStatusRowClasses,
    normalizePaymentStatus,
} from '@/consts/color';
import type { ActiveStall } from './types';
import { formatCurrency, formatFilipinoDate } from './utils';

interface PaymentHistoryTableProps {
    active_stalls: ActiveStall[];
    filteredStalls: ActiveStall[];
    stallSearch: string;
    setStallSearch: (value: string) => void;
    statusFilter: string;
    setStatusFilter: (value: string) => void;
    statusOptions: StatusOption[];
    onSelectStall: (stall: ActiveStall) => void;
}

function getStatusBadgeDetails(stall: ActiveStall) {
    const isAdv =
        stall.is_advance ||
        stall.isAdvance ||
        stall.payment_status === 'advance' ||
        stall.status === 'advance';
    const normalized = isAdv
        ? 'advance'
        : normalizePaymentStatus(stall.payment_status);

    switch (normalized) {
        case 'advance':
            return {
                label: 'Paid in Advance',
                classes:
                    'bg-indigo-50 text-indigo-700 border-indigo-200/90 dark:bg-indigo-950/70 dark:text-indigo-300 dark:border-indigo-800',
                icon: (
                    <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                ),
            };
        case 'completed':
            return {
                label: 'Fully Paid',
                classes:
                    'bg-emerald-50 text-emerald-700 border-emerald-200/90 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800',
                icon: (
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                ),
            };
        case 'partial':
            return {
                label: 'Partial Pay',
                classes:
                    'bg-orange-50 text-orange-700 border-orange-200/90 dark:bg-orange-950/70 dark:text-orange-300 dark:border-orange-800',
                icon: (
                    <Clock className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400 shrink-0" />
                ),
            };
        case 'overdue':
            return {
                label: 'Overdue',
                classes:
                    'bg-rose-50 text-rose-700 border-rose-200/90 dark:bg-rose-950/70 dark:text-rose-300 dark:border-rose-800',
                icon: (
                    <XCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />
                ),
            };
        case 'due_soon':
            return {
                label: 'Due Soon',
                classes:
                    'bg-amber-50 text-amber-700 border-amber-200/90 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800',
                icon: (
                    <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                ),
            };
        case 'upcoming':
            return {
                label: 'Upcoming Cycle',
                classes:
                    'bg-sky-50 text-sky-700 border-sky-200/90 dark:bg-sky-950/70 dark:text-sky-300 dark:border-sky-800',
                icon: (
                    <Sparkles className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                ),
            };
        case 'pending':
        default:
            return {
                label: 'Pending',
                classes:
                    'bg-amber-50 text-amber-700 border-amber-200/90 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800',
                icon: (
                    <AlertCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                ),
            };
    }
}

function getCornerPaymentBadge(stall: ActiveStall) {
    const isAdv =
        stall.is_advance ||
        stall.isAdvance ||
        stall.payment_status === 'advance' ||
        stall.status === 'advance';
    const normalized = isAdv
        ? 'advance'
        : normalizePaymentStatus(stall.payment_status);

    switch (normalized) {
        case 'advance':
            return {
                label: 'Paid in Advance',
                classes:
                    'bg-indigo-100 text-indigo-950 border-indigo-300 dark:bg-indigo-950/90 dark:text-indigo-200 dark:border-indigo-800',
            };
        case 'completed':
            return {
                label: 'Fully Paid',
                classes:
                    'bg-emerald-100 text-emerald-950 border-emerald-300 dark:bg-emerald-950/90 dark:text-emerald-200 dark:border-emerald-800',
            };
        case 'partial':
            return {
                label: 'Partial Pay',
                classes:
                    'bg-orange-100 text-orange-950 border-orange-300 dark:bg-orange-950/90 dark:text-orange-200 dark:border-orange-800',
            };
        case 'overdue':
            return {
                label: 'Overdue',
                classes:
                    'bg-rose-100 text-rose-950 border-rose-300 dark:bg-rose-950/90 dark:text-rose-200 dark:border-rose-800',
            };
        case 'due_soon':
            return {
                label: 'Due Soon',
                classes:
                    'bg-amber-100 text-amber-950 border-amber-300 dark:bg-amber-950/90 dark:text-amber-200 dark:border-amber-800',
            };
        case 'upcoming':
            return {
                label: 'Upcoming',
                classes:
                    'bg-sky-100 text-sky-950 border-sky-300 dark:bg-sky-950/90 dark:text-sky-200 dark:border-sky-800',
            };
        case 'pending':
        default:
            return {
                label: 'Pending',
                classes:
                    'bg-amber-100 text-amber-950 border-amber-300 dark:bg-amber-950/90 dark:text-amber-200 dark:border-amber-800',
            };
    }
}

function formatEstablishmentName(name?: string | null): string {
    if (!name) return 'Municipal Facility';
    return name
        .split('_')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join(' ');
}

export default function PaymentHistoryTable({
    active_stalls,
    filteredStalls,
    stallSearch,
    setStallSearch,
    statusFilter,
    setStatusFilter,
    statusOptions,
    onSelectStall,
}: PaymentHistoryTableProps) {
    return (
        <div className="space-y-4">
            {/* Container 1: Header & Filter Controls Container */}
            <div className="rounded-xl sm:rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm sm:shadow-[0_4px_16px_rgba(0,0,0,0.06)] p-3.5 sm:p-5 transition-colors duration-300">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div>
                        <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                            Active Rental Units
                        </h2>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                        <div className="w-full sm:w-60">
                            <SearchBarFilter
                                value={stallSearch}
                                onChange={setStallSearch}
                                placeholder="Search stall, facility..."
                            />
                        </div>
                        <StatusFilter
                            value={statusFilter}
                            onChange={setStatusFilter}
                            options={statusOptions}
                            emptyLabel="All Payment Statuses"
                        />
                    </div>
                </div>
            </div>

            {/* Container 2: Active Rentals List */}
            {active_stalls.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 p-12 text-center shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.06)]">
                    <Store className="mx-auto mb-3 h-10 w-10 text-slate-400 dark:text-slate-600" />
                    <h3 className="text-base font-semibold text-slate-800 dark:text-slate-200">
                        No Active Rentals Found
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                        You currently do not have any active stall or space
                        rentals with recorded payment history.
                    </p>
                </div>
            ) : filteredStalls.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 p-12 text-center shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.06)]">
                    <Store className="mx-auto mb-3 h-10 w-10 text-slate-400 dark:text-slate-600" />
                    <h3 className="text-base font-semibold text-slate-800 dark:text-slate-200">
                        No Matching Rentals
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        Try adjusting your search query or status filter.
                    </p>
                </div>
            ) : (
                <>
                    {/* Desktop Table View (>= md screens) */}
                    <div className="hidden md:block rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden shadow-sm sm:shadow-[0_4px_20px_rgba(0,0,0,0.06)] transition-all">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs sm:text-sm min-w-[900px] border-collapse">
                                <thead>
                                    <tr className="bg-slate-50/90 dark:bg-zinc-800/70 border-b border-slate-200/90 dark:border-zinc-800 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                                        <th
                                            scope="col"
                                            className="py-3.5 px-5 w-[28%]"
                                        >
                                            Stall & Establishment
                                        </th>
                                        <th
                                            scope="col"
                                            className="py-3.5 px-4 w-[22%]"
                                        >
                                            Contract Period
                                        </th>
                                        <th
                                            scope="col"
                                            className="py-3.5 px-4 w-[14%] text-right"
                                        >
                                            Monthly Rent
                                        </th>
                                        <th
                                            scope="col"
                                            className="py-3.5 px-4 w-[22%] text-center whitespace-nowrap"
                                        >
                                            Payment Status
                                        </th>
                                        <th
                                            scope="col"
                                            className="py-3.5 px-5 w-[14%] text-right whitespace-nowrap"
                                        >
                                            Action
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/80">
                                    {filteredStalls.map((stall) => {
                                        const isMarket = (
                                            stall.stall.establishment?.name ||
                                            ''
                                        )
                                            .toLowerCase()
                                            .includes('market');
                                        const unitLabel = isMarket
                                            ? 'Stall'
                                            : 'Unit / Space';
                                        const establishmentFormatted =
                                            formatEstablishmentName(
                                                stall.stall.establishment?.name,
                                            );
                                        const paymentCount =
                                            stall.payments?.length || 0;
                                        const badge =
                                            getStatusBadgeDetails(stall);
                                        const lastPayment =
                                            stall.last_payment_date ||
                                            stall.payments?.[0]?.payment_date;

                                        return (
                                            <tr
                                                key={stall.rental_id}
                                                onClick={() =>
                                                    onSelectStall(stall)
                                                }
                                                className="group hover:bg-blue-50/40 dark:hover:bg-blue-950/20 transition-colors duration-150 cursor-pointer"
                                            >
                                                {/* Column 1: Merged Stall (Up) & Establishment (Below) */}
                                                <td className="py-4 px-5 align-middle">
                                                    <div className="space-y-1">
                                                        {/* Stall on top */}
                                                        <div className="flex items-center gap-2 whitespace-nowrap">
                                                            <span className="font-extrabold text-slate-900 dark:text-white text-sm sm:text-base tracking-tight">
                                                                {
                                                                    stall.stall
                                                                        .stall_number
                                                                }
                                                            </span>
                                                        </div>

                                                        {/* Establishment below */}
                                                        <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-zinc-300 font-medium">
                                                            <Building2 className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400 shrink-0" />
                                                            <span className="font-semibold text-slate-800 dark:text-zinc-200">
                                                                {
                                                                    establishmentFormatted
                                                                }
                                                            </span>
                                                            {stall.stall.section
                                                                ?.section_name && (
                                                                <>
                                                                    <span className="text-slate-300 dark:text-zinc-600">
                                                                        •
                                                                    </span>
                                                                    <span className="text-slate-500 dark:text-zinc-400 text-[11px]">
                                                                        Section:{' '}
                                                                        {
                                                                            stall
                                                                                .stall
                                                                                .section
                                                                                .section_name
                                                                        }
                                                                    </span>
                                                                </>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* Column 2: Contract Period */}
                                                <td className="py-4 px-4 align-middle">
                                                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                                                        <Calendar className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                                                        <span>
                                                            {formatFilipinoDate(
                                                                stall.start_date,
                                                            )}{' '}
                                                            –{' '}
                                                            {formatFilipinoDate(
                                                                stall.end_date,
                                                            )}
                                                        </span>
                                                    </div>
                                                </td>

                                                {/* Column 3: Monthly Rent */}
                                                <td className="py-4 px-4 align-middle text-right">
                                                    <div className="font-extrabold font-mono text-slate-900 dark:text-white text-sm sm:text-base tracking-tight tabular-nums">
                                                        {formatCurrency(
                                                            stall.monthly_rent,
                                                            'PHP',
                                                        )}
                                                    </div>
                                                </td>

                                                {/* Column 4: Payment Status */}
                                                <td className="py-4 px-4 align-middle text-center">
                                                    <div className="inline-flex flex-col items-center gap-1">
                                                        <span
                                                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border shadow-2xs whitespace-nowrap ${badge.classes}`}
                                                        >
                                                            {badge.icon}
                                                            <span className="whitespace-nowrap">
                                                                {badge.label}
                                                            </span>
                                                        </span>
                                                        {lastPayment && (
                                                            <span className="text-[11px] font-medium text-slate-500 dark:text-zinc-400 whitespace-nowrap">
                                                                Paid{' '}
                                                                {formatFilipinoDate(
                                                                    lastPayment,
                                                                )}
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>

                                                {/* Column 5: Action Button (RCC Style) */}
                                                <td className="py-4 px-5 align-middle text-right">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="h-7 px-2.5 text-xs font-medium gap-1.5 whitespace-nowrap text-blue-700 bg-blue-50/70 hover:bg-blue-100 hover:text-blue-800 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-900/60 dark:hover:bg-blue-900/40 cursor-pointer shadow-2xs"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            onSelectStall(
                                                                stall,
                                                            );
                                                        }}
                                                        aria-label={`View history for ${stall.stall.stall_number}`}
                                                    >
                                                        <Eye className="h-3.5 w-3.5 shrink-0" />
                                                        <span className="whitespace-nowrap">
                                                            View History
                                                        </span>
                                                    </Button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Mobile Cards View (< md screens) */}
                    <div className="md:hidden space-y-3">
                        {filteredStalls.map((stall) => {
                            const isMarket = (
                                stall.stall.establishment?.name || ''
                            )
                                .toLowerCase()
                                .includes('market');
                            const unitLabel = isMarket
                                ? 'Stall'
                                : 'Unit / Space';
                            const establishmentFormatted =
                                formatEstablishmentName(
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
                            const normalizedStatus = isAdv
                                ? 'advance'
                                : normalizePaymentStatus(stall.payment_status);
                            const badge = getCornerPaymentBadge(stall);
                            const lastPayment =
                                stall.last_payment_date ||
                                stall.payments?.[0]?.payment_date;

                            return (
                                <div
                                    key={stall.rental_id}
                                    onClick={() => onSelectStall(stall)}
                                    className={`group relative rounded-xl border p-3.5 sm:p-5 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)] hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 cursor-pointer flex flex-col justify-between overflow-hidden space-y-3 sm:space-y-3.5 ${getPaymentStatusRowClasses(
                                        effectiveStatus,
                                    )}`}
                                >
                                    {/* Status Badge sticking to Top-Right Corner */}
                                    <div className="absolute top-0 right-0 z-10">
                                        <span
                                            className={`inline-flex items-center px-3 py-1 rounded-bl-xl text-xs font-bold border-b border-l shadow-2xs ${badge.classes}`}
                                        >
                                            {badge.label}
                                        </span>
                                    </div>

                                    <div className="space-y-3 sm:space-y-3.5">
                                        {/* Header Row */}
                                        <div className="flex items-start justify-between gap-2 pt-0.5">
                                            <div className="min-w-0 pr-32 sm:pr-36 space-y-1">
                                                <div className="flex items-center gap-1.5 flex-wrap">
                                                    <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight truncate">
                                                        {unitLabel}{' '}
                                                        {
                                                            stall.stall
                                                                .stall_number
                                                        }
                                                    </h3>
                                                    <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-white/80 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 border border-slate-200/90 dark:border-zinc-700 shadow-2xs">
                                                        ID: {stall.stall.id}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-1.5 flex-wrap text-xs text-slate-600 dark:text-zinc-400 font-medium">
                                                    <div className="flex items-center gap-1.5">
                                                        <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                                        <span className="truncate max-w-[130px] sm:max-w-none">
                                                            {
                                                                establishmentFormatted
                                                            }
                                                        </span>
                                                    </div>
                                                    {stall.stall.section
                                                        ?.section_name && (
                                                        <div className="flex items-center gap-1.5">
                                                            <span>•</span>
                                                            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                                            <span className="truncate max-w-[130px] sm:max-w-none">
                                                                {
                                                                    stall.stall
                                                                        .section
                                                                        .section_name
                                                                }
                                                            </span>
                                                        </div>
                                                    )}
                                                    {/* Inline Contract on Desktop */}
                                                    <div className="hidden sm:flex items-center gap-1.5 text-slate-600 dark:text-zinc-300 font-medium">
                                                        <span>•</span>
                                                        <Calendar className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                                                        <span className="font-mono text-[11px] font-semibold text-slate-800 dark:text-zinc-200">
                                                            {formatFilipinoDate(
                                                                stall.start_date,
                                                            )}{' '}
                                                            –{' '}
                                                            {formatFilipinoDate(
                                                                stall.end_date,
                                                            )}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Mobile-only Contract Strip (Hidden on Desktop) */}
                                        <div className="sm:hidden flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-white/80 dark:bg-zinc-900/60 border border-slate-200/80 dark:border-zinc-800/70 text-xs">
                                            <Calendar
                                                size={13}
                                                className="text-blue-600 dark:text-blue-400 shrink-0"
                                            />
                                            <span className="text-[11px] text-slate-500 dark:text-zinc-400 font-medium shrink-0">
                                                Contract:
                                            </span>
                                            <span className="font-mono text-[11px] font-semibold text-slate-800 dark:text-zinc-200">
                                                {formatFilipinoDate(
                                                    stall.start_date,
                                                )}{' '}
                                                –{' '}
                                                {formatFilipinoDate(
                                                    stall.end_date,
                                                )}
                                            </span>
                                        </div>

                                        {/* Primary Financial Strip (2 cols mobile, 3 cols desktop) */}
                                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3 p-3 rounded-xl bg-white/85 dark:bg-zinc-900/60 border border-slate-200/80 dark:border-zinc-800/70 shadow-2xs">
                                            {/* Col 1: Monthly Rent */}
                                            <div className="flex flex-col justify-between">
                                                <div className="flex items-center gap-1 text-slate-500 dark:text-zinc-400 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider mb-1 truncate">
                                                    <PhilippinePeso
                                                        size={12}
                                                        className="text-emerald-600 dark:text-emerald-400 shrink-0"
                                                    />
                                                    <span>Monthly Rent</span>
                                                </div>
                                                <div className="font-black text-slate-900 dark:text-white font-mono text-base sm:text-lg leading-tight truncate">
                                                    {formatCurrency(
                                                        stall.monthly_rent,
                                                        'PHP',
                                                    )}
                                                </div>
                                                <span className="text-[10px] text-slate-500 dark:text-zinc-400 font-medium truncate mt-0.5">
                                                    per month
                                                </span>
                                            </div>

                                            {/* Col 2: Ledger Activity (Desktop only) */}
                                            <div className="hidden sm:flex flex-col justify-between border-l border-slate-200/70 dark:border-zinc-700/60 pl-3">
                                                <div className="flex items-center gap-1 text-slate-500 dark:text-zinc-400 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider mb-1 truncate">
                                                    <Receipt
                                                        size={12}
                                                        className="text-blue-600 dark:text-blue-400 shrink-0"
                                                    />
                                                    <span>Payments</span>
                                                </div>
                                                <div className="font-black text-slate-900 dark:text-white font-mono text-base sm:text-lg leading-tight truncate">
                                                    {paymentCount}{' '}
                                                    <span className="text-xs font-semibold text-slate-500 dark:text-zinc-400 font-sans">
                                                        {paymentCount === 1
                                                            ? 'record'
                                                            : 'records'}
                                                    </span>
                                                </div>
                                                <span className="text-[10px] text-slate-500 dark:text-zinc-400 font-medium truncate mt-0.5">
                                                    {lastPayment
                                                        ? `Last paid ${formatFilipinoDate(lastPayment)}`
                                                        : 'No payments yet'}
                                                </span>
                                            </div>

                                            {/* Col 3: Account Balance / Payment Status */}
                                            <div className="flex flex-col justify-between border-l border-slate-200/70 dark:border-zinc-700/60 pl-3">
                                                <div className="flex items-center gap-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider mb-1 truncate">
                                                    {normalizedStatus ===
                                                    'completed' ? (
                                                        <CheckCircle
                                                            size={12}
                                                            className="text-emerald-600 dark:text-emerald-400 shrink-0"
                                                        />
                                                    ) : normalizedStatus ===
                                                      'advance' ? (
                                                        <Sparkles
                                                            size={12}
                                                            className="text-indigo-600 dark:text-indigo-400 shrink-0"
                                                        />
                                                    ) : (
                                                        <PhilippinePeso
                                                            size={12}
                                                            className={
                                                                normalizedStatus ===
                                                                'overdue'
                                                                    ? 'text-rose-600 dark:text-rose-400 shrink-0'
                                                                    : normalizedStatus ===
                                                                        'partial'
                                                                      ? 'text-orange-600 dark:text-orange-400 shrink-0'
                                                                      : 'text-amber-600 dark:text-amber-400 shrink-0'
                                                            }
                                                        />
                                                    )}
                                                    <span className="text-slate-500 dark:text-zinc-400">
                                                        {normalizedStatus ===
                                                        'completed'
                                                            ? 'Status'
                                                            : normalizedStatus ===
                                                                'advance'
                                                              ? 'Advance Cycle'
                                                              : 'Balance Due'}
                                                    </span>
                                                </div>
                                                <div className="font-black font-mono text-base sm:text-lg leading-tight truncate">
                                                    {normalizedStatus ===
                                                    'completed' ? (
                                                        <span className="text-emerald-700 dark:text-emerald-300 flex items-center gap-1 text-sm sm:text-base font-bold">
                                                            <CheckCircle
                                                                size={15}
                                                                className="text-emerald-600 dark:text-emerald-400 shrink-0"
                                                            />
                                                            Settled
                                                        </span>
                                                    ) : normalizedStatus ===
                                                      'advance' ? (
                                                        <span className="text-indigo-700 dark:text-indigo-300 text-sm sm:text-base font-bold">
                                                            Covered
                                                        </span>
                                                    ) : (
                                                        <span
                                                            className={
                                                                normalizedStatus ===
                                                                'overdue'
                                                                    ? 'text-rose-700 dark:text-rose-300'
                                                                    : normalizedStatus ===
                                                                        'partial'
                                                                      ? 'text-orange-700 dark:text-orange-300'
                                                                      : 'text-amber-700 dark:text-amber-300'
                                                            }
                                                        >
                                                            ₱
                                                            {(
                                                                stall.current_balance ??
                                                                stall.balance ??
                                                                stall.monthly_rent ??
                                                                0
                                                            ).toLocaleString(
                                                                undefined,
                                                                {
                                                                    minimumFractionDigits: 2,
                                                                    maximumFractionDigits: 2,
                                                                },
                                                            )}
                                                        </span>
                                                    )}
                                                </div>
                                                <span
                                                    className={`text-[10px] font-medium truncate mt-0.5 ${
                                                        normalizedStatus ===
                                                        'completed'
                                                            ? 'text-emerald-700 dark:text-emerald-400'
                                                            : normalizedStatus ===
                                                                'advance'
                                                              ? 'text-indigo-700 dark:text-indigo-400 font-semibold'
                                                              : normalizedStatus ===
                                                                  'overdue'
                                                                ? 'text-rose-700 dark:text-rose-400 font-bold'
                                                                : 'text-slate-500 dark:text-zinc-400'
                                                    }`}
                                                >
                                                    {normalizedStatus ===
                                                    'completed'
                                                        ? lastPayment
                                                            ? `Paid ${formatFilipinoDate(lastPayment)}`
                                                            : 'Up to date'
                                                        : normalizedStatus ===
                                                            'advance'
                                                          ? `Until ${stall.advance_covered_until || stall.advanceCoveredUntil || 'Next Cycle'}`
                                                          : normalizedStatus ===
                                                              'overdue'
                                                            ? `Overdue since ${formatFilipinoDate(stall.end_date)}`
                                                            : `Due ${formatFilipinoDate(stall.end_date)}`}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Bottom Action Footer */}
                                    <div className="pt-2.5 border-t border-slate-200/70 dark:border-slate-800/80 flex items-center justify-between text-xs mt-1">
                                        <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-medium">
                                            <Receipt className="w-3.5 h-3.5 text-blue-500 shrink-0 sm:hidden" />
                                            <span className="sm:hidden">
                                                {paymentCount} payment record
                                                {paymentCount === 1 ? '' : 's'}
                                            </span>
                                            <span className="hidden sm:inline-flex items-center gap-1.5 text-slate-600 dark:text-zinc-400 font-semibold">
                                                <span>
                                                    Agreement #{stall.rental_id}
                                                </span>
                                                <span>•</span>
                                                <span className="font-normal text-slate-500">
                                                    Active Rental
                                                </span>
                                            </span>
                                        </span>

                                        <div className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 group-hover:translate-x-0.5 transition-transform">
                                            <span>View History</span>
                                            <ChevronRight className="w-4 h-4" />
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </>
            )}
        </div>
    );
}
