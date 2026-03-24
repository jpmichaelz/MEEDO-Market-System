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
            <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm overflow-hidden">
                <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
                    <Table className="w-full">
                        <TableHeader className="bg-slate-50/50 dark:bg-slate-900/50 sticky top-0 z-10">
                            <TableRow className="hover:bg-transparent">
                                <TableHead className="min-w-[180px] text-[10px] uppercase tracking-wider font-semibold py-2 px-3">
                                    Vendor Name
                                </TableHead>
                                <TableHead className="min-w-[100px] text-[10px] uppercase tracking-wider font-semibold py-2 px-3">
                                    Stall
                                </TableHead>
                                <TableHead className="min-w-[150px] text-[10px] uppercase tracking-wider font-semibold py-2 px-3">
                                    Establishment
                                </TableHead>
                                <TableHead className="min-w-[120px] text-[10px] text-center uppercase tracking-wider font-semibold py-2 px-3">
                                    Amount
                                </TableHead>
                                <TableHead className="min-w-[100px] text-center text-[10px] uppercase tracking-wider font-semibold py-2 px-3">
                                    Status
                                </TableHead>
                                <TableHead className="text-center pr-3 min-w-[120px] text-[10px] uppercase tracking-wider font-semibold py-2 px-3">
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
                                        <div className="flex flex-col items-center justify-center py-6 opacity-60">
                                            <div className="bg-slate-100 dark:bg-slate-800 p-3 rounded-full mb-2">
                                                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-emerald-600 dark:border-emerald-400"></div>
                                            </div>
                                            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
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
                                        <div className="flex flex-col items-center justify-center py-6 opacity-60">
                                            <div className="bg-slate-100 dark:bg-slate-800 p-3 rounded-full mb-2">
                                                <div className="text-slate-400 dark:text-slate-600 text-2xl">
                                                    💳
                                                </div>
                                            </div>
                                            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                                                No payments found
                                            </p>
                                            <p className="text-xs text-muted-foreground">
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
                                        className="group transition-colors hover:bg-slate-50/50 dark:hover:bg-slate-900/40"
                                    >
                                        <TableCell className="py-2 px-3">
                                            <div className="flex items-center gap-2">
                                                <Avatar className="h-6 w-6 border border-slate-200 dark:border-slate-800">
                                                    <AvatarFallback className="bg-blue-50 text-blue-700 text-[8px] font-bold dark:bg-blue-900/30 dark:text-blue-300">
                                                        {payment
                                                            .vendorName[0] ||
                                                            ''}
                                                        {payment.vendorName.split(
                                                            ' ',
                                                        )[1]?.[0] || ''}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <span className="font-semibold text-xs text-slate-900 dark:text-slate-100 tracking-tight">
                                                    {payment.vendorName}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-2 px-3">
                                            <span className="text-xs font-medium text-slate-900 dark:text-slate-100">
                                                {payment.stallNumber}
                                            </span>
                                        </TableCell>
                                        <TableCell className="py-2 px-3">
                                            <span className="text-xs text-slate-600 dark:text-slate-400">
                                                {payment.stallEstablishment}
                                            </span>
                                        </TableCell>
                                        <TableCell className="py-2 px-3 text-center">
                                            <div className="flex items-center justify-center gap-1">
                                                <PhilippinePeso className="h-3 w-3 text-slate-400" />
                                                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                                                    {formatCurrency(
                                                        payment.amount,
                                                        'PHP',
                                                    )}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-2 px-3 text-center">
                                            <div className="flex items-center justify-center gap-1">
                                                {payment.status ===
                                                'completed' ? (
                                                    <>
                                                        <CheckCircle className="h-3 w-3 text-emerald-500" />
                                                        <span className="text-xs font-medium text-emerald-600">
                                                            Full Paid
                                                        </span>
                                                    </>
                                                ) : payment.status ===
                                                  'partial' ? (
                                                    <>
                                                        <Clock className="h-3 w-3 text-amber-500" />
                                                        <span className="text-xs font-medium text-amber-600">
                                                            Partial Pay
                                                        </span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <Clock className="h-3 w-3 text-red-500" />
                                                        <span className="text-xs font-medium text-red-600">
                                                            Pending
                                                        </span>
                                                    </>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-2 px-3 text-center pr-3">
                                            <div className="flex items-center justify-center gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-6 w-6 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950 cursor-pointer"
                                                    onClick={() =>
                                                        handleProcessPayment(
                                                            payment,
                                                        )
                                                    }
                                                    title="Process Payment"
                                                >
                                                    <PhilippinePesoIcon className="h-3 w-3 text-emerald-700" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-6 w-6 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950 cursor-pointer"
                                                    onClick={() =>
                                                        setSelectedPayment(
                                                            payment,
                                                        )
                                                    }
                                                    title="View Details"
                                                >
                                                    <Eye className="h-3 w-3 text-blue-600" />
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
