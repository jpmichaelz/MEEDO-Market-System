import {
    ChevronDown,
    ChevronUp,
    Clock,
    CreditCard,
    ShieldAlert,
} from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import type { Payment } from '../payment-transaction/payment_types';
import { formatCurrency } from '../payment-transaction/utils';

interface PendingDepositsProps {
    deposits: Payment[];
    onRecordDeposit: (payment: Payment) => void;
}

export default function PendingDeposits({
    deposits,
    onRecordDeposit,
}: PendingDepositsProps) {
    const [isCollapsed, setIsCollapsed] = useState(false);

    if (!deposits || deposits.length === 0) {
        return null;
    }

    return (
        <section
            aria-labelledby="pending-deposits-heading"
            className="rounded-xl border border-amber-200/80 dark:border-amber-900/50 bg-amber-50/40 dark:bg-amber-950/20 overflow-hidden"
        >
            <div className="px-3.5 py-2.5 sm:px-4 sm:py-3 flex items-center justify-between gap-3 bg-amber-100/50 dark:bg-amber-950/50 border-b border-amber-200/60 dark:border-amber-900/40">
                <div className="flex items-center gap-2.5 min-w-0">
                    <div className="p-1.5 rounded-lg bg-amber-600 text-white shrink-0">
                        <ShieldAlert className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                            <h2
                                id="pending-deposits-heading"
                                className="text-xs sm:text-sm font-bold text-amber-950 dark:text-amber-100 leading-tight"
                            >
                                Pending Security Deposits
                            </h2>
                            <span className="px-2 py-0.2 rounded-full text-[11px] font-bold bg-amber-200/80 dark:bg-amber-900 text-amber-900 dark:text-amber-200">
                                {deposits.length}
                            </span>
                        </div>
                        <p className="text-[11px] text-amber-800 dark:text-amber-300 truncate hidden sm:block">
                            Tenants requiring 1-month deposit before stall
                            activation.
                        </p>
                    </div>
                </div>

                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsCollapsed(!isCollapsed)}
                    className="h-7.5 px-2.5 text-xs font-semibold text-amber-900 dark:text-amber-200 hover:bg-amber-200/50 shrink-0 gap-1 cursor-pointer"
                >
                    <span>{isCollapsed ? 'Show' : 'Hide'}</span>
                    {isCollapsed ? (
                        <ChevronDown className="w-3.5 h-3.5" />
                    ) : (
                        <ChevronUp className="w-3.5 h-3.5" />
                    )}
                </Button>
            </div>

            {!isCollapsed && (
                <div className="p-3 sm:p-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                        {deposits.map((item) => {
                            const isUrgent =
                                typeof item.daysRemaining === 'number' &&
                                !isNaN(item.daysRemaining) &&
                                item.daysRemaining <= 2;
                            const depositBorder = isUrgent
                                ? 'border-rose-300 dark:border-rose-700/80 bg-rose-50/15 dark:bg-rose-950/20'
                                : 'border-amber-300 dark:border-amber-700/80 bg-amber-50/15 dark:bg-amber-950/20';

                            return (
                                <div
                                    key={item.id}
                                    className={`relative overflow-hidden p-3 sm:p-3.5 rounded-xl border shadow-2xs flex flex-col justify-between gap-2.5 transition-all hover:shadow-xs ${depositBorder}`}
                                >
                                {/* Corner Status Badge sticking directly to Top-Right Corner */}
                                <div className="absolute top-0 right-0 z-10">
                                    {typeof item.daysRemaining === 'number' && !isNaN(item.daysRemaining) ? (
                                        <span
                                            className={`inline-flex items-center px-2.5 py-0.5 rounded-bl-xl text-[10.5px] font-bold border-b border-l shadow-2xs ${
                                                item.daysRemaining <= 2
                                                    ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-900/60'
                                                    : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-900/60'
                                            }`}
                                        >
                                            {item.daysRemaining === 0
                                                ? 'Due Today'
                                                : item.daysRemaining < 0
                                                  ? 'Overdue'
                                                  : `${item.daysRemaining}d left`}
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-bl-xl text-[10.5px] font-bold border-b border-l shadow-2xs bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-900/60">
                                            Pending
                                        </span>
                                    )}
                                </div>

                                <div className="space-y-1.5">
                                    <div className="flex items-start justify-between gap-2 pr-20">
                                        <div className="min-w-0">
                                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block truncate">
                                                {item.locationLabel ||
                                                    'Market Stall'}
                                            </span>
                                            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-tight">
                                                Stall #{item.stallNumber}
                                            </h3>
                                        </div>
                                    </div>

                                    <div className="text-xs text-slate-600 dark:text-slate-300">
                                        <div className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                                            {item.vendorName}
                                        </div>
                                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                            {item.vendorContact || 'No phone'}
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                                    <div>
                                        <span className="text-[10px] font-medium text-slate-500 block">
                                            Deposit
                                        </span>
                                        <span className="text-xs sm:text-sm font-bold font-mono text-amber-700 dark:text-amber-400">
                                            {formatCurrency(item.amount)}
                                        </span>
                                    </div>

                                    <Button
                                        type="button"
                                        size="sm"
                                        onClick={() => onRecordDeposit(item)}
                                        className="h-8 px-2.5 text-xs font-bold rounded-lg bg-amber-600 hover:bg-amber-700 text-white shadow-2xs gap-1 cursor-pointer shrink-0"
                                    >
                                        <CreditCard className="w-3.5 h-3.5" />
                                        <span>Collect</span>
                                    </Button>
                                </div>
                            </div>
                        );
                    })}
                    </div>
                </div>
            )}
        </section>
    );
}
