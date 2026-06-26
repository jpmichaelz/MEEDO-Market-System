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
import { Eye, Receipt } from 'lucide-react';
import { getPaymentStatusRowClasses } from '../payment-transaction/utils';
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
                                            {payment.vendorName.split(
                                                ' ',
                                            )[1]?.[0] || ''}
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
                                    className={`text-xs font-medium ${getStatusBadge(
                                        payment.status,
                                    )}`}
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
