import { Download, Eye, Receipt } from 'lucide-react';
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
import type { Payment } from './payment_types';
import {
    formatCurrency,
    formatDate,
    getStatusBadge,
    handleDownloadReceipt,
} from './utils';

interface PaymentsHistoryTableProps {
    filteredPayments: Payment[];
    selectedPayment: Payment | null;
    setSelectedPayment: (payment: Payment | null) => void;
}

export default function PaymentsHistoryTable({
    filteredPayments,
    selectedPayment,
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
                            className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 shadow-sm hover:shadow-md transition-shadow duration-200"
                        >
                            {/* Header with reference and status */}
                            <div className="flex items-start justify-between mb-3">
                                <div className="min-w-0 flex-1">
                                    <h3 className="font-semibold text-sm text-gray-900 dark:text-gray-100 truncate">
                                        {payment.referenceNumber}
                                    </h3>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                        ID: {payment.id}
                                    </p>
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

                            {/* Vendor info */}
                            <div className="mb-3">
                                <p className="font-medium text-sm text-gray-900 dark:text-gray-100">
                                    {payment.vendorName}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                    {payment.vendorEmail}
                                </p>
                            </div>

                            {/* Payment details grid */}
                            <div className="grid grid-cols-2 gap-3 mb-3">
                                <div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                                        Stall
                                    </p>
                                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                        {payment.stallNumber || 'N/A'}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                                        Amount
                                    </p>
                                    <p className="text-sm font-bold text-gray-900 dark:text-gray-100">
                                        {formatCurrency(payment.amount)}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                                        Payment Date
                                    </p>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">
                                        {formatDate(payment.paymentDate)}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                                        Due Date
                                    </p>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">
                                        {formatDate(payment.dueDate || '')}
                                    </p>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100 dark:border-gray-700">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setSelectedPayment(payment)}
                                    className="h-8 px-3 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950 transition-colors"
                                >
                                    <Eye className="h-4 w-4 mr-1" />
                                    View
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() =>
                                        handleDownloadReceipt(payment)
                                    }
                                    disabled={!payment.receiptUrl}
                                    className="h-8 px-3 hover:text-green-600 hover:bg-green-50 dark:hover:bg-green-950 transition-colors"
                                >
                                    <Download className="h-4 w-4 mr-1" />
                                    Receipt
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
                        <Table className="m-0 min-w-[800px]">
                            <TableHeader>
                                <TableRow className="border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 transition-colors duration-300">
                                    <TableHead className="font-semibold text-slate-700 dark:text-slate-300 text-xs sm:text-sm px-2 sm:px-4">
                                        Reference
                                    </TableHead>
                                    <TableHead className="font-semibold text-slate-700 dark:text-slate-300 text-xs sm:text-sm px-2 sm:px-4">
                                        Vendor
                                    </TableHead>
                                    <TableHead className="font-semibold text-slate-700 dark:text-slate-300 text-xs sm:text-sm px-2 sm:px-4">
                                        Stall
                                    </TableHead>
                                    <TableHead className="font-semibold text-slate-700 dark:text-slate-300 text-right">
                                        Amount (₱)
                                    </TableHead>
                                    <TableHead className="font-semibold text-slate-700 dark:text-slate-300 text-xs sm:text-sm px-2 sm:px-4">
                                        Status
                                    </TableHead>
                                    <TableHead className="font-semibold text-slate-700 dark:text-slate-300 text-xs sm:text-sm px-2 sm:px-4">
                                        Payment Date
                                    </TableHead>
                                    <TableHead className="font-semibold text-slate-700 dark:text-slate-300 text-xs sm:text-sm px-2 sm:px-4">
                                        Due Date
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
                                            colSpan={9}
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
                                            className="border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors duration-200"
                                        >
                                            <TableCell className="font-medium">
                                                <div className="flex flex-col">
                                                    <span className="text-sm font-mono">
                                                        {
                                                            payment.referenceNumber
                                                        }
                                                    </span>
                                                    <span className="text-xs text-slate-500 dark:text-slate-400">
                                                        ID: {payment.id}
                                                    </span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="px-2 sm:px-4">
                                                <div className="flex flex-col">
                                                    <span className="font-medium text-sm">
                                                        {payment.vendorName}
                                                    </span>
                                                    <span className="text-xs text-slate-500 dark:text-slate-400">
                                                        {payment.vendorEmail}
                                                    </span>
                                                    <span className="text-xs text-slate-400 dark:text-slate-500">
                                                        {payment.vendorId}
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
                                                {formatDate(
                                                    payment.dueDate || '',
                                                )}
                                            </TableCell>
                                            <TableCell className="px-2 sm:px-4">
                                                <div className="flex items-center justify-end gap-1 sm:gap-2">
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
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() =>
                                                            handleDownloadReceipt(
                                                                payment,
                                                            )
                                                        }
                                                        disabled={
                                                            !payment.receiptUrl
                                                        }
                                                        className="hover:text-green-700 hover:scale-110 transition-all duration-200 cursor-pointer text-green-600"
                                                    >
                                                        <Download className="h-4 w-4" />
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
