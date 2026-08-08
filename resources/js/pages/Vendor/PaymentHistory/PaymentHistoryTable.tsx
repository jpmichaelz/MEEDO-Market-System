import { Store } from 'lucide-react';

import { normalizePaymentStatus } from '@/consts/color';
import type { ActiveStall } from './types';

import SearchBarFilter from '@/components/Filters/SearchBarFilter';
import StatusFilter from '@/components/Filters/StatusFilter';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip';

interface StatusOption {
    value: string;
    label: string;
    icon: React.ReactNode;
    color: 'green' | 'yellow' | 'red';
}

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

function StatusPill({ status }: { status?: string }) {
    const normalized = normalizePaymentStatus(status);
    const configs = {
        completed: {
            dot: 'bg-emerald-400',
            text: 'text-emerald-800',
            bg: 'bg-emerald-100 border-emerald-300',
            label: 'Full Paid',
        },
        partial: {
            dot: 'bg-amber-400',
            text: 'text-amber-800',
            bg: 'bg-amber-100 border-amber-300',
            label: 'Partial Pay',
        },
        overdue: {
            dot: 'bg-red-400',
            text: 'text-red-800',
            bg: 'bg-red-100 border-red-300',
            label: 'Overdue',
        },
        pending: {
            dot: 'bg-amber-400',
            text: 'text-amber-800',
            bg: 'bg-amber-100 border-amber-300',
            label: 'Pending',
        },
    } as const;
    const cfg = configs[normalized as keyof typeof configs] ?? configs.pending;

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${cfg.bg} ${cfg.text}`}
        >
            <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
            {cfg.label}
        </span>
    );
}

function getStatusStyles(status?: string) {
    const normalized = normalizePaymentStatus(status);
    const configs = {
        completed: {
            bg: 'bg-emerald-50 dark:bg-emerald-950/30',
            border: 'border-emerald-200 dark:border-emerald-800',
            hover: 'hover:bg-emerald-100 dark:hover:bg-emerald-900/40',
            indicator: 'bg-emerald-500',
        },
        partial: {
            bg: 'bg-amber-50 dark:bg-amber-950/30',
            border: 'border-amber-200 dark:border-amber-800',
            hover: 'hover:bg-amber-100 dark:hover:bg-amber-900/40',
            indicator: 'bg-amber-500',
        },
        overdue: {
            bg: 'bg-red-50 dark:bg-red-950/30',
            border: 'border-red-200 dark:border-red-800',
            hover: 'hover:bg-red-100 dark:hover:bg-red-900/40',
            indicator: 'bg-red-500',
        },
        pending: {
            bg: 'bg-amber-50 dark:bg-amber-950/30',
            border: 'border-amber-200 dark:border-amber-800',
            hover: 'hover:bg-amber-100 dark:hover:bg-amber-900/40',
            indicator: 'bg-amber-500',
        },
    } as const;
    return configs[normalized as keyof typeof configs] ?? configs.pending;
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
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 dark:bg-blue-950/30 border-b border-blue-100 dark:border-blue-900/40">
                <Store size={13} className="text-blue-500" />
                <span className="text-[11px] font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400">
                    Active Stalls
                </span>
                <span className="text-[11px] text-blue-500 dark:text-blue-400 ml-auto">
                    {filteredStalls.length} stall
                    {filteredStalls.length === 1 ? '' : 's'}
                </span>
            </div>

            <div className="px-3 py-2 sm:py-2.5 border-b border-blue-100 dark:border-blue-900/40 bg-white/50 dark:bg-slate-900/30">
                <div className="flex flex-col sm:flex-row gap-2 sm:gap-2.5">
                    <SearchBarFilter
                        value={stallSearch}
                        onChange={setStallSearch}
                        placeholder="Search stall number, establishment, or section..."
                        className="flex-1"
                    />
                    <StatusFilter
                        value={statusFilter}
                        onChange={setStatusFilter}
                        options={statusOptions}
                        emptyLabel="All Status"
                    />
                </div>
            </div>

            <div className="p-2.5 sm:p-3">
                {active_stalls.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-gray-200 bg-gray-50 dark:bg-slate-800/40 dark:border-slate-700 py-6 text-center">
                        <Store className="mx-auto mb-1.5 h-6 w-6 text-gray-400" />
                        <p className="text-xs text-gray-500 dark:text-slate-400">
                            No active stalls
                        </p>
                    </div>
                ) : filteredStalls.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-gray-200 bg-gray-50 dark:bg-slate-800/40 dark:border-slate-700 py-6 text-center">
                        <Store className="mx-auto mb-1.5 h-6 w-6 text-gray-400" />
                        <p className="text-xs text-gray-500 dark:text-slate-400">
                            No stalls match your filters
                        </p>
                    </div>
                ) : (
                    <TooltipProvider>
                        <div className="space-y-1.5 sm:space-y-2">
                            {filteredStalls.map((stall) => {
                                const styles = getStatusStyles(
                                    stall.payment_status,
                                );
                                return (
                                    <Tooltip key={stall.rental_id}>
                                        <TooltipTrigger asChild>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    onSelectStall(stall)
                                                }
                                                className={`w-full flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 sm:p-3 rounded-lg border ${styles.bg} ${styles.border} ${styles.hover} transition-all duration-200 text-left shadow-2xs hover:shadow-xs`}
                                            >
                                                <div className="flex items-center gap-2.5 min-w-0">
                                                    <div
                                                        className={`w-2.5 h-2.5 rounded-full ${styles.indicator} shrink-0`}
                                                    />
                                                    <div className="min-w-0 flex-1">
                                                        <p className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-slate-100 truncate">
                                                            Stall{' '}
                                                            {
                                                                stall.stall
                                                                    .stall_number
                                                            }
                                                        </p>
                                                        <p className="text-[11px] text-gray-600 dark:text-slate-400 truncate mt-0.5">
                                                            {
                                                                stall.stall
                                                                    .establishment
                                                                    ?.name
                                                            }{' '}
                                                            ·{' '}
                                                            {
                                                                stall.stall
                                                                    .section
                                                                    ?.section_name
                                                            }
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
                                                    <StatusPill
                                                        status={
                                                            stall.payment_status
                                                        }
                                                    />
                                                </div>
                                            </button>
                                        </TooltipTrigger>
                                        <TooltipContent side="top">
                                            Click to view payment history for
                                            Stall {stall.stall.stall_number}
                                        </TooltipContent>
                                    </Tooltip>
                                );
                            })}
                        </div>
                    </TooltipProvider>
                )}
            </div>
        </div>
    );
}
