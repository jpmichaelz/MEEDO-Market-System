import { Button } from '@/components/ui/button';
import { Link } from '@inertiajs/react';
import {
    AlertCircle,
    AlertTriangle,
    ArrowRight,
    Building2,
    Calendar,
    CheckCircle2,
    Clock,
    FileWarning,
    MapPin,
    PhilippinePeso,
    QrCode,
    ShieldAlert,
    Wrench,
} from 'lucide-react';
import React from 'react';
import {
    formatRentalRate,
    getStatusClassName,
    getStatusText,
} from '../handlers/MyStallHandlers';
import type { StallDetails } from '../handlers/type';

interface ActiveStallCardProps {
    stall: StallDetails;
    hasQrCode: boolean;
    onOpenQrModal: (stall: StallDetails) => void;
    onOpenTerminationDialog: (
        rentalId: number,
        stallNumber: string | null,
    ) => void;
    onViewWarningNotice: (stall: StallDetails) => void;
}

export const ActiveStallCard: React.FC<ActiveStallCardProps> = ({
    stall,
    hasQrCode,
    onOpenQrModal,
    onOpenTerminationDialog,
    onViewWarningNotice,
}) => {
    const overdueCount = stall.overdue_bills_count ?? 0;
    const stage =
        stall.overdue_stage ||
        (overdueCount >= 3
            ? 'kick'
            : overdueCount === 2
              ? 'violation'
              : overdueCount === 1
                ? 'warning'
                : 'current');
    const isKickStall = stage === 'kick';
    const isViolationStall = stage === 'violation';
    const isWarningStall = stage === 'warning';
    const isDelinquentStall = overdueCount > 0;

    return (
        <div
            className={`relative rounded-xl sm:rounded-2xl p-3.5 sm:p-5 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.10)] hover:shadow-lg transition-all duration-200 overflow-hidden flex flex-col justify-between space-y-3.5 sm:space-y-4 ${
                isKickStall
                    ? 'border border-rose-400 dark:border-rose-800/80 bg-rose-50/40 dark:bg-rose-950/20 ring-1 ring-rose-500/20'
                    : isViolationStall
                      ? 'border border-orange-300 dark:border-orange-800/70 bg-orange-50/40 dark:bg-orange-950/20'
                      : isWarningStall
                        ? 'border border-amber-300 dark:border-amber-800/60 bg-amber-50/35 dark:bg-amber-950/20'
                        : 'border border-emerald-200/80 dark:border-emerald-900/50 bg-emerald-50/35 dark:bg-emerald-950/20'
            }`}
        >

            {/* Status Badge sticking to Top-Right Corner */}
            <div className="absolute top-0 right-0 z-10">
                <span
                    className={`inline-flex items-center px-3 py-1 rounded-bl-xl text-xs font-bold border-b border-l shadow-2xs ${getStatusClassName(
                        stall.rental_status || stall.status || '',
                        Boolean(stall.is_active),
                        stall.overdue_stage,
                    )}`}
                >
                    {getStatusText(
                        stall.rental_status || stall.status || '',
                        Boolean(stall.is_active),
                        stall.overdue_stage,
                    )}
                </span>
            </div>

            <div className="space-y-3 sm:space-y-3.5">
                {/* Header Row */}
                <div className="flex items-start justify-between gap-2 pt-0.5">
                    <div className="min-w-0 pr-24 sm:pr-28 space-y-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                            <h3 className="font-black text-slate-900 dark:text-white text-base sm:text-lg tracking-tight">
                                Stall #{stall.stall_number || stall.stall_id}
                            </h3>
                            <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-white/80 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 border border-slate-200/90 dark:border-zinc-700 shadow-2xs">
                                ID: {stall.stall_id}
                            </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-zinc-400 flex items-center gap-1.5 flex-wrap">
                            <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span className="truncate max-w-[140px] sm:max-w-none">
                                {stall.establishment || 'Public Market'}
                            </span>
                            {stall.location && (
                                <>
                                    <span>•</span>
                                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                    <span className="truncate max-w-[140px] sm:max-w-none">
                                        {stall.location}
                                    </span>
                                </>
                            )}
                        </p>
                    </div>
                </div>

                {/* Primary Financial Strip (Rent & Balance) */}
                <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-white/85 dark:bg-zinc-900/60 border border-slate-200/80 dark:border-zinc-800/70 shadow-2xs">
                    {/* Monthly Rent */}
                    <div className="flex flex-col justify-between">
                        <div className="flex items-center gap-1 text-slate-500 dark:text-zinc-400 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider mb-1 truncate">
                            <PhilippinePeso
                                size={12}
                                className="text-emerald-600 dark:text-emerald-400 shrink-0"
                            />
                            <span>Monthly Rent</span>
                        </div>
                        <div className="font-black text-slate-900 dark:text-white font-mono text-base sm:text-lg leading-tight truncate">
                            {formatRentalRate(stall.rental_rate)}
                        </div>
                        <span className="text-[10px] text-slate-500 dark:text-zinc-400 font-medium truncate mt-0.5">
                            per month
                        </span>
                    </div>

                    {/* Account Balance */}
                    <div className="flex flex-col justify-between border-l border-slate-200/70 dark:border-zinc-700/60 pl-3">
                        <div className="flex items-center gap-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider mb-1 truncate">
                            <PhilippinePeso
                                size={12}
                                className={
                                    isKickStall
                                        ? 'text-rose-600 dark:text-rose-400 shrink-0'
                                        : (stall.outstanding_balance ?? 0) > 0
                                          ? 'text-amber-600 dark:text-amber-400 shrink-0'
                                          : 'text-emerald-600 dark:text-emerald-400 shrink-0'
                                }
                            />
                            <span className="text-slate-500 dark:text-zinc-400">
                                Current Balance
                            </span>
                        </div>
                        <div className="font-black font-mono text-base sm:text-lg leading-tight truncate">
                            {(stall.outstanding_balance ?? 0) > 0 ? (
                                <span
                                    className={
                                        isKickStall
                                            ? 'text-rose-700 dark:text-rose-300'
                                            : 'text-amber-700 dark:text-amber-300'
                                    }
                                >
                                    ₱
                                    {(
                                        stall.outstanding_balance ?? 0
                                    ).toLocaleString(undefined, {
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2,
                                    })}
                                </span>
                            ) : (
                                <span className="text-emerald-700 dark:text-emerald-300 flex items-center gap-1 text-sm sm:text-base font-bold">
                                    <CheckCircle2
                                        size={15}
                                        className="text-emerald-600 dark:text-emerald-400 shrink-0"
                                    />
                                    Settled
                                </span>
                            )}
                        </div>
                        <span
                            className={`text-[10px] font-medium truncate mt-0.5 ${
                                isKickStall
                                    ? 'text-rose-700 dark:text-rose-400 font-bold'
                                    : isViolationStall
                                      ? 'text-orange-700 dark:text-orange-400 font-semibold'
                                      : (stall.outstanding_balance ?? 0) > 0
                                        ? 'text-amber-700 dark:text-amber-400'
                                        : 'text-emerald-700 dark:text-emerald-400'
                            }`}
                        >
                            {isKickStall
                                ? '3 Mos Overdue'
                                : isViolationStall
                                  ? '2 Mos Overdue'
                                  : isWarningStall
                                    ? '1 Mo Overdue'
                                    : (stall.outstanding_balance ?? 0) > 0
                                      ? 'Unpaid balance'
                                      : 'All bills clear'}
                        </span>
                    </div>
                </div>

                {/* Contract Validity Strip */}
                <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-white/70 dark:bg-zinc-900/50 border border-slate-200/70 dark:border-zinc-800/60 text-xs">
                    <div className="flex items-center gap-1.5 text-slate-500 dark:text-zinc-400">
                        <Calendar size={13} className="text-blue-600 dark:text-blue-400 shrink-0" />
                        <span className="text-[11px] font-medium">Contract Period:</span>
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-slate-800 dark:text-zinc-200 truncate">
                        {stall.start_date || 'N/A'} – {stall.end_date || 'N/A'}
                    </span>
                </div>

                {/* Delinquency / Kick Policy Warning Banner */}
                {isDelinquentStall && (
                    <div
                        className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs shadow-2xs ${
                            isKickStall
                                ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 text-rose-950 dark:text-rose-100'
                                : isViolationStall
                                  ? 'bg-orange-50 dark:bg-orange-950/40 border-orange-300 dark:border-orange-800 text-orange-950 dark:text-orange-100'
                                  : 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-950 dark:text-amber-100'
                        }`}
                    >
                        <div className="flex items-start gap-2 min-w-0">
                            {isKickStall ? (
                                <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                            ) : isViolationStall ? (
                                <FileWarning className="w-4 h-4 text-orange-600 dark:text-orange-400 shrink-0 mt-0.5" />
                            ) : (
                                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                            )}
                            <div className="space-y-0.5 min-w-0">
                                <span className="font-bold text-xs block">
                                    {isKickStall
                                        ? '3 Months Unpaid Notice (Final)'
                                        : isViolationStall
                                          ? '2 Months Unpaid Notice'
                                          : '1 Month Unpaid (Reminder)'}
                                </span>
                                <p className="text-[11px] leading-snug opacity-90">
                                    Total due: ₱
                                    {(
                                        stall.overdue_balance ??
                                        stall.outstanding_balance ??
                                        0
                                    ).toLocaleString(undefined, {
                                        minimumFractionDigits: 2,
                                    })}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                            <button
                                type="button"
                                onClick={() => onViewWarningNotice(stall)}
                                className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                                    isKickStall
                                        ? 'bg-rose-600 hover:bg-rose-700 text-white border-rose-600'
                                        : isViolationStall
                                          ? 'bg-orange-600 hover:bg-orange-700 text-white border-orange-600'
                                          : 'bg-amber-600 hover:bg-amber-700 text-white border-amber-600'
                                }`}
                            >
                                Details
                            </button>
                            <Link
                                href="/vendor/billing"
                                className="text-[11px] font-semibold px-2.5 py-1 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-800 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-700 transition-colors inline-flex items-center gap-1"
                            >
                                <span>Bills</span>
                                <ArrowRight className="w-3 h-3" />
                            </Link>
                        </div>
                    </div>
                )}

                {/* Rejection Notice Banner */}
                {stall.termination_request_status === 'rejected' &&
                    stall.termination_request_rejection_reason && (
                        <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 flex items-start gap-2 text-xs text-rose-900 dark:text-rose-200 shadow-2xs">
                            <AlertCircle className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                            <div className="space-y-0.5">
                                <p className="font-bold text-rose-950 dark:text-rose-100 text-[11px]">
                                    End Lease Request Rejected
                                </p>
                                <p className="text-rose-800 dark:text-rose-300 text-[11px] leading-snug">
                                    {stall.termination_request_rejection_reason}
                                </p>
                            </div>
                        </div>
                    )}
            </div>

            {/* Action Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-3 border-t border-slate-200/70 dark:border-zinc-800/80 mt-1">
                {/* Operational Actions */}
                <div className="flex items-center gap-2 order-1 sm:order-2">
                    {stall.stall_id && (
                        <Link
                            href={`/vendor/maintenance-tickets?action=report&stall_id=${stall.stall_id}`}
                            className="flex-1 sm:flex-none block"
                        >
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="w-full sm:w-auto h-9 px-3 text-xs font-semibold rounded-xl border-slate-300 dark:border-zinc-700 bg-white/80 dark:bg-zinc-800 text-slate-700 dark:text-zinc-200 hover:bg-amber-50 hover:text-amber-700 hover:border-amber-300 dark:hover:bg-amber-950/40 dark:hover:text-amber-300 dark:hover:border-amber-800 gap-1.5 shadow-2xs cursor-pointer active:scale-95 transition-all justify-center"
                            >
                                <Wrench
                                    size={13}
                                    className="text-amber-600 dark:text-amber-400"
                                />
                                <span>Report</span>
                            </Button>
                        </Link>
                    )}

                    {hasQrCode && stall.stall_id && (
                        <Button
                            type="button"
                            size="sm"
                            className="flex-1 sm:flex-none h-9 px-3.5 text-xs font-bold rounded-xl bg-blue-600 hover:bg-blue-700 text-white gap-1.5 shadow-xs hover:shadow-md active:scale-95 transition-all cursor-pointer justify-center"
                            onClick={() => onOpenQrModal(stall)}
                        >
                            <QrCode size={14} />
                            <span>QR Pass</span>
                        </Button>
                    )}
                </div>

                {/* Termination option */}
                <div className="text-center sm:text-left order-2 sm:order-1">
                    {stall.termination_request_status === 'pending' ? (
                        <span className="inline-flex items-center justify-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-900/50">
                            <Clock className="w-3 h-3" />
                            End Lease Pending
                        </span>
                    ) : (
                        stall.rental_id && (
                            <button
                                type="button"
                                onClick={() =>
                                    onOpenTerminationDialog(
                                        stall.rental_id!,
                                        stall.stall_number || null,
                                    )
                                }
                                className="text-[11px] font-medium text-slate-400 hover:text-red-600 dark:text-zinc-500 dark:hover:text-red-400 transition-colors py-1 px-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer inline-flex items-center gap-1"
                            >
                                End Stall Lease
                            </button>
                        )
                    )}
                </div>
            </div>
        </div>
    );
};
