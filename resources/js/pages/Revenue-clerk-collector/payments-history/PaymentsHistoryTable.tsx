import { Eye, Receipt } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { getPaymentStatusRowClasses } from '../payment-transaction/utils';
import { PaymentsHistoryMobileCards } from './PaymentsHistoryMobileCards';
import type { Payment } from './types';
import { formatCurrency, formatDate, getStatusBadge } from './utils';

interface PaymentsHistoryTableProps {
    filteredPayments: Payment[];
    setSelectedPayment: (payment: Payment | null) => void;
}

export default function PaymentsHistoryTable({
    filteredPayments,
    setSelectedPayment,
}: PaymentsHistoryTableProps) {
    return (
        <>
            {/* Mobile Card View - Shows on small screens */}
            <PaymentsHistoryMobileCards
                filteredPayments={filteredPayments}
                setSelectedPayment={setSelectedPayment}
            />

            {/* Desktop Table View - Hidden on mobile */}
            <div className="hidden lg:block">
                <div className="rounded-b-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-lg overflow-hidden p-0">
                    <div className="overflow-x-auto max-h-[600px] overflow-y-auto p-0">
                        <Table className="m-0">
                            <TableHeader>
                                <TableRow className="border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 transition-colors duration-300">
                                    <TableHead className="font-semibold text-slate-700 dark:text-slate-300 text-xs sm:text-sm px-2 sm:px-4">
                                        Vendor
                                    </TableHead>
                                    <TableHead className="font-semibold text-slate-700 dark:text-slate-300 text-xs sm:text-sm px-2 sm:px-4">
                                        Stall
                                    </TableHead>
                                    <TableHead className="font-semibold text-slate-700 dark:text-slate-300 text-right">
                                        Amount
                                    </TableHead>
                                    <TableHead className="font-semibold text-slate-700 dark:text-slate-300 text-xs sm:text-sm px-2 sm:px-4">
                                        Status
                                    </TableHead>
                                    <TableHead className="font-semibold text-slate-700 dark:text-slate-300 text-xs sm:text-sm px-2 sm:px-4">
                                        Payment Date
                                    </TableHead>
                                    <TableHead className="font-semibold text-slate-700 dark:text-slate-300 text-right">
                                        Actions
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredPayments.length === 0 ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={6}
                                            className="text-center py-12 text-slate-500 dark:text-slate-400"
                                        >
                                            <div className="flex flex-col items-center gap-2">
                                                <Receipt className="h-12 w-12 text-slate-300 dark:text-slate-600" />
                                                <p className="text-lg font-medium">
                                                    No payments found
                                                </p>
                                                <p className="text-sm">
                                                    Try adjusting your search or
                                                    filter criteria
                                                </p>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredPayments.map((payment) => (
                                        <TableRow
                                            key={payment.id}
                                            className={`group transition-colors duration-200 cursor-pointer ${getPaymentStatusRowClasses(payment.status)}`}
                                        >
                                            <TableCell className="px-2 sm:px-4">
                                                <div className="flex items-center gap-2 sm:gap-3">
                                                    <Avatar className="h-6 w-6 sm:h-8 sm:w-8 border border-gray-200 dark:border-gray-700">
                                                        <AvatarFallback className="bg-blue-50 text-blue-700 text-[10px] sm:text-xs font-bold dark:bg-blue-900/30 dark:text-blue-300">
                                                            {payment
                                                                .vendorName[0] ||
                                                                ''}
                                                            {payment.vendorName.split(
                                                                ' ',
                                                            )[1]?.[0] || ''}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                    <span className="font-semibold text-xs sm:text-sm text-gray-900 dark:text-gray-100 truncate">
                                                        {payment.vendorName}
                                                    </span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="font-medium">
                                                {payment.stallNumber || 'N/A'}
                                            </TableCell>
                                            <TableCell className="text-right font-medium px-2 sm:px-4">
                                                {formatCurrency(payment.amount)}
                                            </TableCell>
                                            <TableCell className="px-2 sm:px-4">
                                                <Badge
                                                    variant="outline"
                                                    className={`text-xs font-medium ${getStatusBadge(
                                                        payment.status,
                                                    )}`}
                                                >
                                                    {payment.status
                                                        .charAt(0)
                                                        .toUpperCase() +
                                                        payment.status.slice(1)}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="px-2 sm:px-4">
                                                {formatDate(
                                                    payment.paymentDate,
                                                )}
                                            </TableCell>
                                            <TableCell className="px-2 sm:px-4">
                                                <div className="flex items-center justify-end">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() =>
                                                            setSelectedPayment(
                                                                payment,
                                                            )
                                                        }
                                                        className="hover:scale-110 transition-all duration-200 cursor-pointer text-blue-600 hover:text-blue-700"
                                                    >
                                                        <Eye className="h-4 w-4 transition-transform duration-200 hover:text-blue-700" />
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
            </div>
        </>
    );
}
