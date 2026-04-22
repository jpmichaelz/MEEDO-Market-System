import type { ColumnDef } from '@tanstack/react-table';
import { CheckCircle, Clock, Eye, PhilippinePeso } from 'lucide-react';
import { useState } from 'react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';
import type { Payment } from './payment_types';
import { formatCurrency } from './utils';
import ViewModal from './View';

interface PaymentTableListProps {
    payments: Payment[];
    loading?: boolean;
}

// Bulk Actions Component
function PaymentBulkActions({
    selectedRows,
    onClearSelection,
}: {
    selectedRows: Payment[];
    onClearSelection: () => void;
}) {
    const handleBulkExport = () => {
        // TODO: Implement bulk export functionality
        console.log('Bulk export:', selectedRows);
        onClearSelection();
    };

    return (
        <div className="flex items-center gap-2">
            <Button
                variant="outline"
                size="sm"
                onClick={handleBulkExport}
                className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
            >
                Export Selected
            </Button>
        </div>
    );
}

export default function PaymentTableList({
    payments,
    loading = false,
}: PaymentTableListProps) {
    const [selectedPayment, setSelectedPayment] = useState<Payment | null>(
        null,
    );

    const columns: ColumnDef<Payment>[] = [
        {
            accessorKey: 'vendor_name',
            header: 'Vendor Name',
            cell: ({ row }) => {
                const payment = row.original;
                return (
                    <div className="flex items-center gap-2">
                        <Avatar className="h-6 w-6 border border-slate-200 dark:border-slate-800">
                            <AvatarFallback className="bg-blue-50 text-blue-700 text-[8px] font-bold dark:bg-blue-900/30 dark:text-blue-300">
                                {payment.rental.vendor.first_name[0]}
                                {payment.rental.vendor.last_name[0]}
                            </AvatarFallback>
                        </Avatar>
                        <span className="font-semibold text-xs text-slate-900 dark:text-slate-100 tracking-tight">
                            {payment.rental.vendor.first_name}{' '}
                            {payment.rental.vendor.last_name}
                        </span>
                    </div>
                );
            },
        },
        {
            accessorKey: 'stall_number',
            header: 'Stall',
            cell: ({ row }) => {
                const payment = row.original;
                return (
                    <span className="text-xs font-medium text-slate-900 dark:text-slate-100">
                        {payment.rental.stall.stall_number}
                    </span>
                );
            },
        },
        {
            accessorKey: 'establishment',
            header: 'Establishment',
            cell: ({ row }) => {
                const payment = row.original;
                return (
                    <span className="text-xs text-slate-600 dark:text-slate-400">
                        {payment.rental.stall.establishment}
                    </span>
                );
            },
        },
        {
            accessorKey: 'amount',
            header: 'Amount',
            cell: ({ row }) => {
                const payment = row.original;
                return (
                    <div className="flex items-center justify-center gap-1">
                        <PhilippinePeso className="h-3 w-3 text-slate-400" />
                        <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                            {formatCurrency(payment.amount, 'PHP')}
                        </span>
                    </div>
                );
            },
        },
        {
            accessorKey: 'payment_status',
            header: 'Status',
            cell: ({ row }) => {
                const payment = row.original;
                return (
                    <div className="flex items-center justify-center gap-1">
                        {payment.rental.payment_status === 'paid' ? (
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
                );
            },
        },
        {
            id: 'actions',
            header: 'Actions',
            cell: ({ row }) => {
                const payment = row.original;
                return (
                    <div className="flex items-center justify-center gap-1">
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950 cursor-pointer"
                            onClick={() => setSelectedPayment(payment)}
                        >
                            <Eye className="h-3 w-3" />
                        </Button>
                    </div>
                );
            },
        },
    ];

    return (
        <>
            <DataTable
                columns={columns}
                data={payments}
                loading={loading}
                bulkActions={PaymentBulkActions}
                enableRowSelection={true}
                emptyMessage="No payments found"
            />
            <ViewModal
                selectedPayment={selectedPayment}
                setSelectedPayment={setSelectedPayment}
            />
        </>
    );
}
