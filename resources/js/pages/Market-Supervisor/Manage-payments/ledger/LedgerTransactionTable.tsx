import {
    Calendar,
    CreditCard,
    Eye,
    FileText,
    PhilippinePeso,
    Receipt,
    ShieldCheck,
} from 'lucide-react';
import React from 'react';

import { Button } from '@/components/ui/button';
import type { StallPaymentDetailed } from '../payment_types';
import { formatCurrency, formatFilipinoDate } from '../utils';
import { StatusBadge } from './LedgerHeaderCard';

interface LedgerTransactionTableProps {
    payments: StallPaymentDetailed[];
    onSelectReceipt: (payment: StallPaymentDetailed) => void;
}

export default function LedgerTransactionTable({
    payments,
    onSelectReceipt,
}: LedgerTransactionTableProps) {
    return (
        <div className="bg-white dark:bg-[#161B26] rounded-2xl border-2 border-slate-200 dark:border-slate-800 shadow-md overflow-hidden p-4 sm:p-6 space-y-4 print:border-none print:shadow-none print:p-0 transition-colors duration-300">
            {/* Table Header Section */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 pb-3 border-b border-slate-200/80 dark:border-slate-800">
                <div className="space-y-0.5">
                    <h2 className="text-sm sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <div className="p-1 sm:p-1.5 rounded-lg bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 border border-blue-300 dark:border-blue-700 shadow-2xs">
                            <Receipt className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        </div>
                        Payment Records & Ledger
                    </h2>
                    <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400">
                        Official receipts and breakdown of all payments collected
                        for this rental
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <span className="text-[11px] sm:text-xs font-bold px-3 py-1 rounded-xl bg-slate-200/80 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 shadow-2xs">
                        {payments.length} Transaction
                        {payments.length === 1 ? '' : 's'}
                    </span>
                </div>
            </div>

            {/* 1. Mobile & Tablet Card View (Visible on screens < lg) - Blue Border Style */}
            <div className="block lg:hidden space-y-3 print:hidden">
                {payments.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 p-8 text-center">
                        <Receipt className="mx-auto mb-2.5 h-8 w-8 text-slate-400 dark:text-slate-600" />
                        <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                            No Payment Records Found
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            No payment transactions have been recorded for this
                            stall rental yet.
                        </p>
                    </div>
                ) : (
                    payments.map((payment) => {
                        const formattedMethod =
                            payment.payment_method || 'cash';
                        const formattedType = payment.payment_type
                            ? payment.payment_type.replace('_', ' ')
                            : 'Rental Payment';

                        return (
                            <div
                                key={payment.id}
                                onClick={() => onSelectReceipt(payment)}
                                className="group relative rounded-xl border-2 border-blue-300 dark:border-blue-700/80 border-l-[4px] border-l-blue-600 dark:border-l-blue-400 bg-white dark:bg-slate-900 p-3.5 sm:p-4 shadow-sm hover:shadow-md hover:-translate-y-0.5 hover:border-blue-400 dark:hover:border-blue-600 transition-all duration-200 cursor-pointer flex flex-col justify-between gap-3"
                            >
                                <div>
                                    {/* Top Row: Receipt Icon, OR #, Date & Payment Status */}
                                    <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-slate-100 dark:border-slate-800">
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <div className="h-9 w-9 rounded-xl bg-blue-100 dark:bg-blue-950/60 border border-blue-300 dark:border-blue-700 flex items-center justify-center text-blue-700 dark:text-blue-300 shrink-0 shadow-2xs">
                                                <Receipt className="w-4 h-4" />
                                            </div>
                                            <div className="min-w-0">
                                                <h3 className="text-xs font-bold text-slate-900 dark:text-white font-mono break-all">
                                                    {payment.or_number ||
                                                        payment.payment_tracking_number ||
                                                        `#${payment.id}`}
                                                </h3>
                                                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                                                    <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
                                                    <span>
                                                        {formatFilipinoDate(
                                                            payment.payment_date ??
                                                                payment.created_at,
                                                        )}
                                                    </span>
                                                </p>
                                            </div>
                                        </div>

                                        <StatusBadge
                                            status={
                                                payment.payment_status ||
                                                'completed'
                                            }
                                        />
                                    </div>

                                    {/* Middle Details Grid */}
                                    <div className="grid grid-cols-2 gap-2 py-2.5 text-xs">
                                        <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                                            <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                            <span className="truncate">
                                                Type:{' '}
                                                <span className="font-semibold text-slate-800 dark:text-slate-200 capitalize">
                                                    {formattedType}
                                                </span>
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                                            <CreditCard className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                            <span className="truncate">
                                                Method:{' '}
                                                <span className="font-semibold text-slate-800 dark:text-slate-200 capitalize">
                                                    {formattedMethod}
                                                </span>
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 col-span-2">
                                            <PhilippinePeso className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                                            <span>
                                                Amount Paid:{' '}
                                                <span className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                                                    {formatCurrency(
                                                        payment.amount,
                                                        'PHP',
                                                    )}
                                                </span>
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Bottom Action Footer */}
                                <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs">
                                    <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1 font-medium text-[10px] sm:text-[11px]">
                                        <ShieldCheck className="w-3.5 h-3.5 text-blue-500" />
                                        Official Receipt (AF 51)
                                    </span>

                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => onSelectReceipt(payment)}
                                        className="h-7 px-3 text-xs font-bold text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-700 hover:bg-blue-100 dark:hover:bg-blue-900/60 bg-blue-100/80 dark:bg-blue-950/50 rounded-lg shadow-2xs inline-flex items-center gap-1 cursor-pointer"
                                    >
                                        <Eye className="w-3.5 h-3.5" />
                                        <span>View OR</span>
                                    </Button>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* 2. Desktop Structured Table (Visible on lg+ & Print) */}
            <div className="hidden lg:block print:block rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 overflow-hidden shadow-2xs">
                <table className="w-full text-left text-xs sm:text-sm min-w-[750px]">
                    <thead className="bg-slate-200/80 dark:bg-slate-800/90 text-slate-800 dark:text-slate-200 border-b border-slate-300 dark:border-slate-700 font-bold text-[11px] uppercase tracking-wider">
                        <tr>
                            <th scope="col" className="py-3 px-3.5 w-[15%]">Date</th>
                            <th scope="col" className="py-3 px-3.5 w-[18%]">Ref / OR No.</th>
                            <th scope="col" className="py-3 px-3.5 w-[22%]">Payment Type</th>
                            <th scope="col" className="py-3 px-3.5 w-[14%]">Method</th>
                            <th scope="col" className="py-3 px-3.5 w-[13%] text-right">
                                Amount Paid
                            </th>
                            <th scope="col" className="py-3 px-3.5 w-[10%] text-center">
                                Status
                            </th>
                            <th scope="col" className="py-3 px-3.5 w-[8%] text-center print:hidden">
                                Receipt
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-slate-800 dark:text-slate-200">
                        {payments.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={7}
                                    className="py-12 text-center text-slate-500 dark:text-slate-400"
                                >
                                    <div className="flex flex-col items-center justify-center gap-2">
                                        <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800/50 text-slate-400">
                                            <FileText className="w-6 h-6" />
                                        </div>
                                        <span className="text-xs font-medium">
                                            No payment transactions recorded for
                                            this rental yet.
                                        </span>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            payments.map((payment) => (
                                <tr
                                    key={payment.id}
                                    className="hover:bg-slate-100/70 dark:hover:bg-slate-800/60 transition-colors"
                                >
                                    <td className="py-3 px-3.5 font-medium text-slate-900 dark:text-slate-100 text-xs whitespace-nowrap">
                                        {formatFilipinoDate(
                                            payment.payment_date ??
                                                payment.created_at,
                                        )}
                                    </td>
                                    <td className="py-3 px-3.5">
                                        <span className="font-mono text-[11px] px-2 py-0.5 rounded-md bg-slate-200/90 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-bold border border-slate-300 dark:border-slate-700 break-all inline-block shadow-2xs">
                                            {payment.or_number ||
                                                payment.payment_tracking_number ||
                                                `#${payment.id}`}
                                        </span>
                                    </td>
                                    <td className="py-3 px-3.5 capitalize font-medium text-slate-800 dark:text-slate-200 whitespace-normal break-words text-xs leading-tight">
                                        {payment.payment_type ===
                                        'security_deposit'
                                            ? '1-Month Security Deposit (Required)'
                                            : payment.payment_type
                                              ? payment.payment_type.replace(
                                                    '_',
                                                    ' ',
                                                )
                                              : 'Rental'}
                                    </td>
                                    <td className="py-3 px-3.5 capitalize text-slate-600 dark:text-slate-400 text-xs whitespace-nowrap">
                                        <span className="inline-flex items-center gap-1">
                                            <CreditCard className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                            <span>
                                                {payment.payment_method ||
                                                    'Cash'}
                                            </span>
                                        </span>
                                    </td>
                                    <td className="py-3 px-3.5 text-right font-bold text-slate-900 dark:text-white whitespace-nowrap text-xs sm:text-sm">
                                        {formatCurrency(payment.amount, 'PHP')}
                                    </td>
                                    <td className="py-3 px-3.5 text-center whitespace-nowrap">
                                        <StatusBadge
                                            status={
                                                payment.payment_status ||
                                                'completed'
                                            }
                                        />
                                    </td>
                                    <td className="py-3 px-3.5 text-center print:hidden whitespace-nowrap">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() =>
                                                onSelectReceipt(payment)
                                            }
                                            className="h-6 sm:h-7 px-2.5 text-[11px] sm:text-xs text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-700 hover:bg-blue-100 dark:hover:bg-blue-900/60 bg-blue-100/80 dark:bg-blue-950/50 inline-flex items-center gap-1 cursor-pointer font-semibold rounded-lg shadow-2xs transition-colors"
                                        >
                                            <Eye className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                                            <span>View OR</span>
                                        </Button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
