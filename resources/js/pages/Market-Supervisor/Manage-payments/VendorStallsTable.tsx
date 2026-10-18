import {
    Building2,
    ChevronRight,
    MapPin,
    PhilippinePeso,
    Receipt,
    Store,
} from 'lucide-react';

import SearchBarFilter from '@/components/Filters/SearchBarFilter';
import StatusFilter from '@/components/Filters/StatusFilter';
import { getPaymentStatusColor, normalizePaymentStatus } from '@/consts/color';
import type { ActiveStall } from './payment_types';
import { formatCurrency } from './utils';

interface StatusOption {
    value: string;
    label: string;
    icon: React.ReactNode;
    color: 'green' | 'yellow' | 'red';
}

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

function StatusPill({ status }: { status?: string }) {
    const normalized = normalizePaymentStatus(status);
    const color = getPaymentStatusColor(status);

    const labelMap: Record<string, string> = {
        completed: 'Fully Paid',
        partial: 'Partial Pay',
        overdue: 'Overdue',
        pending: 'Pending',
    };
    const label = labelMap[normalized] || 'Pending';

    return (
        <span
            className={`inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-[10px] font-semibold ${color.bg} ${color.text} ${color.border} shadow-2xs leading-tight`}
        >
            <span
                className="h-1.5 w-1.5 rounded-full shrink-0"
                style={{ backgroundColor: color.hex }}
            />
            {label}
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
        <div className="space-y-3">
            {/* Search and Filters */}
            <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center justify-between">
                <div className="w-full sm:w-64">
                    <SearchBarFilter
                        value={stallSearch}
                        onChange={setStallSearch}
                        placeholder="Search by stall no., facility..."
                        inputClassName="shadow-xs border-slate-300 dark:border-slate-700 text-xs h-8"
                    />
                </div>
                <div className="flex items-center gap-2">
                    <StatusFilter
                        value={statusFilter}
                        onChange={setStatusFilter}
                        options={statusOptions}
                        emptyLabel="All Statuses"
                        className="shadow-xs border-slate-300 dark:border-slate-700 text-xs h-8"
                    />
                </div>
            </div>

            {/* List of Active Rentals */}
            {active_stalls.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/60 p-10 text-center">
                    <Store className="mx-auto mb-2 h-8 w-8 text-slate-400 dark:text-slate-600" />
                    <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                        No Active Rentals Found
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 max-w-sm mx-auto">
                        This vendor currently does not have any active stall rentals.
                    </p>
                </div>
            ) : filteredStalls.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/60 p-10 text-center">
                    <Store className="mx-auto mb-2 h-8 w-8 text-slate-400 dark:text-slate-600" />
                    <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                        No Matching Rentals
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Try adjusting your search or status filter.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {filteredStalls.map((stall) => {
                        const isMarket = (stall.stall.establishment?.name || '')
                            .toLowerCase()
                            .includes('market');
                        const unitLabel = isMarket ? 'Stall' : 'Unit';
                        const establishmentFormatted = formatEstablishmentName(
                            stall.stall.establishment?.name,
                        );
                        const paymentCount = stall.payments?.length || 0;

                        return (
                            <div
                                key={stall.rental_id}
                                onClick={() => onSelectStall(stall)}
                                className="group relative rounded-xl border border-slate-200 dark:border-slate-700/80 border-l-4 border-l-blue-500 dark:border-l-blue-400 bg-white dark:bg-slate-900/80 shadow-sm hover:shadow-md hover:-translate-y-0.5 hover:border-blue-400 dark:hover:border-blue-500 transition-all duration-150 cursor-pointer overflow-hidden"
                            >
                                {/* Subtle top tint */}
                                <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-blue-400/60 to-indigo-400/40 opacity-0 group-hover:opacity-100 transition-opacity" />

                                <div className="p-3">
                                    {/* Header row */}
                                    <div className="flex items-center justify-between gap-2 mb-2">
                                        <div className="flex items-center gap-2 min-w-0">
                                            <div className="h-7 w-7 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/60 flex items-center justify-center text-blue-600 dark:text-blue-300 shrink-0">
                                                <Store className="w-3.5 h-3.5" />
                                            </div>
                                            <div className="min-w-0">
                                                <h3 className="text-xs font-bold text-slate-900 dark:text-white truncate leading-tight">
                                                    {unitLabel} {stall.stall.stall_number}
                                                </h3>
                                                <p className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-0.5 truncate">
                                                    <Building2 className="w-2.5 h-2.5 shrink-0" />
                                                    <span className="truncate">
                                                        {stall.stall.section?.section_name
                                                            ? `${establishmentFormatted} · ${stall.stall.section.section_name}`
                                                            : establishmentFormatted}
                                                    </span>
                                                </p>
                                            </div>
                                        </div>
                                        <StatusPill status={stall.payment_status} />
                                    </div>

                                    {/* Metrics row */}
                                    <div className="flex items-center justify-between gap-2 py-2 border-y border-slate-100 dark:border-slate-800/60 text-[11px]">
                                        <span className="flex items-center gap-1 text-slate-600 dark:text-slate-300">
                                            <PhilippinePeso className="w-3 h-3 text-emerald-500 shrink-0" />
                                            <span className="font-semibold text-slate-800 dark:text-white">
                                                {formatCurrency(stall.monthly_rent, 'PHP')}
                                            </span>
                                            <span className="text-slate-400">/mo</span>
                                        </span>
                                        {stall.stall.section?.section_name && (
                                            <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                                                <MapPin className="w-2.5 h-2.5 shrink-0 text-slate-400" />
                                                <span className="truncate max-w-[80px]">
                                                    {stall.stall.section.section_name}
                                                </span>
                                            </span>
                                        )}
                                    </div>

                                    {/* Footer */}
                                    <div className="flex items-center justify-between pt-2 text-[10px]">
                                        <span className="flex items-center gap-1 text-slate-400 dark:text-slate-500">
                                            <Receipt className="w-3 h-3 text-blue-400 shrink-0" />
                                            {paymentCount} {paymentCount === 1 ? 'record' : 'records'}
                                        </span>
                                        <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-blue-600 dark:text-blue-400 group-hover:translate-x-0.5 transition-transform">
                                            View History
                                            <ChevronRight className="w-3 h-3 shrink-0" />
                                        </span>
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
