import { Link } from '@inertiajs/react';
import { FileText, SquareArrowOutUpRight } from 'lucide-react';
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
    return (
        <div className="lg:col-span-2 bg-slate-50/80 dark:bg-gray-800/80 p-2.5 sm:p-3 rounded-xl shadow-2xs border border-slate-200/50 dark:border-gray-700/50 backdrop-blur-sm transition-colors duration-300">
            <div className="flex justify-between items-center mb-2">
                <h2 className="font-bold text-xs sm:text-sm text-blue-900 dark:text-blue-100">
                    Pending Collection
                </h2>
                <Link
                    href={route('rcc.payment-transaction.index')}
                    className="text-xs text-blue-600 hover:text-blue-800 transition-colors font-medium"
                >
                    View all →
                </Link>
            </div>

            <div className="space-y-1">
                {pendingCollection.length > 0 ? (
                    pendingCollection.map((item) => (
                        <div
                            key={item.id}
                            className="rounded-lg p-2 border transition-all duration-200 bg-red-50 dark:bg-red-900/20 border-red-300/70 dark:border-red-600/50"
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-3">
                                        <div className="flex items-center gap-2 min-w-0">
                                            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse shrink-0" />
                                            <span className="font-medium text-gray-900 dark:text-white truncate">
                                                {item.vendor_name}
                                            </span>
                                        </div>
                                        <span className="text-xs text-gray-500">
                                            • Ref: {item.reference}
                                        </span>
                                        {item.stall_number && (
                                            <span className="text-xs text-blue-500/60 hidden sm:inline">
                                                • Stall {item.stall_number}
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-1.5 mt-0.5">
                                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100/80 text-red-800 dark:bg-red-900/50 dark:text-red-200">
                                            Overdue
                                        </span>
                                        <span className="text-xs text-gray-400">
                                            Due {item.date}
                                        </span>
                                        <span className="text-xs text-gray-400 sm:hidden">
                                            • {item.payment_type}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                    <span className="text-sm font-semibold text-gray-900 dark:text-white">
                                        {formatPHP(item.amount)}
                                    </span>
                                    <Link
                                        href={route(
                                            'rcc.payment-transaction.show',
                                            item.rental_id,
                                        )}
                                        className="p-1 rounded-md bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-900 dark:text-blue-300 dark:hover:bg-blue-800 transition-colors"
                                    >
                                        <SquareArrowOutUpRight className="w-4 h-4" />
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="text-center py-6 text-gray-500 dark:text-gray-400">
                        <div className="w-10 h-10 mx-auto mb-2 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                            <FileText className="w-5 h-5 text-gray-400" />
                        </div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                            No overdue collections
                        </p>
                        <p className="text-xs mt-1 text-gray-500 dark:text-gray-400">
                            All vendors are up to date on their payments
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
