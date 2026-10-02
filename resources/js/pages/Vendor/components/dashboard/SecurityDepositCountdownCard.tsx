import { Button } from '@/components/ui/button';
import { Link } from '@inertiajs/react';
import {
    QrCode,
    Receipt,
    ShieldCheck,
    SquareArrowOutUpRight,
    Store,
} from 'lucide-react';

interface SecurityDepositCountdownCardProps {
    statusDetails: any;
    isDepositOverdue?: boolean;
    hasQrCode?: boolean;
    onOpenQrModal: () => void;
    formatDate?: (dateStr?: string) => string;
}

export default function SecurityDepositCountdownCard({
    statusDetails,
    hasQrCode,
    onOpenQrModal,
}: SecurityDepositCountdownCardProps) {
    if (!statusDetails) return null;

    const monthlyRent = Number(statusDetails.monthly_rent || 0);

    return (
        <div className="relative bg-slate-50 dark:bg-zinc-900 rounded-2xl border border-amber-200 dark:border-amber-900/50 shadow-amber-500/5 shadow-lg overflow-hidden transition-all duration-300">
            {/* Top Accent Gradient Line */}
            <div className="h-1.5 w-full bg-gradient-to-r from-amber-500 via-emerald-500 to-teal-500" />

            <div className="p-4 sm:p-6 space-y-5">
                {/* Header Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-zinc-800">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800 shrink-0">
                            <Store className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                        </div>
                        <div>
                            <h2 className="text-base sm:text-lg font-black tracking-tight text-slate-900 dark:text-white">
                                Stall Reserved — Pending Security Deposit
                            </h2>
                            <p className="text-xs text-slate-500 dark:text-zinc-400 font-medium mt-0.5 flex items-center gap-1.5 flex-wrap">
                                <span>Reserved Stall:</span>
                                <strong className="text-slate-800 dark:text-slate-200 font-bold">
                                    #{statusDetails.stall_number}
                                </strong>
                                <span>•</span>
                                <span>{statusDetails.establishment_name}</span>
                                {statusDetails.section_name &&
                                    statusDetails.section_name !== 'N/A' && (
                                        <>
                                            <span>•</span>
                                            <span>
                                                {statusDetails.section_name}
                                            </span>
                                        </>
                                    )}
                            </p>
                        </div>
                    </div>

                    <span className="w-fit px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase bg-amber-100/90 border border-amber-300/80 text-amber-900 dark:bg-amber-950/60 dark:border-amber-800/80 dark:text-amber-300 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                        Reserved — Awaiting Deposit
                    </span>
                </div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                    {/* Left Column: Info & Amount Box (7 cols) */}
                    <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
                        <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-zinc-300 font-medium">
                            Your application was approved and{' '}
                            <strong className="text-slate-900 dark:text-white font-bold">
                                Stall #{statusDetails.stall_number}
                            </strong>{' '}
                            is currently reserved for your account. Settle the
                            initial security deposit at the Revenue Collector
                            office to activate your official lease and start
                            operating your stall.
                        </p>

                        {/* Deposit Amount Highlight Box */}
                        <div className="bg-gradient-to-br from-amber-50/80 via-amber-50/40 to-orange-50/60 dark:from-amber-950/30 dark:via-amber-950/15 dark:to-orange-950/20 border border-amber-200/90 dark:border-amber-900/40 rounded-2xl p-4 space-y-3 shadow-2xs">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold uppercase tracking-wider text-amber-900/80 dark:text-amber-300/80">
                                    Security Deposit Required
                                </span>
                                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-amber-200/70 text-amber-900 dark:bg-amber-900/80 dark:text-amber-200">
                                    1-Month Deposit
                                </span>
                            </div>

                            <div className="flex items-baseline gap-1">
                                <span className="text-2xl sm:text-3xl font-black font-mono text-slate-950 dark:text-white tracking-tight">
                                    ₱{monthlyRent.toLocaleString()}
                                </span>
                                <span className="text-xs text-slate-500 dark:text-zinc-400 font-medium ml-1">
                                    (Equivalent to 1 month stall rate)
                                </span>
                            </div>

                            <div className="flex items-center gap-2 text-xs text-amber-800 dark:text-amber-300/90 pt-2 border-t border-amber-200/60 dark:border-amber-900/40 font-medium">
                                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                <span>
                                    Stall occupancy and billing will officially
                                    begin once payment is recorded.
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Steps & Action Buttons (5 cols) */}
                    <div className="lg:col-span-5 bg-slate-50/90 dark:bg-zinc-900/60 border border-slate-200/80 dark:border-zinc-800 rounded-2xl p-4 sm:p-5 flex flex-col justify-between space-y-4">
                        <div className="space-y-3">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 flex items-center gap-1.5">
                                <Receipt className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                                How to Activate Your Lease
                            </span>

                            <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                                <div className="flex items-start gap-2.5">
                                    <div className="w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                                        1
                                    </div>
                                    <p className="leading-snug">
                                        Visit the Market Revenue Collector
                                        office in person.
                                    </p>
                                </div>
                                <div className="flex items-start gap-2.5">
                                    <div className="w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                                        2
                                    </div>
                                    <p className="leading-snug">
                                        Present your Vendor QR Pass or Stall
                                        Number #{statusDetails.stall_number}.
                                    </p>
                                </div>
                                <div className="flex items-start gap-2.5">
                                    <div className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                                        3
                                    </div>
                                    <p className="leading-snug font-medium text-emerald-800 dark:text-emerald-300">
                                        Pay the security deposit and receive
                                        your Official Receipt (OR).
                                    </p>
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
                                    View Apps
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
