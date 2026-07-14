import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';
import {
    getPaymentStatusColor,
    getPaymentStatusRowClasses,
    normalizePaymentStatus,
} from '@/consts/color';
import type { ColumnDef } from '@tanstack/react-table';
import {
    AlertTriangle,
    CheckCircle,
    Clock,
    Eye,
    PhilippinePeso,
} from 'lucide-react';
import { useState } from 'react';
import type { Payment } from './payment_types';
import { PaymentTableMobileCards } from './PaymentTableMobileCards';
import { formatCurrency } from './utils';
import ViewModal from './View';

const cellClass = 'px-4 py-3.5';

const getStatusLabel = (status: string) => {
    switch (normalizePaymentStatus(status)) {
        case 'completed':
            return 'Full Paid';
        case 'partial':
            return 'Partial Pay';
        case 'overdue':
            return 'Overdue';
        default:
            return 'Pending';
    }
};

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
            header: 'Vendor',
            meta: { className: cellClass },
            cell: ({ row }) => {
                const payment = row.original;
                return (
                    <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8 border border-slate-200 dark:border-slate-700">
                            <AvatarFallback className="bg-blue-50 text-blue-700 text-xs font-bold dark:bg-blue-900/30 dark:text-blue-300">
                                {payment.rental.vendor.first_name[0]}
                                {payment.rental.vendor.last_name[0]}
                            </AvatarFallback>
                        </Avatar>
                        <span className="font-semibold text-sm text-slate-900 dark:text-slate-100">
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
            meta: { className: cellClass },
            cell: ({ row }) => {
                const payment = row.original;
                return (
                    <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {payment.rental.stall.stall_number}
                    </span>
                );
            },
        },
        {
            accessorKey: 'establishment',
            header: 'Establishment',
            meta: { className: cellClass },
            cell: ({ row }) => {
                const payment = row.original;
                return (
                    <span className="text-sm text-slate-600 dark:text-slate-400">
                        {payment.rental.stall.establishment?.name ?? 'N/A'}
                    </span>
                );
            },
        },
        {
            accessorKey: 'amount',
            header: 'Amount',
            meta: { className: cellClass },
            cell: ({ row }) => {
                const payment = row.original;
                return (
                    <div className="flex items-center justify-center gap-1.5">
                        <PhilippinePeso className="h-4 w-4 text-slate-400" />
                        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {formatCurrency(payment.amount, 'PHP')}
                        </span>
                    </div>
                );
            },
        },
        {
            accessorKey: 'payment_status',
            header: 'Status',
            meta: { className: cellClass },
            cell: ({ row }) => {
                const payment = row.original;
                const status = payment.rental.payment_status;
                const colors = getPaymentStatusColor(status);
                const normalized = normalizePaymentStatus(status);
                const StatusIcon =
                    normalized === 'completed'
                        ? CheckCircle
                        : normalized === 'overdue'
                          ? AlertTriangle
                          : Clock;

                return (
                    <Badge
                        variant="outline"
                        className={`text-sm font-medium px-2.5 py-1 ${colors.bg} ${colors.text} ${colors.border}`}
                    >
                        <StatusIcon className="mr-1.5 h-3.5 w-3.5" />
                        {getStatusLabel(status)}
                    </Badge>
                );
            },
        },
        {
            id: 'actions',
            header: 'Actions',
            meta: { className: cellClass },
            cell: ({ row }) => {
                const payment = row.original;
                return (
                    <div className="flex items-center justify-center">
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-9 px-3 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950 cursor-pointer"
                            onClick={() => setSelectedPayment(payment)}
                        >
                            <Eye className="h-4 w-4" />
                        </Button>
                    </div>
                );
            },
        },
    ];

    return (
        <>
            <PaymentTableMobileCards
                payments={payments}
                loading={loading}
                setSelectedPayment={setSelectedPayment}
            />
            <div className="hidden lg:block px-4 sm:px-6 pb-4">
                <DataTable
                    columns={columns}
                    data={payments}
                    loading={loading}
                    bulkActions={(selectedRows, onClearSelection) => (
                        <PaymentBulkActions
                            selectedRows={selectedRows}
                            onClearSelection={onClearSelection}
                        />
                    )}
                    enableRowSelection={true}
                    emptyMessage="No payments found"
                    getRowClassName={(payment) =>
                        getPaymentStatusRowClasses(
                            payment.rental.payment_status,
                        )
                    }
                />
            </div>
            <ViewModal
                selectedPayment={selectedPayment}
                setSelectedPayment={setSelectedPayment}
                allPayments={payments}
            />
        </>
    );
}
