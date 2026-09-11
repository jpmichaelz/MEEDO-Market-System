import { Link } from '@inertiajs/react';
import {
    AlertTriangle,
    Calendar,
    CheckCircle2,
    SquareArrowOutUpRight,
    Store,
    User,
} from 'lucide-react';
import { route } from 'ziggy-js';

interface PendingCollectionItem {
    id: number;
    rental_id: number;
    reference: string;
    vendor_name: string;
    amount: number;
    status: 'overdue';
    date: string;
    payment_type: string;
    stall_number?: string | null;
}

interface PendingCollectionListProps {
    pendingCollection: PendingCollectionItem[];
}

const formatPHP = (v: number) =>
    new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
        maximumFractionDigits: 0,
    }).format(v);

export default function PendingCollectionList({
    pendingCollection,
}: PendingCollectionListProps) {
    const overdueCount = pendingCollection.length;

    return (
        <div className="lg:col-span-2 bg-white dark:bg-[#161B26] p-3.5 sm:p-4.5 rounded-2xl shadow-sm border border-slate-200/90 dark:border-slate-800 transition-all duration-200 flex flex-col justify-between">
            <div>
                {/* Header */}
                <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                        <h2 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
                            Pending Collections
                        </h2>
                        {overdueCount > 0 ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-500 text-white shadow-xs">
                                <AlertTriangle className="w-3 h-3" />
                                {overdueCount} {overdueCount === 1 ? 'Overdue' : 'Overdue'}
                            </span>
                        ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500 text-white shadow-xs">
                                <CheckCircle2 className="w-3 h-3" />
                                Up to Date
                            </span>
                        )}
                    </div>
                    <Link
                        href={route('rcc.payment-transaction.index')}
                        className="text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 flex items-center gap-1 transition-colors"
                    >
                        <span>View all</span>
                        <span aria-hidden="true">→</span>
                    </Link>
                </div>

                {/* List Body */}
                <div className="space-y-2">
                    {pendingCollection.length > 0 ? (
                        pendingCollection.slice(0, 5).map((item) => (
                            <div
                                key={item.id}
                                className="group rounded-xl p-2.5 sm:p-3 border border-rose-200/70 dark:border-rose-900/40 bg-rose-50/40 dark:bg-rose-950/20 hover:bg-rose-50/80 dark:hover:bg-rose-950/35 hover:border-rose-300/80 dark:hover:border-rose-800/60 transition-all duration-200"
                            >
                                <div className="flex items-center justify-between gap-3">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                                            <div className="flex items-center gap-1.5 min-w-0">
                                                <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse shrink-0" />
                                                <span className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white truncate">
                                                    {item.vendor_name}
                                                </span>
                                            </div>

                                            {item.stall_number && (
                                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-blue-100/70 dark:bg-blue-950/60 border border-blue-200/60 dark:border-blue-800/40 text-[10px] font-semibold text-blue-700 dark:text-blue-300">
                                                    <Store className="w-2.5 h-2.5" />
                                                    Stall {item.stall_number}
                                                </span>
                                            )}

                                            <span className="text-[10px] sm:text-[11px] font-mono text-slate-400 dark:text-slate-500">
                                                Ref: {item.reference}
                                            </span>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2 mt-1">
                                            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300">
                                                Overdue
                                            </span>
                                            <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                                                <Calendar className="w-3 h-3 text-slate-400" />
                                                Due {item.date}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 shrink-0">
                                        <div className="text-right">
                                            <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white font-mono">
                                                {formatPHP(item.amount)}
                                            </p>
                                            <span className="text-[10px] text-slate-400 dark:text-slate-500 block">
                                                Amount due
                                            </span>
                                        </div>

                                        <Link
                                            href={route(
                                                'rcc.payment-transaction.show',
                                                item.rental_id,
                                            )}
                                            className="p-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-300 shadow-2xs transition-all"
                                            title="Process Payment"
                                        >
                                            <SquareArrowOutUpRight className="w-3.5 h-3.5" />
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="text-center py-8 text-slate-500 dark:text-slate-400">
                            <div className="w-11 h-11 mx-auto mb-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/60 dark:border-emerald-800/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                                <CheckCircle2 className="w-5 h-5" />
                            </div>
                            <p className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200">
                                All collections up to date
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                No vendor accounts are currently marked as overdue.
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {overdueCount > 5 && (
                <div className="pt-2.5 mt-2 border-t border-slate-100 dark:border-slate-800 text-center">
                    <Link
                        href={route('rcc.payment-transaction.index')}
                        className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400"
                    >
                        Showing 5 of {overdueCount} overdue items • View full list
                    </Link>
                </div>
            )}
        </div>
    );
}
