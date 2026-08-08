import PaymentsTableSkeleton from '@/components/skeletons/market-supervisor/PaymentsTableSkeleton';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/ui/data-table';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { Deferred, Head, usePage } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { FileText } from 'lucide-react';

interface Transaction {
    type: 'payment' | 'bill';
    id: number;
    reference: string;
    vendor: { id: number; name: string; email: string };
    stallNumber: string;
    establishment: string;
    amount: number;
    paid?: number;
    balance?: number;
    paymentMethod?: string;
    status: string;
    date: string;
    billNumber?: string;
    recordedBy?: string;
    createdAt: string;
}

interface PageProps {
    transactions: Transaction[];
    [key: string]: unknown;
}

const breadcrumbs = [
    { title: 'Billing History', href: '/market-supervisor/billing-history' },
];

const formatPHP = (v: number) =>
    new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
        maximumFractionDigits: 2,
    }).format(v);

const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-PH', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
};

const getStatusBadge = (status: string, type: string) => {
    if (type === 'bill') {
        switch (status) {
            case 'paid':
                return (
                    <Badge className="bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-300 text-[10px] px-2 py-0.5">
                        Paid
                    </Badge>
                );
            case 'pending':
                return (
                    <Badge className="bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-300 text-[10px] px-2 py-0.5">
                        Pending
                    </Badge>
                );
            case 'overdue':
                return (
                    <Badge className="bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-300 text-[10px] px-2 py-0.5">
                        Overdue
                    </Badge>
                );
            case 'partial':
                return (
                    <Badge className="bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-300 text-[10px] px-2 py-0.5">
                        Partial
                    </Badge>
                );
            default:
                return (
                    <Badge
                        variant="secondary"
                        className="text-[10px] px-2 py-0.5"
                    >
                        {status}
                    </Badge>
                );
        }
    } else {
        return (
            <Badge className="bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-300 text-[10px] px-2 py-0.5">
                Completed
            </Badge>
        );
    }
};

const getTypeBadge = (type: string) => {
    if (type === 'bill') {
        return (
            <Badge className="bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-900/20 dark:text-purple-300 text-[10px] px-2 py-0.5">
                Bill
            </Badge>
        );
    } else {
        return (
            <Badge className="bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-300 text-[10px] px-2 py-0.5">
                Payment
            </Badge>
        );
    }
};

export default function BillingHistory() {
    const { transactions } = usePage<PageProps>().props;

    const columns: ColumnDef<Transaction>[] = [
        {
            accessorKey: 'type',
            header: 'Type',
            cell: ({ row }) => getTypeBadge(row.original.type),
        },
        {
            accessorKey: 'reference',
            header: 'Ref / Bill #',
            cell: ({ row }) => (
                <span className="font-mono text-xs text-slate-700 dark:text-slate-300">
                    {row.original.reference || row.original.billNumber || 'N/A'}
                </span>
            ),
        },
        {
            accessorKey: 'vendor',
            header: 'Vendor',
            cell: ({ row }) => (
                <div className="flex flex-col leading-tight">
                    <span className="font-semibold text-xs text-slate-900 dark:text-slate-100">
                        {row.original.vendor.name}
                    </span>
                    <span className="text-[10px] text-slate-500 truncate">
                        {row.original.vendor.email}
                    </span>
                </div>
            ),
        },
        {
            accessorKey: 'stallNumber',
            header: 'Stall',
            cell: ({ row }) => (
                <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[10px] font-semibold bg-indigo-50 text-indigo-600 dark:bg-indigo-900/20 dark:text-indigo-400">
                    Stall #{row.original.stallNumber}
                </span>
            ),
        },
        {
            accessorKey: 'amount',
            header: 'Amount',
            cell: ({ row }) => (
                <span className="font-semibold text-xs text-slate-900 dark:text-slate-100">
                    {formatPHP(row.original.amount)}
                </span>
            ),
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
                            className={`font-semibold text-xs ${row.original.balance <= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}
                        >
                            {formatPHP(row.original.balance)}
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
            cell: ({ row }) => formatDate(row.original.date),
        },
        {
            accessorKey: 'recordedBy',
            header: 'Recorded By',
            cell: ({ row }) => row.original.recordedBy || 'N/A',
        },
    ];

    const BulkActions = ({
        selectedRows,
        onClearSelection,
    }: {
        selectedRows: Transaction[];
        onClearSelection: () => void;
    }) => {
        const handleExportCSV = () => {
            const headers = [
                'Reference',
                'Type',
                'Vendor',
                'Stall',
                'Amount',
                'Status',
                'Date',
            ];
            const rows = selectedRows.map((row) =>
                [
                    row.reference,
                    row.type,
                    row.vendor.name,
                    row.stallNumber,
                    row.amount,
                    row.status,
                    row.date,
                ].join(','),
            );
            const csv = [headers.join(','), ...rows].join('\n');
            const blob = new Blob([csv], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `billing-history-${new Date().toISOString().slice(0, 10)}.csv`;
            a.click();
            URL.revokeObjectURL(url);
        };

        return (
            <div className="flex items-center gap-2">
                <button
                    onClick={handleExportCSV}
                    className="flex items-center gap-1 px-2.5 py-1 bg-blue-600 text-white text-xs font-medium rounded-md hover:bg-blue-700 transition-all h-7.5"
                >
                    <FileText className="w-3.5 h-3.5" />
                    Export Selected
                </button>
                <button
                    onClick={onClearSelection}
                    className="flex items-center gap-1 px-2.5 py-1 bg-slate-200 text-slate-700 text-xs font-medium rounded-md hover:bg-slate-300 transition-all dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600 h-7.5"
                >
                    Clear Selection
                </button>
            </div>
        );
    };

    return (
        <>
            <Head title="Billing History" />

            <div className="p-1.5 sm:p-2 md:p-2.5 bg-slate-100/90 dark:bg-[#0b0f19] transition-colors duration-300 min-h-screen">
                <div className="mx-auto max-w-[1600px] bg-white dark:bg-[#161B26] rounded-xl shadow-xs border border-slate-200 dark:border-white/5 overflow-hidden p-2.5 sm:p-3">
                    {/* Header */}
                    <div className="mb-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 border-b border-slate-200 dark:border-slate-800 pb-2">
                        <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                            <h1 className="text-base sm:text-lg font-bold text-blue-900 dark:text-blue-100">
                                Billing History
                            </h1>
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                            View-only billing and payment history
                        </div>
                    </div>

                    {/* Data Table wrapped in Deferred */}
                    <Deferred
                        data="transactions"
                        fallback={<PaymentsTableSkeleton />}
                    >
                        <DataTable
                            columns={columns}
                            data={transactions || []}
                            enableRowSelection={true}
                            bulkActions={(selectedRows, onClearSelection) => (
                                <BulkActions
                                    selectedRows={selectedRows}
                                    onClearSelection={onClearSelection}
                                />
                            )}
                            emptyMessage="No billing history found"
                        />
                    </Deferred>
                </div>
            </div>
        </>
    );
}

BillingHistory.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);
