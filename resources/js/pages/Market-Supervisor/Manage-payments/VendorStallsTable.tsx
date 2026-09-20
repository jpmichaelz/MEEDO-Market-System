import {
    Building2,
    Calendar,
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
import { formatCurrency, formatFilipinoDate } from './utils';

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
            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] sm:text-xs font-semibold ${color.bg} ${color.text} ${color.border} shadow-2xs leading-tight`}
        >
            <span
                className="h-1.5 w-1.5 rounded-full animate-pulse shrink-0"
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
        <div className="space-y-4">
            {/* Search and Filters Header */}
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
                <div className="w-full sm:w-72">
                    <SearchBarFilter
                        value={stallSearch}
                        onChange={setStallSearch}
                        placeholder="Search by stall no., facility..."
                    />
                </div>

                <div className="flex items-center gap-2">
                    <StatusFilter
                        value={statusFilter}
                        onChange={setStatusFilter}
                        options={statusOptions}
                        emptyLabel="All Payment Statuses"
                    />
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
                        const isMarket = (stall.stall.establishment?.name || '')
                            .toLowerCase()
                            .includes('market');
                        const unitLabel = isMarket ? 'Stall' : 'Unit / Space';
                        const establishmentFormatted = formatEstablishmentName(
                            stall.stall.establishment?.name,
                        );
                        const paymentCount = stall.payments?.length || 0;

                        return (
                            <div
                                key={stall.rental_id}
                                onClick={() => onSelectStall(stall)}
                                className="group relative rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#161B26] p-4 sm:p-5 shadow-xs hover:shadow-md hover:border-blue-400 dark:hover:border-blue-600/70 transition-all duration-200 cursor-pointer flex flex-col justify-between"
                            >
                                <div>
                                    {/* Top Row: Unit Badge & Payment Status */}
                                    <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800/80">
                                        <div className="flex items-center gap-2.5">
                                            <div className="h-10 w-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200/80 dark:border-blue-800/60 flex items-center justify-center text-blue-600 dark:text-blue-400 group-hover:scale-105 transition-transform shrink-0 shadow-2xs">
                                                <Store className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                                                    {unitLabel}{' '}
                                                    {stall.stall.stall_number}
                                                </h3>
                                                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                                                    <Building2 className="w-3 h-3 text-slate-400" />
                                                    {stall.stall.section
                                                        ?.section_name
                                                        ? `${establishmentFormatted} – ${stall.stall.section.section_name}`
                                                        : establishmentFormatted}
                                                </p>
                                            </div>
                                        </div>

                                        <StatusPill
                                            status={stall.payment_status}
                                        />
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
                                    </div>
                                </div>

                                {/* Bottom Action Footer */}
                                <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs">
                                    <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-medium">
                                        <Receipt className="w-3.5 h-3.5 text-blue-500" />
                                        {paymentCount} payment record
                                        {paymentCount === 1 ? '' : 's'}
                                    </span>

                                    <div className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 group-hover:translate-x-0.5 transition-transform">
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
