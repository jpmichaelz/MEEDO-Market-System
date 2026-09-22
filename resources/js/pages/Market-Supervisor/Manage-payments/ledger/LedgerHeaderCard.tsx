import { Building2, Calendar, Clock, MapPin, User } from 'lucide-react';

import {
    getPaymentStatusColor,
    normalizePaymentStatus,
    type PaymentStatusBannerTheme,
} from '@/consts/color';
import type { RentalLedgerData } from '../payment_types';
import { formatCurrency, formatFilipinoDate } from '../utils';

export function StatusBadge({
    status,
    daysUntilDue,
}: {
    status?: string;
    daysUntilDue?: number | null;
}) {
    const normalized = normalizePaymentStatus(status);
    const color = getPaymentStatusColor(status);

    const labelMap: Record<string, string> = {
        advance: 'Paid in Advance',
        completed: 'Fully Paid',
        partial: 'Partial Pay',
        overdue: 'Overdue',
        unpaid: 'Unpaid',
        pending: 'Pending',
        due_soon: 'Due Soon',
        upcoming: 'Upcoming',
    };

    const displayLabel = labelMap[normalized] || status || 'Unknown';

    return (
        <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${color.bg} ${color.text} ${color.border} border shadow-2xs`}
        >
            <span
                className={`w-1.5 h-1.5 rounded-full ${color.text.replace('text-', 'bg-')}`}
            />
            {displayLabel}
            {normalized === 'due_soon' &&
                daysUntilDue !== undefined &&
                daysUntilDue !== null && (
                    <span className="text-[10px] font-semibold lowercase opacity-80">
                        ({daysUntilDue}d left)
                    </span>
                )}
        </span>
    );
}

interface LedgerHeaderCardProps {
    rental: RentalLedgerData;
    unitLabel: string;
    establishmentName: string;
    vendorDisplayName: string;
    isFullyPaid: boolean;
    headerBannerTheme: PaymentStatusBannerTheme;
    totalPaidCalculated: number;
    lastCollector: string;
}

export default function LedgerHeaderCard({
    rental,
    unitLabel,
    establishmentName,
    vendorDisplayName,
    isFullyPaid,
    headerBannerTheme,
    totalPaidCalculated,
    lastCollector,
}: LedgerHeaderCardProps) {
    const agreedRate = rental.monthly_rent || rental.stall?.rental_rate || 0;
    const dueDate = rental.next_due_date || rental.end_date;

    return (
        <div className="rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161B26] p-5 sm:p-7 shadow-md transition-all">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                {/* Stall & Vendor Basic Info */}
                <div className="flex items-start gap-4 sm:gap-5 min-w-0">
                    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 dark:from-blue-600 dark:to-indigo-800 flex items-center justify-center text-white shrink-0 shadow-md shadow-blue-500/20 ring-4 ring-blue-50 dark:ring-blue-950/40">
                        <Building2 className="w-7 h-7 sm:w-8 sm:h-8" />
                    </div>
                    <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
                            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight truncate">
                                {unitLabel} #
                                {rental.stall?.stall_number || 'N/A'}
                            </h2>
                            <StatusBadge
                                status={rental.payment_status}
                                daysUntilDue={rental.days_until_due}
                            />
                        </div>
                        <div className="flex flex-wrap items-center gap-y-1.5 gap-x-4 text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-medium">
                            <div className="flex items-center gap-1.5">
                                <MapPin className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />
                                <span className="truncate">
                                    {establishmentName}
                                    {rental.stall?.section?.section_name
                                        ? ` • ${rental.stall.section.section_name}`
                                        : ''}
                                </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <User className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />
                                <span className="font-semibold text-slate-900 dark:text-slate-200 truncate">
                                    {vendorDisplayName}
                                </span>
                            </div>
                            {rental.vendor?.contact_number && (
                                <span className="text-slate-400 dark:text-slate-500 hidden sm:inline">
                                    • {rental.vendor.contact_number}
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Stall Rate Badge / Details */}
                <div className="flex flex-wrap items-center lg:items-end flex-row lg:flex-col gap-3 justify-between sm:justify-start pt-4 lg:pt-0 border-t lg:border-t-0 border-slate-100 dark:border-slate-800">
                    <div className="text-left lg:text-right">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 block mb-0.5">
                            Monthly Rental Rate
                        </span>
                        <div className="flex items-baseline lg:justify-end gap-1 text-slate-900 dark:text-white">
                            <span className="text-2xl sm:text-3xl font-black tracking-tight">
                                {formatCurrency(agreedRate, 'PHP')}
                            </span>
                            <span className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase">
                                /month
                            </span>
                        </div>
                    </div>
                    {rental.start_date && (
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            <span>
                                Active since{' '}
                                {formatFilipinoDate(rental.start_date)}
                            </span>
                        </div>
                    )}
                </div>
            </div>

            {/* Quick Metrics Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mt-6 pt-6 border-t-2 border-slate-100 dark:border-slate-800/80">
                <div className="p-3.5 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800">
                    <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider block mb-1">
                        Total Amount Paid
                    </span>
                    <p className="text-lg sm:text-xl font-black text-emerald-600 dark:text-emerald-400 truncate">
                        {formatCurrency(totalPaidCalculated, 'PHP')}
                    </p>
                </div>
                <div className="p-3.5 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800">
                    <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider block mb-1">
                        Advance Status
                    </span>
                    <p className="text-lg sm:text-xl font-black text-blue-600 dark:text-blue-400 truncate">
                        {rental.is_advance || rental.isAdvance
                            ? `${rental.advance_months_count || 1} mo advance`
                            : 'Standard'}
                    </p>
                </div>
                <div className="p-3.5 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800">
                    <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider block mb-1">
                        Outstanding Due
                    </span>
                    <p
                        className={`text-lg sm:text-xl font-black truncate ${
                            rental.current_balance > 0
                                ? 'text-rose-600 dark:text-rose-400'
                                : 'text-slate-700 dark:text-slate-300'
                        }`}
                    >
                        {formatCurrency(rental.current_balance || 0, 'PHP')}
                    </p>
                </div>
                <div className="p-3.5 sm:p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800">
                    <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider block mb-1">
                        Next Due Date
                    </span>
                    <p className="text-sm sm:text-base font-bold text-slate-800 dark:text-slate-200 truncate flex items-center gap-1.5 mt-0.5">
                        <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                        <span>
                            {dueDate
                                ? formatFilipinoDate(dueDate)
                                : 'No active due'}
                        </span>
                    </p>
                </div>
            </div>
        </div>
    );
}
