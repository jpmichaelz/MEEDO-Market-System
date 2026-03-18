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
import { Edit, Eye, MoreHorizontal, Store, Trash2 } from 'lucide-react';

interface Payment {
    id: number;
    referenceNumber: string;
    vendorId: string;
    vendorName: string;
    vendorEmail: string;
    paymentType: 'rental' | 'water_billing';
    amount: number;
    paymentMethod: 'cash' | 'gcash' | 'bank_transfer' | 'check';
    status: 'pending' | 'completed' | 'failed' | 'refunded';
    paymentDate: string;
    description?: string;
    stallNumber?: string;
    billingPeriod?: string;
    createdAt: string;
}

interface PaymentTransactionListProps {
    payments: Payment[];
    onView?: (payment: Payment) => void;
    onEdit?: (payment: Payment) => void;
    onDelete?: (payment: Payment) => void;
    onAddNew?: () => void;
}

// Helper functions
const getInitials = (first: string, last: string) => {
    const firstInitial = first?.[0] || '';
    const lastInitial = last?.[0] || '';
    return `${firstInitial}${lastInitial}`.toUpperCase();
};

const getStatusBadge = (status: string) => {
    const variants = {
        completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        pending: 'bg-amber-50 text-amber-700 border-amber-200',
        failed: 'bg-red-50 text-red-700 border-red-200',
        refunded: 'bg-slate-50 text-slate-700 border-slate-200',
    };

    return variants[status as keyof typeof variants] || variants.pending;
};

const getPaymentTypeBadge = (type: string) => {
    const variants = {
        rental: 'bg-blue-50 text-blue-700 border-blue-200',
        water_billing: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    };

    return variants[type as keyof typeof variants] || variants.rental;
};

export default function PaymentTransactionList({
    payments,
    onView,
    onEdit,
    onDelete,
    onAddNew,
}: PaymentTransactionListProps) {
    return (
        <div className="rounded-md border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
                <Table className="w-full">
                    <TableHeader className="bg-slate-50/50">
                        <TableRow className="hover:bg-transparent">
                            <TableHead className="w-[120px] text-[11px] uppercase tracking-wider font-semibold">
                                Reference
                            </TableHead>
                            <TableHead className="min-w-[200px] text-[11px] uppercase tracking-wider font-semibold">
                                Vendor
                            </TableHead>
                            <TableHead className="w-[100px] text-center text-[11px] uppercase tracking-wider font-semibold">
                                Type
                            </TableHead>
                            <TableHead className="w-[100px] text-center text-[11px] uppercase tracking-wider font-semibold">
                                Stall
                            </TableHead>
                            <TableHead className="w-[120px] text-center text-[11px] uppercase tracking-wider font-semibold">
                                Amount (₱)
                            </TableHead>
                            <TableHead className="w-[100px] text-center text-[11px] uppercase tracking-wider font-semibold">
                                Status
                            </TableHead>
                            <TableHead className="w-[120px] text-[11px] uppercase tracking-wider font-semibold">
                                Payment Date
                            </TableHead>
                            <TableHead className="text-center pr-6 w-[120px] text-[11px] uppercase tracking-wider font-semibold">
                                Actions
                            </TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {payments.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={8}
                                    className="h-48 text-center"
                                >
                                    <div className="flex flex-col items-center justify-center py-10 opacity-60">
                                        <div className="bg-slate-100 p-4 rounded-full mb-3">
                                            <MoreHorizontal className="h-8 w-8 text-slate-400" />
                                        </div>
                                        <p className="text-sm font-semibold text-slate-900">
                                            No payment transactions found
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
                                    className="group transition-colors hover:bg-slate-50/50"
                                >
                                    {/* Reference Number */}
                                    <TableCell className="py-4 font-mono text-[11px] text-muted-foreground">
                                        {payment.referenceNumber}
                                    </TableCell>

                                    {/* Vendor with Avatar */}
                                    <TableCell className="py-4">
                                        <div className="flex items-center gap-3">
                                            <Avatar className="h-8 w-8 border border-slate-200">
                                                <AvatarFallback className="bg-blue-50 text-blue-700 text-[10px] font-bold">
                                                    {getInitials(
                                                        payment.vendorName.split(
                                                            ' ',
                                                        )[0] || '',
                                                        payment.vendorName.split(
                                                            ' ',
                                                        )[1] || '',
                                                    )}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <span className="font-semibold text-sm text-slate-900 tracking-tight block">
                                                    {payment.vendorName}
                                                </span>
                                                <span className="text-xs text-muted-foreground">
                                                    {payment.vendorEmail}
                                                </span>
                                            </div>
                                        </div>
                                    </TableCell>

                                    {/* Payment Type */}
                                    <TableCell className="py-4 text-center">
                                        <Badge
                                            variant="outline"
                                            className={`font-bold text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full ${getPaymentTypeBadge(payment.paymentType)}`}
                                        >
                                            {payment.paymentType === 'rental'
                                                ? 'Rental'
                                                : 'Water Billing'}
                                        </Badge>
                                    </TableCell>

                                    {/* Stall */}
                                    <TableCell className="py-4 text-center">
                                        <div className="flex items-center justify-center gap-1.5">
                                            <Store className="h-3 w-3 text-blue-600" />
                                            <span className="font-semibold text-sm text-blue-600">
                                                {payment.stallNumber || 'N/A'}
                                            </span>
                                        </div>
                                    </TableCell>

                                    {/* Amount */}
                                    <TableCell className="py-4 text-center">
                                        <div className="flex items-center justify-center gap-1.5">
                                            <span className="font-semibold text-sm text-green-600">
                                                ₱
                                                {payment.amount.toLocaleString()}
                                            </span>
                                        </div>
                                    </TableCell>

                                    {/* Status */}
                                    <TableCell className="py-4 text-center">
                                        <Badge
                                            variant="outline"
                                            className={`font-bold text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full ${getStatusBadge(payment.status)}`}
                                        >
                                            {payment.status}
                                        </Badge>
                                    </TableCell>

                                    {/* Payment Date */}
                                    <TableCell className="py-4">
                                        <div className="flex flex-col">
                                            <span className="text-xs text-slate-600">
                                                {new Date(
                                                    payment.paymentDate,
                                                ).toLocaleDateString()}
                                            </span>
                                            <span className="text-xs text-muted-foreground">
                                                {new Date(
                                                    payment.createdAt,
                                                ).toLocaleTimeString()}
                                            </span>
                                        </div>
                                    </TableCell>

                                    {/* Actions */}
                                    <TableCell className="py-4 text-right pr-6">
                                        <div className="flex items-center justify-end gap-1">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 hover:text-blue-600 hover:bg-blue-50"
                                                onClick={() =>
                                                    onView && onView(payment)
                                                }
                                            >
                                                <Eye className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 hover:text-amber-600 hover:bg-amber-50"
                                                onClick={() =>
                                                    onEdit && onEdit(payment)
                                                }
                                            >
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50"
                                                onClick={() =>
                                                    onDelete &&
                                                    onDelete(payment)
                                                }
                                            >
                                                <Trash2 className="h-4 w-4" />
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
    );
}
