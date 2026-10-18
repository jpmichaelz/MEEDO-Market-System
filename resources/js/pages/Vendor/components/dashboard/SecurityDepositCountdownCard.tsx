import { Link } from '@inertiajs/react';
import {
    ChevronDown,
    ChevronUp,
    Info,
    QrCode,
    Receipt,
    ShieldCheck,
    SquareArrowOutUpRight,
    Store,
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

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
    const [isDetailsOpen, setIsDetailsOpen] = useState(false);

    if (!statusDetails) return null;

    const monthlyRent = Number(statusDetails.monthly_rent || 0);

    return (
        <div className="relative bg-white dark:bg-[#161B26] rounded-2xl border border-amber-200/80 dark:border-amber-900/50 shadow-xs overflow-hidden transition-all">
            {/* Top Accent Gradient Line */}
            <div className="h-1 w-full bg-gradient-to-r from-amber-500 via-amber-400 to-emerald-500" />

            <div className="p-3.5 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3.5 sm:gap-4">
                {/* Left: Stall Info + Deposit Amount */}
                <div className="flex items-start gap-3 min-w-0">
                    <div className="p-2 sm:p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 border border-amber-200/80 dark:border-amber-900/40 shrink-0">
                        <Store className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
                    </div>
                    <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                                Stall #{statusDetails.stall_number}
                            </h2>
                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-300/70 dark:border-amber-800">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                                Deposit Due
                            </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-zinc-400 truncate">
                            {statusDetails.establishment_name}
                            {statusDetails.section_name &&
                                statusDetails.section_name !== 'N/A' &&
                                ` • ${statusDetails.section_name}`}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-zinc-300 font-medium pt-0.5 flex items-baseline gap-1.5 flex-wrap">
                            <span>Initial 1-Month Deposit:</span>
                            <span className="font-bold font-mono text-slate-900 dark:text-white text-sm">
                                ₱{monthlyRent.toLocaleString()}
                            </span>
                            <span className="text-[11px] text-slate-400">
                                • Settle at RCC office
                            </span>
                        </p>
                    </div>
                </div>

                {/* Right: Actions (Mobile Optimized Grid/Flex) */}
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 pt-1 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-zinc-800/60 sm:shrink-0 w-full md:w-auto">
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setIsDetailsOpen((prev) => !prev)}
                        className="h-8.5 sm:h-9 px-2 sm:px-2.5 text-xs font-semibold text-slate-600 dark:text-zinc-400 hover:text-slate-900 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-xl cursor-pointer flex items-center gap-1 shrink-0"
                    >
                        <span>How to Pay</span>
                        {isDetailsOpen ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                        )}
                    </Button>

                    {hasQrCode && (
                        <Button
                            onClick={onOpenQrModal}
                            size="sm"
                            className="flex-1 sm:flex-initial h-8.5 sm:h-9 px-3 sm:px-3.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-2xs cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap"
                        >
                            <QrCode className="w-3.5 h-3.5" />
                            <span>Show QR Pass</span>
                        </Button>
                    )}

                    <Link
                        href="/vendor/rental-application"
                        className="flex-1 sm:flex-initial"
                    >
                        <Button
                            variant="outline"
                            size="sm"
                            className="w-full h-8.5 sm:h-9 border-slate-300 dark:border-zinc-700 text-slate-700 dark:text-zinc-200 text-xs font-semibold rounded-xl px-3 cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap"
                        >
                            <span>View Apps</span>
                            <SquareArrowOutUpRight className="w-3 h-3" />
                        </Button>
                    </Link>
                </div>
            </div>

            {/* Collapsible Dropdown Details (Default Closed) */}
            {isDetailsOpen && (
                <div className="border-t border-slate-100 dark:border-zinc-800/80 bg-slate-50/70 dark:bg-zinc-900/40 p-4 sm:p-5 space-y-3 animate-in fade-in-50 duration-200">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 flex items-center gap-1.5">
                        <Receipt className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                        Steps to Activate Stall
                    </span>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                        <div className="p-2.5 rounded-xl bg-white dark:bg-[#161B26] border border-slate-200/70 dark:border-zinc-800 space-y-1">
                            <span className="w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 flex items-center justify-center text-[10px] font-bold">
                                1
                            </span>
                            <p className="text-slate-600 dark:text-zinc-300 text-[11px]">
                                Visit Market Revenue Collector office in person.
                            </p>
                        </div>

                        <div className="p-2.5 rounded-xl bg-white dark:bg-[#161B26] border border-slate-200/70 dark:border-zinc-800 space-y-1">
                            <span className="w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 flex items-center justify-center text-[10px] font-bold">
                                2
                            </span>
                            <p className="text-slate-600 dark:text-zinc-300 text-[11px]">
                                Present QR Pass or Stall #{statusDetails.stall_number}.
                            </p>
                        </div>

                        <div className="p-2.5 rounded-xl bg-white dark:bg-[#161B26] border border-slate-200/70 dark:border-zinc-800 space-y-1">
                            <span className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center text-[10px] font-bold">
                                3
                            </span>
                            <p className="text-emerald-700 dark:text-emerald-400 font-medium text-[11px]">
                                Pay deposit & receive Official Receipt (OR).
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
