import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Eye, RotateCcw, Trash2 } from 'lucide-react';
import type { Payment } from './payment_types';
import {
    formatCurrency,
    formatFilipinoTime,
    getPaymentStatusBadgeVariant,
    getPaymentStatusDisplay,
} from './utils';

interface PaymentTableListProps {
    payments: Payment[];
    loading: boolean;
    handleViewPayment: (payment: Payment) => void;
    handleMarkAsCompleted: (payment: Payment, checked: boolean) => void;
    handleRefundPayment: (payment: Payment) => void;
    handleDeletePayment: (payment: Payment, event?: React.MouseEvent) => void;
}

export default function PaymentTableList({
    payments,
    loading,
    handleViewPayment,
    handleMarkAsCompleted,
    handleRefundPayment,
    handleDeletePayment,
}: PaymentTableListProps) {
    return (
        <div className="overflow-x-auto">
            <Table className="table-fixed w-full">
                <TableHeader>
                    <TableRow className="bg-slate-50/80 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 backdrop-blur-sm transition-colors duration-300">
                        <TableHead className="w-[70px] font-bold text-slate-600 dark:text-slate-300 text-[11px] uppercase tracking-wider py-3 px-4 transition-colors duration-300">
                            #Id
                        </TableHead>
                        <TableHead className="min-w-[160px] font-bold text-slate-600 dark:text-slate-300 text-[11px] uppercase tracking-wider py-3 transition-colors duration-300">
                            Vendor
                        </TableHead>
                        <TableHead className="min-w-[180px] font-bold text-slate-600 dark:text-slate-300 text-[11px] uppercase tracking-wider py-3 transition-colors duration-300">
                            Description
                        </TableHead>
                        <TableHead className="w-[110px] font-bold text-slate-600 dark:text-slate-300 text-[11px] uppercase tracking-wider py-3 text-right transition-colors duration-300">
                            Amount
                        </TableHead>
                        <TableHead className="w-[100px] font-bold text-slate-600 dark:text-slate-300 text-[11px] uppercase tracking-wider py-3 transition-colors duration-300">
                            Method
                        </TableHead>
                        <TableHead className="w-[100px] text-center font-bold text-slate-600 dark:text-slate-300 text-[11px] uppercase tracking-wider py-3 transition-colors duration-300">
                            Status
                        </TableHead>
                        <TableHead className="w-[100px] text-center font-bold text-slate-600 dark:text-slate-300 text-[11px] uppercase tracking-wider py-3 transition-colors duration-300">
                            Completed
                        </TableHead>
                        <TableHead className="w-[140px] font-bold text-slate-600 dark:text-slate-300 text-[11px] uppercase tracking-wider py-3 transition-colors duration-300">
                            Paid At
                        </TableHead>
                        <TableHead className="text-right font-bold text-slate-600 dark:text-slate-300 text-[11px] uppercase tracking-wider py-3 pr-6 w-[120px] transition-colors duration-300">
                            Actions
                        </TableHead>
                    </TableRow>
                </TableHeader>

                <TableBody>
                    {loading ? (
                        <TableRow>
                            <TableCell
                                colSpan={9}
                                className="h-32 text-center text-slate-500 dark:text-slate-400 transition-colors duration-300"
                            >
                                <div className="flex flex-col items-center justify-center space-y-2">
                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-emerald-600 dark:border-emerald-400"></div>
                                    <span className="text-sm">Loading...</span>
                                </div>
                            </TableCell>
                        </TableRow>
                    ) : payments.length === 0 ? (
                        <TableRow>
                            <TableCell
                                colSpan={9}
                                className="h-32 text-center text-slate-500 dark:text-slate-400 transition-colors duration-300"
                            >
                                <div className="flex flex-col items-center justify-center space-y-1">
                                    <div className="text-slate-400 dark:text-slate-600 text-2xl">
                                        💳
                                    </div>
                                    <span className="text-slate-600 dark:text-slate-300 font-medium text-sm transition-colors duration-300">
                                        No payments found
                                    </span>
                                    <span className="text-slate-400 dark:text-slate-500 text-xs transition-colors duration-300">
                                        Try adjusting filters
                                    </span>
                                </div>
                            </TableCell>
                        </TableRow>
                    ) : (
                        payments.map((payment) => (
                            <TableRow
                                key={payment.id}
                                className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800 transition-colors duration-300"
                            >
                                <TableCell className="font-medium text-slate-600 dark:text-slate-400 text-xs py-2 transition-colors duration-300">
                                    #{payment.reference_number}
                                </TableCell>
                                <TableCell
                                    className="font-medium text-slate-900 dark:text-slate-100 text-sm py-2 truncate transition-colors duration-300"
                                    title={`${payment.vendor?.first_name} ${payment.vendor?.last_name || ''}`}
                                >
                                    <div className="truncate">
                                        {payment.vendor?.first_name}{' '}
                                        {payment.vendor?.last_name || '—'}
                                    </div>
                                </TableCell>
                                <TableCell className="text-slate-600 dark:text-slate-400 text-sm py-2 truncate transition-colors duration-300">
                                    <div className="truncate">
                                        {payment.description || '—'}
                                    </div>
                                </TableCell>
                                <TableCell className="text-right text-sm font-medium py-2 transition-colors duration-300">
                                    {formatCurrency(payment.amount, 'PHP')}
                                </TableCell>
                                <TableCell className="text-xs py-2">
                                    <Badge
                                        variant="outline"
                                        className="text-[10px]"
                                    >
                                        {payment.payment_method?.toUpperCase() ||
                                            '—'}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-center py-2">
                                    <Badge
                                        variant={getPaymentStatusBadgeVariant(
                                            payment.status,
                                        )}
                                        className="text-[10px] font-medium px-1.5 py-0"
                                    >
                                        {getPaymentStatusDisplay(
                                            payment.status,
                                        )}
                                    </Badge>
                                </TableCell>
                                {/* COMPLETED TOGGLE */}
                                <TableCell className="px-6 py-4 text-center">
                                    <div className="flex flex-col items-center gap-2">
                                        <Switch
                                            checked={
                                                payment.status === 'completed'
                                            }
                                            onCheckedChange={(checked) =>
                                                handleMarkAsCompleted(
                                                    payment,
                                                    checked,
                                                )
                                            }
                                            className="data-[state=checked]:bg-emerald-500 data-[state=unchecked]:bg-slate-700"
                                        />
                                        <span
                                            className={`text-xs font-medium transition-colors ${
                                                payment.status === 'completed'
                                                    ? 'text-emerald-400'
                                                    : 'text-amber-400'
                                            }`}
                                        >
                                            {payment.status === 'completed'
                                                ? 'Yes'
                                                : 'No'}
                                        </span>
                                    </div>
                                </TableCell>
                                <TableCell className="text-slate-500 dark:text-slate-400 text-xs py-2 transition-colors duration-300">
                                    {payment.paid_at
                                        ? formatFilipinoTime(payment.paid_at)
                                        : '—'}
                                </TableCell>
                                <TableCell className="text-center py-2">
                                    <div className="flex items-center justify-center gap-1">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="h-6 w-6 p-0 text-slate-600 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 transition-colors duration-300"
                                            onClick={() =>
                                                handleViewPayment(payment)
                                            }
                                        >
                                            <Eye size={12} />
                                        </Button>
                                        {payment.status !== 'completed' &&
                                            payment.status !== 'refunded' && (
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-6 w-6 p-0 text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 transition-colors duration-300"
                                                    onClick={() =>
                                                        handleRefundPayment(
                                                            payment,
                                                        )
                                                    }
                                                >
                                                    <RotateCcw size={12} />
                                                </Button>
                                            )}
                                        <button
                                            type="button"
                                            className="h-6 w-6 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-md flex items-center justify-center transition-colors duration-300"
                                            onClick={(e) =>
                                                handleDeletePayment(payment, e)
                                            }
                                        >
                                            <Trash2 size={12} />
                                        </button>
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
