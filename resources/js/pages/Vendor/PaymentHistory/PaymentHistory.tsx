import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/ui/data-table';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { Head, usePage } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';

interface Transaction {
    type: 'payment' | 'bill';
    id: number;
    reference: string;
    stallNumber: string;
    amount: number;
    paid?: number;
    balance?: number;
    paymentMethod?: string;
    status: string;
    date: string;
    billNumber?: string;
    recordedBy?: {
        username: string;
    };
    createdAt: string;
}

interface PageProps {
    transactions: Transaction[];
    [key: string]: unknown;
}

const breadcrumbs = [
    { title: 'Payment History', href: '/vendor/payment-history' },
];

export default function PaymentHistory() {
    const { transactions } = usePage<PageProps>().props;

    // Format currency
    const formatCurrencyValue = (amount: number) => {
        return new Intl.NumberFormat('en-PH', {
            style: 'currency',
            currency: 'PHP',
        }).format(amount);
    };

    // Format date
    const formatDateValue = (dateString: string) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-PH', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    // Get status badge
    const getStatusBadge = (status: string, type: string) => {
        if (type === 'bill') {
            switch (status) {
                case 'paid':
                    return (
                        <Badge className="bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-300">
                            Paid
                        </Badge>
                    );
                case 'pending':
                    return (
                        <Badge className="bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-300">
                            Pending
                        </Badge>
                    );
                case 'overdue':
                    return (
                        <Badge className="bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-300">
                            Overdue
                        </Badge>
                    );
                case 'partial':
                    return (
                        <Badge className="bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-300">
                            Partial
                        </Badge>
                    );
                default:
                    return <Badge variant="secondary">{status}</Badge>;
            }
        } else {
            return (
                <Badge className="bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-300">
                    Completed
                </Badge>
            );
        }
    };

    // Get type badge
    const getTypeBadge = (type: string) => {
        if (type === 'bill') {
            return (
                <Badge className="bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-900/20 dark:text-purple-300">
                    Bill
                </Badge>
            );
        } else {
            return (
                <Badge className="bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-300">
                    Payment
                </Badge>
            );
        }
    };

    const columns: ColumnDef<Transaction>[] = [
        {
            accessorKey: 'type',
            header: 'Type',
            cell: ({ row }) => getTypeBadge(row.original.type),
        },
        {
            accessorKey: 'reference',
            header: 'Reference',
        },
        {
            accessorKey: 'stallNumber',
            header: 'Stall',
        },
        {
            accessorKey: 'amount',
            header: 'Amount',
            cell: ({ row }) => (
                <span className="font-semibold">
                    {formatCurrencyValue(row.original.amount)}
                </span>
            ),
        },
        {
            accessorKey: 'paid',
            header: 'Paid',
            cell: ({ row }) => {
                if (
                    row.original.type === 'bill' &&
                    row.original.paid !== undefined
                ) {
                    return (
                        <span className="font-semibold text-green-600 dark:text-green-400">
                            {formatCurrencyValue(row.original.paid)}
                        </span>
                    );
                }
                return row.original.type === 'payment' ? (
                    <span className="font-semibold text-green-600 dark:text-green-400">
                        {formatCurrencyValue(row.original.amount)}
                    </span>
                ) : (
                    'N/A'
                );
            },
        },
        {
            accessorKey: 'balance',
            header: 'Balance',
            cell: ({ row }) => {
                if (
                    row.original.type === 'bill' &&
                    row.original.balance !== undefined
                ) {
                    return (
                        <span
                            className={`font-semibold ${row.original.balance <= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}
                        >
                            {formatCurrencyValue(row.original.balance)}
                        </span>
                    );
                }
                return 'N/A';
            },
        },
        {
            accessorKey: 'paymentMethod',
            header: 'Method',
            cell: ({ row }) =>
                row.original.type === 'payment'
                    ? row.original.paymentMethod
                    : 'N/A',
        },
        {
            accessorKey: 'status',
            header: 'Status',
            cell: ({ row }) =>
                getStatusBadge(row.original.status, row.original.type),
        },
        {
            accessorKey: 'date',
            header: 'Date',
            cell: ({ row }) => formatDateValue(row.original.date),
        },
    ];

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Payment History" />
            <div className="min-h-screen bg-slate-100 dark:bg-gray-900 p-2 sm:p-4 transition-colors duration-300">
                <div className="mx-auto max-w-7xl space-y-6">
                    <div className="rounded-2xl bg-white/90 dark:bg-gray-800/90 p-4 shadow-xl border border-white/20 dark:border-gray-700/30 backdrop-blur-xl transition-all duration-300">
                        {/* Header */}
                        <div className="bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border border-green-200 dark:border-green-700/30 rounded-xl p-4 sm:p-6 mb-4 sm:mb-6">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                <div>
                                    <h1 className="text-xl sm:text-2xl font-bold text-green-900 dark:text-green-100">
                                        Payment History
                                    </h1>
                                    <p className="text-xs sm:text-sm text-green-700 dark:text-green-300 mt-1">
                                        View your billing and payment
                                        transactions.
                                    </p>
                                </div>
                                <span className="px-3 py-1 bg-green-600 text-white rounded-full text-xs sm:text-sm font-medium shadow-lg w-fit sm:w-auto text-center">
                                    {transactions.length} Transactions
                                </span>
                            </div>
                        </div>

                        {/* Data Table */}
                        <DataTable
                            columns={columns}
                            data={transactions}
                            enableRowSelection={false}
                            emptyMessage="No transactions found."
                        />
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
