import {
    CheckCircle,
    Clock,
    Eye,
    PhilippinePeso,
    PhilippinePesoIcon,
} from 'lucide-react';
import { useState } from 'react';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import type { Payment } from './payment_types';
import ProcessPaymentModal from './ProcessPaymentModal';
import { formatCurrency } from './utils';
import ViewModal from './View';

interface PaymentTransactionListProps {
    payments: Payment[];
    loading?: boolean;
}

export default function PaymentTransactionList({
    payments,
    loading = false,
}: PaymentTransactionListProps) {
    const [selectedPayment, setSelectedPayment] = useState<Payment | null>(
        null,
    );
    const [processPaymentModalOpen, setProcessPaymentModalOpen] =
        useState(false);
    const [paymentToProcess, setPaymentToProcess] = useState<Payment | null>(
        null,
    );

    const handleProcessPayment = (payment: Payment) => {
        setPaymentToProcess(payment);
        setProcessPaymentModalOpen(true);
    };

    const handleProcessPaymentSubmit = async (data: any) => {
        try {
            // TODO: Implement API call to process payment
            console.log('Processing payment:', data);

            // Close modal and reset state
            setProcessPaymentModalOpen(false);
            setPaymentToProcess(null);

            // TODO: Refresh payment list or update UI
            // You might want to call a refresh function or update the local state
        } catch (error) {
            console.error('Error processing payment:', error);
        }
    };

    return (
        <>
            <div className="rounded-b-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-lg overflow-hidden">
                <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
                    <Table className="w-full">
                        <TableHeader className="bg-gray-50 dark:bg-gray-900/50 sticky top-0 z-10">
                            <TableRow className="hover:bg-transparent">
                                <TableHead className="min-w-[180px] text-xs font-semibold text-gray-700 dark:text-gray-300 py-3 px-4">
                                    Vendor Name
                                </TableHead>
                                <TableHead className="min-w-[100px] text-xs font-semibold text-gray-700 dark:text-gray-300 py-3 px-4">
                                    Stall
                                </TableHead>
                                <TableHead className="min-w-[150px] text-xs font-semibold text-gray-700 dark:text-gray-300 py-3 px-4">
                                    Establishment
                                </TableHead>
                                <TableHead className="min-w-[120px] text-xs font-semibold text-gray-700 dark:text-gray-300 text-center py-3 px-4">
                                    Amount
                                </TableHead>
                                <TableHead className="min-w-[100px] text-xs font-semibold text-gray-700 dark:text-gray-300 text-center py-3 px-4">
                                    Status
                                </TableHead>
                                <TableHead className="text-center pr-4 min-w-[120px] text-xs font-semibold text-gray-700 dark:text-gray-300 py-3 px-4">
                                    Actions
                                </TableHead>
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={6}
                                        className="h-32 text-center"
                                    >
                                        <div className="flex flex-col items-center justify-center py-8 opacity-60">
                                            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-full mb-3">
                                                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 dark:border-blue-400"></div>
                                            </div>
                                            <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                                                Loading...
                                            </p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : payments.length === 0 ? (
                                <TableRow>
                                    <TableCell
                                        colSpan={6}
                                        className="h-32 text-center"
                                    >
                                        <div className="flex flex-col items-center justify-center py-8 opacity-60">
                                            <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-full mb-3">
                                                <div className="text-gray-400 dark:text-gray-600 text-2xl">
                                                    💳
                                                </div>
                                            </div>
                                            <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                                                No payments found
                                            </p>
                                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                                Try adjusting your search or
                                                filters.
                                            </p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                payments.map((payment) => (
                                    <TableRow
                                        key={payment.id}
                                        className="group transition-colors duration-200 hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer"
                                    >
                                        <TableCell className="py-3 px-4">
                                            <div className="flex items-center gap-3">
                                                <Avatar className="h-8 w-8 border border-gray-200 dark:border-gray-700">
                                                    <AvatarFallback className="bg-blue-50 text-blue-700 text-xs font-bold dark:bg-blue-900/30 dark:text-blue-300">
                                                        {payment
                                                            .vendorName[0] ||
                                                            ''}
                                                        {payment.vendorName.split(
                                                            ' ',
                                                        )[1]?.[0] || ''}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <span className="font-semibold text-sm text-gray-900 dark:text-gray-100">
                                                    {payment.vendorName}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-3 px-4">
                                            <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                                {payment.stallNumber}
                                            </span>
                                        </TableCell>
                                        <TableCell className="py-3 px-4">
                                            <span className="text-sm text-gray-600 dark:text-gray-400">
                                                {payment.stallEstablishment}
                                            </span>
                                        </TableCell>
                                        <TableCell className="py-3 px-4 text-center">
                                            <div className="flex items-center justify-center gap-2">
                                                <PhilippinePeso className="h-4 w-4 text-gray-400" />
                                                <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                                                    {formatCurrency(
                                                        payment.amount,
                                                        'PHP',
                                                    )}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-3 px-4 text-center">
                                            <div className="flex items-center justify-center gap-2">
                                                {payment.status ===
                                                'completed' ? (
                                                    <>
                                                        <CheckCircle className="h-4 w-4 text-blue-500" />
                                                        <span className="text-sm font-medium text-blue-600">
                                                            Full Paid
                                                        </span>
                                                    </>
                                                ) : payment.status ===
                                                  'partial' ? (
                                                    <>
                                                        <Clock className="h-4 w-4 text-yellow-500" />
                                                        <span className="text-sm font-medium text-yellow-600">
                                                            Partial Pay
                                                        </span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <Clock className="h-4 w-4 text-red-500" />
                                                        <span className="text-sm font-medium text-red-600">
                                                            Pending
                                                        </span>
                                                    </>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-3 px-4 text-center pr-4">
                                            <div className="flex items-center justify-center gap-2">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950 cursor-pointer transition-colors"
                                                    onClick={() =>
                                                        handleProcessPayment(
                                                            payment,
                                                        )
                                                    }
                                                    title="Process Payment"
                                                >
                                                    <PhilippinePesoIcon className="h-4 w-4 text-blue-600" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 hover:text-green-600 hover:bg-green-50 dark:hover:bg-green-950 cursor-pointer transition-colors"
                                                    onClick={() =>
                                                        setSelectedPayment(
                                                            payment,
                                                        )
                                                    }
                                                    title="View Details"
                                                >
                                                    <Eye className="h-4 w-4 text-green-600" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>

            {selectedPayment && (
                <ViewModal
                    payment={selectedPayment}
                    isOpen={!!selectedPayment}
                    onClose={() => setSelectedPayment(null)}
                />
            )}

            <ProcessPaymentModal
                isOpen={processPaymentModalOpen}
                onClose={() => {
                    setProcessPaymentModalOpen(false);
                    setPaymentToProcess(null);
                }}
                onSubmit={handleProcessPaymentSubmit}
                payment={paymentToProcess}
            />
        </>
    );
}
