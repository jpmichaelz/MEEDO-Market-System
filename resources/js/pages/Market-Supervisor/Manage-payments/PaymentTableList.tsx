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
import { CheckCircle, Clock, Eye, PhilippinePeso } from 'lucide-react';
import { useState } from 'react';
import type { Payment } from './payment_types';
import { formatCurrency } from './utils';
import ViewModal from './View';

interface PaymentTableListProps {
    payments: Payment[];
    loading?: boolean;
}

export default function PaymentTableList({
    payments,
    loading = false,
}: PaymentTableListProps) {
    const [selectedPayment, setSelectedPayment] = useState<Payment | null>(
        null,
    );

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
                                                        {
                                                            payment.rental
                                                                .vendor
                                                                .first_name[0]
                                                        }
                                                        {
                                                            payment.rental
                                                                .vendor
                                                                .last_name[0]
                                                        }
                                                    </AvatarFallback>
                                                </Avatar>
                                                <span className="font-semibold text-xs text-slate-900 dark:text-slate-100 tracking-tight">
                                                    {
                                                        payment.rental.vendor
                                                            .first_name
                                                    }{' '}
                                                    {
                                                        payment.rental.vendor
                                                            .last_name
                                                    }
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-2 px-3">
                                            <span className="text-xs font-medium text-slate-900 dark:text-slate-100">
                                                {
                                                    payment.rental.stall
                                                        .stall_number
                                                }
                                            </span>
                                        </TableCell>
                                        <TableCell className="py-2 px-3">
                                            <span className="text-xs text-slate-600 dark:text-slate-400">
                                                {
                                                    payment.rental.stall
                                                        .establishment
                                                }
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
                                                {payment.rental
                                                    .payment_status ===
                                                'paid' ? (
                                                    <>
                                                        <CheckCircle className="h-3 w-3 text-emerald-500" />
                                                        <span className="text-xs font-medium text-emerald-600">
                                                            Full Paid
                                                        </span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <Clock className="h-3 w-3 text-amber-500" />
                                                        <span className="text-xs font-medium text-amber-600">
                                                            Partial Pay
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
                                                    className="h-6 w-6 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950 cursor-pointer"
                                                    onClick={() =>
                                                        setSelectedPayment(
                                                            payment,
                                                        )
                                                    }
                                                >
                                                    <Eye className="h-3 w-3" />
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
            <ViewModal
                selectedPayment={selectedPayment}
                setSelectedPayment={setSelectedPayment}
            />
        </>
    );
}
