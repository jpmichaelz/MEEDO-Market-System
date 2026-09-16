import { PesoSign } from '@/components/CurrencyIcon';
import { Link } from '@inertiajs/react';
import {
    AlertTriangle,
    CheckCircle2,
    Clock,
    Download,
    SquareArrowOutUpRight,
} from 'lucide-react';
import { route } from 'ziggy-js';

interface DashboardStats {
    totalRevenue: number;
    paidPayments: number;
    partialPayments: number;
    overduePayments: number;
}

interface MetricsProps {
    stats: DashboardStats;
    onExportCSV: () => void;
}

const formatPHP = (v: number) =>
    new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
        maximumFractionDigits: 0,
    }).format(v);

export default function Metrics({ stats, onExportCSV }: MetricsProps) {
    return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-2.5">
            {/* Card 1: Total Revenue */}
            <div className="relative bg-emerald-100/70 dark:bg-emerald-950/40 border border-emerald-300/50 dark:border-emerald-800/40 rounded-xl p-2 sm:p-3 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1 bg-emerald-600" />
                <PesoSign className="absolute top-4 -right-2 w-12 sm:w-16 h-12 sm:h-16 text-emerald-500 opacity-10 transition-all duration-300 group-hover:scale-110 group-hover:opacity-20 pointer-events-none" />

                <button
                    onClick={onExportCSV}
                    className="relative z-10 float-right p-1 rounded-md bg-white/80 dark:bg-slate-800/80 text-emerald-700 dark:text-emerald-300 hover:bg-white dark:hover:bg-slate-800 transition-colors backdrop-blur-sm shadow-2xs cursor-pointer"
                    title="Export Pending Collections CSV"
                >
                    <Download className="w-3 sm:w-3.5 h-3 sm:h-3.5" />
                </button>

                <div className="relative z-10 flex items-start space-x-2 sm:space-x-2.5">
                    <div className="p-1 sm:p-1.5 bg-emerald-600 rounded-md shadow-2xs text-white shrink-0">
                        <PesoSign className="w-3.5 sm:w-4 h-3.5 sm:h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-[9.5px] sm:text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 uppercase tracking-wide truncate">
                            Total Revenue
                        </p>
                        <p className="text-base sm:text-xl font-bold text-emerald-950 dark:text-emerald-100 mt-0.5 truncate">
                            {formatPHP(stats.totalRevenue)}
                        </p>
                        <p className="hidden sm:block text-[10px] sm:text-[11px] text-emerald-700/80 dark:text-emerald-400 mt-0.5 truncate">
                            Overall collections recorded
                        </p>
                    </div>
                </div>
            </div>

            {/* Card 2: Paid Payments */}
            <div className="relative bg-blue-100/80 dark:bg-blue-950/40 border border-blue-300/50 dark:border-blue-800/40 rounded-xl p-2 sm:p-3 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1 bg-blue-600" />
                <CheckCircle2 className="absolute top-4 -right-2 w-12 sm:w-16 h-12 sm:h-16 text-blue-500 opacity-10 transition-all duration-300 group-hover:scale-110 group-hover:opacity-20 pointer-events-none" />

                <Link
                    href={route('rcc.payment-transaction.index')}
                    className="relative z-10 float-right p-1 rounded-md bg-white/80 dark:bg-slate-800/80 text-blue-700 dark:text-blue-300 hover:bg-white dark:hover:bg-slate-800 transition-colors backdrop-blur-sm shadow-2xs"
                    title="View Payments"
                >
                    <SquareArrowOutUpRight className="w-3 sm:w-3.5 h-3 sm:h-3.5" />
                </Link>

                <div className="relative z-10 flex items-start space-x-2 sm:space-x-2.5">
                    <div className="p-1 sm:p-1.5 bg-blue-600 rounded-md shadow-2xs text-white shrink-0">
                        <CheckCircle2 className="w-3.5 sm:w-4 h-3.5 sm:h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-[9.5px] sm:text-[11px] font-semibold text-blue-800 dark:text-blue-300 uppercase tracking-wide truncate">
                            Paid Payments
                        </p>
                        <p className="text-base sm:text-xl font-bold text-blue-950 dark:text-blue-100 mt-0.5 truncate">
                            {stats.paidPayments.toLocaleString()}
                        </p>
                        <p className="hidden sm:block text-[10px] sm:text-[11px] text-blue-700/80 dark:text-blue-400 mt-0.5 truncate">
                            Fully settled transactions
                        </p>
                    </div>
                </div>
            </div>

            {/* Card 3: Partial Payments */}
            <div className="relative bg-amber-100/70 dark:bg-amber-950/40 border border-amber-300/50 dark:border-amber-800/40 rounded-xl p-2 sm:p-3 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1 bg-amber-600" />
                <Clock className="absolute top-4 -right-2 w-12 sm:w-16 h-12 sm:h-16 text-amber-500 opacity-10 transition-all duration-300 group-hover:scale-110 group-hover:opacity-20 pointer-events-none" />

                <Link
                    href={route('rcc.payments-history.index')}
                    className="relative z-10 float-right p-1 rounded-md bg-white/80 dark:bg-slate-800/80 text-amber-700 dark:text-amber-300 hover:bg-white dark:hover:bg-slate-800 transition-colors backdrop-blur-sm shadow-2xs"
                    title="View Partial Payments"
                >
                    <SquareArrowOutUpRight className="w-3 sm:w-3.5 h-3 sm:h-3.5" />
                </Link>

                <div className="relative z-10 flex items-start space-x-2 sm:space-x-2.5">
                    <div className="p-1 sm:p-1.5 bg-amber-600 rounded-md shadow-2xs text-white shrink-0">
                        <Clock className="w-3.5 sm:w-4 h-3.5 sm:h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-[9.5px] sm:text-[11px] font-semibold text-amber-800 dark:text-amber-300 uppercase tracking-wide truncate">
                            Partial Payments
                        </p>
                        <p className="text-base sm:text-xl font-bold text-amber-950 dark:text-amber-100 mt-0.5 truncate">
                            {stats.partialPayments.toLocaleString()}
                        </p>
                        <p className="hidden sm:block text-[10px] sm:text-[11px] text-amber-700/80 dark:text-amber-400 mt-0.5 truncate">
                            Pending balance remaining
                        </p>
                    </div>
                </div>
            </div>

            {/* Card 4: Overdue */}
            <div className="relative bg-rose-100/70 dark:bg-rose-950/40 border border-rose-300/50 dark:border-rose-800/40 rounded-xl p-2 sm:p-3 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1 bg-rose-600" />
                <AlertTriangle className="absolute top-4 -right-2 w-12 sm:w-16 h-12 sm:h-16 text-rose-500 opacity-10 transition-all duration-300 group-hover:scale-110 group-hover:opacity-20 pointer-events-none" />

                <Link
                    href={route('rcc.payments-history.index', {
                        status: 'overdue',
                    })}
                    className="relative z-10 float-right p-1 rounded-md bg-white/80 dark:bg-slate-800/80 text-rose-700 dark:text-rose-300 hover:bg-white dark:hover:bg-slate-800 transition-colors backdrop-blur-sm shadow-2xs"
                    title="View Overdue Payments"
                >
                    <SquareArrowOutUpRight className="w-3 sm:w-3.5 h-3 sm:h-3.5" />
                </Link>

                <div className="relative z-10 flex items-start space-x-2 sm:space-x-2.5">
                    <div className="p-1 sm:p-1.5 bg-rose-600 rounded-md shadow-2xs text-white shrink-0">
                        <AlertTriangle className="w-3.5 sm:w-4 h-3.5 sm:h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-[9.5px] sm:text-[11px] font-semibold text-rose-800 dark:text-rose-300 uppercase tracking-wide truncate">
                            Overdue Payments
                        </p>
                        <p className="text-base sm:text-xl font-bold text-rose-950 dark:text-rose-100 mt-0.5 truncate">
                            {stats.overduePayments.toLocaleString()}
                        </p>
                        <p className="hidden sm:block text-[10px] sm:text-[11px] text-rose-700/80 dark:text-rose-400 mt-0.5 truncate">
                            Requires collection action
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
