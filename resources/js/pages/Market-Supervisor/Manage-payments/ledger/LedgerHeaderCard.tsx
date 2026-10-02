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
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${color.bg} ${color.text} ${color.border} border shadow-2xs`}
        >
            <span
                className={`w-1.5 h-1.5 rounded-full ${color.text.replace('text-', 'bg-')}`}
            />
            {displayLabel}
            {normalized === 'due_soon' &&
                daysUntilDue !== undefined &&
                daysUntilDue !== null && (
                    <span className="text-[9px] font-semibold lowercase opacity-80">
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
        <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-md dark:shadow-[0_4px_20px_rgba(0,0,0,0.4)]">
            {/* Solid header band */}
            <div className="bg-slate-800 dark:bg-slate-900 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                    <div className="h-9 w-9 rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white shrink-0 shadow-sm">
                        <Building2 className="w-4.5 h-4.5" />
                    </div>
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-0.5">
                            <h2 className="text-sm font-bold text-white tracking-tight truncate">
                                {unitLabel} #{rental.stall?.stall_number || 'N/A'}
                            </h2>
                            <StatusBadge
                                status={rental.payment_status}
                                daysUntilDue={rental.days_until_due}
                            />
                        </div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-blue-100">
                            <span className="flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-blue-200 shrink-0" />
                                {establishmentName}
                                {rental.stall?.section?.section_name
                                    ? ` · ${rental.stall.section.section_name}`
                                    : ''}
                            </span>
                            <span className="flex items-center gap-1">
                                <User className="w-3 h-3 text-blue-200 shrink-0" />
                                <span className="font-semibold text-white truncate">{vendorDisplayName}</span>
                            </span>
                        </div>
                    </div>
                </div>

                {/* Rate badge */}
                <div className="shrink-0 flex flex-col items-start sm:items-end gap-0.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
                        Monthly Rate
                    </span>
                    <div className="flex items-baseline gap-1 text-white">
                        <span className="text-xl font-black tracking-tight">
                            {formatCurrency(agreedRate, 'PHP')}
                        </span>
                        <span className="text-[10px] font-bold text-blue-200 uppercase">/mo</span>
                    </div>
                    {rental.start_date && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/10 border border-white/15 text-[10px] font-medium text-blue-100">
                            <Calendar className="w-2.5 h-2.5" />
                            Since {formatFilipinoDate(rental.start_date)}
                        </span>
                    )}
                </div>
            </div>

            {/* Quick Metrics Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 divide-slate-100 dark:divide-slate-800 bg-white dark:bg-[#161B26]">
                {/* Total Paid */}
                <div className="p-3 flex flex-col gap-0.5">
                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1">
                        Total Paid
                    </span>
                    <p className="text-base font-black text-emerald-600 dark:text-emerald-400 truncate">
                        {formatCurrency(totalPaidCalculated, 'PHP')}
                    </p>
                </div>

                {/* Advance Status */}
                <div className="p-3 flex flex-col gap-0.5">
                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        Advance Status
                    </span>
                    <p className="text-base font-black text-blue-600 dark:text-blue-400 truncate">
                        {rental.is_advance || rental.isAdvance
                            ? `${rental.advance_months_count || 1} mo advance`
                            : 'Standard'}
                    </p>
                </div>

                {/* Outstanding */}
                <div className="p-3 flex flex-col gap-0.5">
                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        Outstanding
                    </span>
                    <p
                        className={`text-base font-black truncate ${
                            rental.current_balance > 0
                                ? 'text-rose-600 dark:text-rose-400'
                                : 'text-slate-600 dark:text-slate-300'
                        }`}
                    >
                        {formatCurrency(rental.current_balance || 0, 'PHP')}
                    </p>
                </div>

                {/* Next Due */}
                <div className="p-3 flex flex-col gap-0.5">
                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        Next Due Date
                    </span>
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1 mt-0.5">
                        <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                        {dueDate ? formatFilipinoDate(dueDate) : 'No active due'}
                    </p>
                </div>
            </div>
        </div>
    );
}
