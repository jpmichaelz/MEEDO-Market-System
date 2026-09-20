import { Link } from '@inertiajs/react';
import {
    AlertTriangle,
    Calendar,
    Clock,
    QrCode,
    ShieldAlert,
    SquareArrowOutUpRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import LiveDepositCountdown from './LiveDepositCountdown';

interface SecurityDepositCountdownCardProps {
    statusDetails: any;
    isDepositOverdue: boolean;
    hasQrCode?: boolean;
    onOpenQrModal: () => void;
    formatDate: (dateStr?: string) => string;
}

export default function SecurityDepositCountdownCard({
    statusDetails,
    isDepositOverdue,
    hasQrCode,
    onOpenQrModal,
    formatDate,
}: SecurityDepositCountdownCardProps) {
    if (!statusDetails) return null;

    const progressPercentage = Math.max(
        0,
        Math.min(100, ((statusDetails.hours_remaining ?? 0) / 120) * 100),
    );

    return (
        <div
            className={`relative bg-slate-50 dark:bg-zinc-900 rounded-2xl border ${
                isDepositOverdue
                    ? 'border-red-300 dark:border-red-900/60 shadow-red-500/5'
                    : 'border-amber-200 dark:border-amber-900/50 shadow-amber-500/5'
            } shadow-lg overflow-hidden transition-all duration-300`}
        >
            {/* Top Accent Gradient Line */}
            <div
                className={`h-1.5 w-full ${
                    isDepositOverdue
                        ? 'bg-gradient-to-r from-red-500 via-rose-500 to-red-600'
                        : 'bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600'
                }`}
            />

            <div className="p-4 sm:p-6 space-y-5">
                {/* Header Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-zinc-800">
                    <div className="flex items-center gap-3">
                        <div
                            className={`p-2.5 rounded-xl ${
                                isDepositOverdue
                                    ? 'bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800'
                                    : 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800'
                            } shrink-0`}
                        >
                            {isDepositOverdue ? (
                                <ShieldAlert className="w-5 h-5 animate-pulse" />
                            ) : (
                                <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                            )}
                        </div>
                        <div>
                            <h2
                                className={`text-base sm:text-lg font-black tracking-tight ${
                                    isDepositOverdue
                                        ? 'text-red-700 dark:text-red-400'
                                        : 'text-slate-900 dark:text-white'
                                }`}
                            >
                                {isDepositOverdue
                                    ? 'Stall Reserved — Deposit Overdue'
                                    : 'Stall Reserved — Action Required'}
                            </h2>
                            <p className="text-xs text-slate-500 dark:text-zinc-400 font-medium mt-0.5">
                                Reserved Stall:{' '}
                                <strong className="text-slate-800 dark:text-slate-200 font-bold">
                                    #{statusDetails.stall_number}
                                </strong>{' '}
                                • {statusDetails.establishment_name}
                            </p>
                        </div>
                    </div>

                    <span
                        className={`w-fit px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase ${
                            isDepositOverdue
                                ? 'bg-red-100 border border-red-300 text-red-700 dark:bg-red-950/80 dark:border-red-800 dark:text-red-300 animate-pulse'
                                : 'bg-amber-100/80 border border-amber-300/80 text-amber-900 dark:bg-amber-950/60 dark:border-amber-800/80 dark:text-amber-300'
                        }`}
                    >
                        {isDepositOverdue
                            ? '⚠️ OVERDUE — Reservation at Risk'
                            : '⚡ 5-Day Deadline Active'}
                    </span>
                </div>

                {/* Overdue Warning Alert Box */}
                {isDepositOverdue && (
                    <div className="rounded-xl border border-red-300/90 dark:border-red-800/80 bg-gradient-to-r from-red-50/90 via-rose-50/70 to-red-50/90 dark:from-red-950/50 dark:to-rose-950/40 p-4 text-xs text-red-900 dark:text-red-200 shadow-2xs space-y-1.5">
                        <div className="flex items-center gap-2 font-bold text-red-800 dark:text-red-100 text-sm">
                            <AlertTriangle className="w-4.5 h-4.5 text-red-600 dark:text-red-400 shrink-0" />
                            <span>
                                Urgent: Your 5-day security deposit deadline has
                                passed!
                            </span>
                        </div>
                        <p className="text-xs font-normal leading-relaxed text-red-800/90 dark:text-red-300">
                            Please visit the Market Revenue Collector office to
                            settle your security deposit immediately. Unsettled
                            stall reservations are subject to automatic
                            revocation and re-allocation to other applicants.
                        </p>
                    </div>
                )}

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                    {/* Left Column: Info & Amount Box (7 cols) */}
                    <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
                        <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-zinc-300 font-medium">
                            Your application was approved and{' '}
                            <strong className="text-slate-900 dark:text-white font-bold">
                                Stall #{statusDetails.stall_number}
                            </strong>{' '}
                            is currently reserved. Pay the initial security
                            deposit to activate your official lease.
                        </p>

                        {/* Deposit Amount Highlight Box */}
                        <div className="bg-gradient-to-br from-amber-50/80 via-amber-50/40 to-orange-50/60 dark:from-amber-950/30 dark:via-amber-950/15 dark:to-orange-950/20 border border-amber-200/90 dark:border-amber-900/40 rounded-2xl p-4 space-y-3 shadow-2xs">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold uppercase tracking-wider text-amber-900/80 dark:text-amber-300/80">
                                    Security Deposit Amount
                                </span>
                                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-amber-200/70 text-amber-900 dark:bg-amber-900/80 dark:text-amber-200">
                                    Required
                                </span>
                            </div>

                            <div className="flex items-baseline gap-1">
                                <span className="text-2xl sm:text-3xl font-black font-mono text-slate-950 dark:text-white tracking-tight">
                                    ₱
                                    {Number(
                                        statusDetails.monthly_rent,
                                    ).toLocaleString()}
                                </span>
                                <span className="text-xs text-slate-500 dark:text-zinc-400 font-medium ml-1">
                                    (Equivalent to 1 month rent)
                                </span>
                            </div>

                            <div className="flex items-center justify-between text-xs text-slate-600 dark:text-zinc-300 pt-2 border-t border-amber-200/60 dark:border-amber-900/40 font-medium">
                                <span className="flex items-center gap-1.5">
                                    <Calendar className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                                    Payment Deadline:
                                </span>
                                <strong className="text-slate-900 dark:text-white font-bold font-mono">
                                    {formatDate(
                                        statusDetails.security_deposit_due_at,
                                    )}
                                </strong>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: 4-Tile Live Countdown & Actions (5 cols) */}
                    <div className="lg:col-span-5 bg-slate-50/90 dark:bg-zinc-900/60 border border-slate-200/80 dark:border-zinc-800 rounded-2xl p-4 sm:p-5 flex flex-col justify-between space-y-4">
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 flex items-center gap-1.5">
                                    <Clock className="w-3.5 h-3.5 text-amber-500" />
                                    Time Remaining
                                </span>
                                <span className="text-[10px] font-bold font-mono text-slate-400 dark:text-zinc-500">
                                    {Math.round(progressPercentage)}% time left
                                </span>
                            </div>

                            {/* Live Countdown Component */}
                            {statusDetails.security_deposit_due_at && (
                                <LiveDepositCountdown
                                    dueAt={
                                        statusDetails.security_deposit_due_at
                                    }
                                    isOverdue={isDepositOverdue}
                                />
                            )}

                            {/* Animated Progress Bar */}
                            <div className="space-y-1">
                                <div className="w-full bg-slate-200 dark:bg-zinc-800 h-2 rounded-full overflow-hidden shadow-inner">
                                    <div
                                        className={`h-full rounded-full transition-all duration-500 ${
                                            isDepositOverdue
                                                ? 'bg-rose-500'
                                                : 'bg-gradient-to-r from-amber-500 to-orange-500'
                                        }`}
                                        style={{
                                            width: `${progressPercentage}%`,
                                        }}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-col sm:flex-row gap-2 pt-2">
                            {hasQrCode && (
                                <Button
                                    onClick={onOpenQrModal}
                                    className="flex-1 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-xl h-10 cursor-pointer shadow-md shadow-blue-600/15 border border-transparent transition-all hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-1.5"
                                >
                                    <QrCode className="w-4 h-4" />
                                    Show QR Pass to Clerk
                                </Button>
                            )}
                            <Link
                                href="/vendor/rental-application"
                                className="w-full sm:w-auto"
                            >
                                <Button
                                    variant="outline"
                                    className="w-full h-10 border-slate-300 dark:border-zinc-700 hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-200 text-xs font-semibold rounded-xl px-3.5 cursor-pointer transition-all flex items-center justify-center gap-1.5"
                                >
                                    View App
                                    <SquareArrowOutUpRight className="w-3.5 h-3.5" />
                                </Button>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
