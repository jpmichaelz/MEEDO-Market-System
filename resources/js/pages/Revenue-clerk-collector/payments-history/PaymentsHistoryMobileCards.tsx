import { Eye, Receipt } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getPaymentStatusRowClasses } from '../payment-transaction/utils';
import type { Payment } from './types';
import { formatCurrency, formatDate, getStatusBadge } from './utils';

interface PaymentsHistoryMobileCardsProps {
    filteredPayments: Payment[];
    setSelectedPayment: (payment: Payment | null) => void;
}

export function PaymentsHistoryMobileCards({
    filteredPayments,
    setSelectedPayment,
}: PaymentsHistoryMobileCardsProps) {
    return (
        <div className="lg:hidden space-y-3">
            {filteredPayments.length === 0 ? (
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
                filteredPayments.map((payment) => (
                    <div
                        key={payment.id}
                        className={`rounded-lg border p-4 shadow-sm hover:shadow-md transition-all duration-200 ${getPaymentStatusRowClasses(payment.status)}`}
                    >
                        <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-2 min-w-0 flex-1">
                                <Avatar className="h-8 w-8 border border-gray-200 dark:border-gray-700 shrink-0">
                                    <AvatarFallback className="bg-blue-50 text-blue-700 text-xs font-bold dark:bg-blue-900/30 dark:text-blue-300">
                                        {payment.vendorName[0] || ''}
                                        {payment.vendorName.split(' ')[1]?.[0] || ''}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="min-w-0">
                                    <h3 className="font-semibold text-sm text-gray-900 dark:text-gray-100 truncate">
                                        {payment.vendorName}
                                    </h3>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                        Stall {payment.stallNumber || 'N/A'}
                                    </p>
                                </div>
                            </div>
                            <Badge
                                variant="outline"
                                className={`text-xs font-medium ${getStatusBadge(payment.status)}`}
                            >
                                {payment.status.charAt(0).toUpperCase() +
                                    payment.status.slice(1)}
                            </Badge>
                        </div>

                        <div className="flex items-center justify-between mb-3">
                            <div>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                                    Payment Date
                                </p>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                    {formatDate(payment.paymentDate)}
                                </p>
                            </div>
                            <div className="text-right">
                                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                                    Amount
                                </p>
                                <p className="text-sm font-bold text-gray-900 dark:text-gray-100">
                                    {formatCurrency(payment.amount)}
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

