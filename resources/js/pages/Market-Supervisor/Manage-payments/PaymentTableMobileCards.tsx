import { CheckCircle, Clock, Eye, PhilippinePeso, Receipt } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { getPaymentStatusRowClasses } from '@/consts/color';
import type { Payment } from './payment_types';
import { formatCurrency } from './utils';

interface PaymentTableMobileCardsProps {
    payments: Payment[];
    loading?: boolean;
    setSelectedPayment: (payment: Payment | null) => void;
}

export function PaymentTableMobileCards({
    payments,
    loading = false,
    setSelectedPayment,
}: PaymentTableMobileCardsProps) {
    return (
        <div className="lg:hidden space-y-3">
            {loading ? (
                <div className="rounded-lg border p-4 shadow-sm">
                    <div className="animate-pulse space-y-3">
                        <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-full bg-slate-200 dark:bg-slate-700" />
                            <div className="h-4 w-40 rounded bg-slate-200 dark:bg-slate-700" />
                        </div>
                        <div className="h-3 w-56 rounded bg-slate-200 dark:bg-slate-700" />
                        <div className="h-3 w-44 rounded bg-slate-200 dark:bg-slate-700" />
                        <div className="h-9 w-full rounded bg-slate-200 dark:bg-slate-700" />
                    </div>
                </div>
            ) : payments.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 opacity-60">
                    <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-full mb-3">
                        <Receipt className="h-6 w-6 text-gray-400" />
                    </div>
                    <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                        No payments found
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        Try adjusting your search or filter criteria
                    </p>
                </div>
            ) : (
                payments.map((payment) => (
                    <div
                        key={payment.id}
                        className={`rounded-lg border p-4 shadow-sm hover:shadow-md transition-all duration-200 ${getPaymentStatusRowClasses(payment.rental.payment_status)}`}
                    >
                        <div className="flex items-start justify-between gap-3 mb-3">
                            <div className="flex items-center gap-2 min-w-0 flex-1">
                                <Avatar className="h-8 w-8 border border-gray-200 dark:border-gray-700 shrink-0">
                                    <AvatarFallback className="bg-blue-50 text-blue-700 text-xs font-bold dark:bg-blue-900/30 dark:text-blue-300">
                                        {payment.rental.vendor.first_name?.[0] ??
                                            ''}
                                        {payment.rental.vendor.last_name?.[0] ??
                                            ''}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="min-w-0">
                                    <h3 className="font-semibold text-sm text-gray-900 dark:text-gray-100 truncate">
                                        {payment.rental.vendor.first_name}{' '}
                                        {payment.rental.vendor.last_name}
                                    </h3>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                        Stall {payment.rental.stall.stall_number}
                                        {payment.rental.stall.establishment?.name
                                            ? ` • ${payment.rental.stall.establishment.name}`
                                            : ''}
                                    </p>
                                </div>
                            </div>

                            <div className="shrink-0">
                                {payment.rental.payment_status === 'paid' ? (
                                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
                                        <CheckCircle className="h-3.5 w-3.5 text-emerald-500" />
                                        Full Paid
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-600">
                                        <Clock className="h-3.5 w-3.5 text-amber-500" />
                                        Partial Pay
                                    </span>
                                )}
                            </div>
                        </div>

                        <div className="flex items-center justify-between mb-3">
                            <div>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                                    Amount
                                </p>
                                <p className="text-sm font-bold text-gray-900 dark:text-gray-100 inline-flex items-center gap-1">
                                    <PhilippinePeso className="h-4 w-4 text-slate-400" />
                                    {formatCurrency(payment.amount, 'PHP')}
                                </p>
                            </div>
                            <div className="text-right">
                                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                                    Stall
                                </p>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                    {payment.rental.stall.stall_number}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center justify-end pt-3 border-t border-gray-100 dark:border-gray-700">
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setSelectedPayment(payment)}
                                className="h-8 px-3 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950 transition-colors"
                            >
                                <Eye className="h-4 w-4 mr-1" />
                                View
                            </Button>
                        </div>
                    </div>
                ))
            )}
        </div>
    );
}

