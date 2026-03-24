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
import { Download, Eye, Receipt } from 'lucide-react';
import type { Payment } from './payment_types';
import {
    formatCurrency,
    formatDate,
    getPaymentTypeBadge,
    getStatusBadge,
    handleDownloadReceipt,
    handleViewReceipt,
} from './utils';

interface PaymentsHistoryTableProps {
    filteredPayments: Payment[];
}

export default function PaymentsHistoryTable({
    filteredPayments,
}: PaymentsHistoryTableProps) {
    return (
        <div className="overflow-x-auto">
            <Table>
                <TableHeader>
                    <TableRow className="border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50 transition-colors duration-300">
                        <TableHead className="font-semibold text-slate-700 dark:text-slate-300">
                            Reference
                        </TableHead>
                        <TableHead className="font-semibold text-slate-700 dark:text-slate-300">
                            Vendor
                        </TableHead>
                        <TableHead className="font-semibold text-slate-700 dark:text-slate-300">
                            Type
                        </TableHead>
                        <TableHead className="font-semibold text-slate-700 dark:text-slate-300">
                            Stall
                        </TableHead>
                        <TableHead className="font-semibold text-slate-700 dark:text-slate-300 text-right">
                            Amount (₱)
                        </TableHead>
                        <TableHead className="font-semibold text-slate-700 dark:text-slate-300">
                            Status
                        </TableHead>
                        <TableHead className="font-semibold text-slate-700 dark:text-slate-300">
                            Payment Date
                        </TableHead>
                        <TableHead className="font-semibold text-slate-700 dark:text-slate-300">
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
                                        Try adjusting your search or filter
                                        criteria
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
                                            {payment.referenceNumber}
                                        </span>
                                        <span className="text-xs text-slate-500 dark:text-slate-400">
                                            ID: {payment.id}
                                        </span>
                                    </div>
                                </TableCell>
                                <TableCell>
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
                                <TableCell>
                                    <Badge
                                        variant="outline"
                                        className={`text-xs font-medium ${getPaymentTypeBadge(
                                            payment.paymentType,
                                        )}`}
                                    >
                                        {payment.paymentType === 'rental'
                                            ? 'Rental'
                                            : 'Water Billing'}
                                    </Badge>
                                </TableCell>
                                <TableCell className="font-medium">
                                    {payment.stallNumber || 'N/A'}
                                </TableCell>
                                <TableCell className="text-right font-medium">
                                    {formatCurrency(payment.amount)}
                                </TableCell>
                                <TableCell>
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
                                <TableCell>
                                    {formatDate(payment.paymentDate)}
                                </TableCell>
                                <TableCell>
                                    {formatDate(payment.dueDate)}
                                </TableCell>
                                <TableCell>
                                    <div className="flex items-center justify-end gap-1">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() =>
                                                handleViewReceipt(payment)
                                            }
                                            disabled={!payment.receiptUrl}
                                            className="h-8 w-8 p-0 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors duration-200"
                                        >
                                            <Eye className="h-4 w-4" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() =>
                                                handleDownloadReceipt(payment)
                                            }
                                            disabled={!payment.receiptUrl}
                                            className="h-8 w-8 p-0 hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors duration-200"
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
    );
}
