import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/ui/data-table';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { Head, usePage } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';

interface Transaction {
    type: 'payment' | 'bill';
    id: number;
    reference: string;
    vendor: {
        id: string;
        name: string;
        email: string;
    };
    stallNumber: string;
    establishment: string;
    amount: number;
    paymentMethod?: string;
    status: string;
    date: string;
    billNumber?: string;
    recordedBy?: {
        id: number;
        username: string;
        role: string;
    };
    createdAt: string;
}

interface PageProps {
    transactions: Transaction[];
    [key: string]: unknown;
}

const breadcrumbs = [
    {
        title: 'Dashboard',
        href: '/rcc/dashboard',
    },
    {
        title: 'Payments History',
        href: '/rcc/payments-history',
    },
];

export default function PaymentsHistory() {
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
        let variant: 'default' | 'secondary' | 'destructive' | 'outline' =
            'default';
        let label = status;

        if (type === 'bill') {
            switch (status) {
                case 'paid':
                    variant = 'default';
                    label = 'Paid';
                    break;
                case 'pending':
                    variant = 'secondary';
                    label = 'Pending';
                    break;
                case 'overdue':
                    variant = 'destructive';
                    label = 'Overdue';
                    break;
                case 'partial':
                    variant = 'outline';
                    label = 'Partial';
                    break;
            }
        } else {
            variant = 'default';
            label = 'Completed';
        }

        return (
            <Badge variant={variant} className="capitalize">
                {label}
            </Badge>
        );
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
            accessorKey: 'vendor.name',
            header: 'Vendor',
            meta: { className: 'text-left' },
            cell: ({ row }) => (
                <div className="flex flex-col">
                    <span className="font-semibold">
                        {row.original.vendor.name}
                    </span>
                    <span className="text-xs text-muted-foreground">
                        {row.original.vendor.email}
                    </span>
                </div>
            ),
        },
        {
            accessorKey: 'stallNumber',
            header: 'Stall',
        },
        {
            accessorKey: 'establishment',
            header: 'Establishment',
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
        {
            accessorKey: 'recordedBy.username',
            header: 'Recorded By',
            cell: ({ row }) => row.original.recordedBy?.username || 'N/A',
        },
    ];

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Payments History" />
            <div className="p-2 sm:p-4 bg-slate-100 dark:bg-gray-900 space-y-4 transition-colors duration-300">
                <div className="mx-auto max-w-7xl space-y-6">
                    {/* Main container */}
                    <div className="rounded-2xl bg-white/90 dark:bg-gray-800/90 p-4 shadow-xl border border-white/20 dark:border-gray-700/30 backdrop-blur-xl transition-all duration-300">
                        {/* Header */}
                        <div className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border border-blue-200 dark:border-blue-700/30 rounded-xl p-4 sm:p-6 mb-4 sm:mb-6">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                <div>
                                    <h1 className="text-xl sm:text-2xl font-bold text-blue-900 dark:text-blue-100">
                                        Payments History
                                    </h1>
                                    <p className="text-xs sm:text-sm text-blue-700 dark:text-blue-300 mt-1">
                                        View all billing and payment
                                        transactions.
                                    </p>
                                </div>
                                <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                                    <span className="px-3 py-1 bg-blue-600 text-white rounded-full text-xs sm:text-sm font-medium shadow-lg w-fit sm:w-auto text-center">
                                        {transactions.length} Transactions
                                    </span>
                                </div>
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
