import { Head, usePage } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { FileText } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/ui/data-table';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';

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
    const { transactions = [] } = usePage<PageProps>().props;

    const [typeFilter, setTypeFilter] = useState<'all' | 'bill' | 'payment'>(
        'all',
    );

    const totalCount = transactions.length;
    const billsCount = transactions.filter((t) => t.type === 'bill').length;
    const paymentsCount = transactions.filter(
        (t) => t.type === 'payment',
    ).length;

    const totalCollected = transactions
        .filter((t) => t.type === 'payment')
        .reduce((sum, t) => sum + (t.amount || 0), 0);

    const filteredTransactions = useMemo(() => {
        if (typeFilter === 'all') return transactions;
        return transactions.filter((t) => t.type === typeFilter);
    }, [transactions, typeFilter]);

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
                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800">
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
                            className={`font-semibold text-xs ${row.original.balance <= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}
                        >
                            {formatPHP(row.original.balance)}
                        </span>
                    );
                }
                return '—';
            },
        },
        {
            accessorKey: 'paymentMethod',
            header: 'Method',
            cell: ({ row }) =>
                row.original.type === 'payment'
                    ? row.original.paymentMethod || 'Cash'
                    : '—',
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
            cell: ({ row }) => row.original.recordedBy || 'System',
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
                    className="flex items-center gap-1 px-2.5 py-1 bg-blue-600 text-white text-xs font-semibold rounded-md hover:bg-blue-700 transition-all h-7.5 shadow-xs cursor-pointer"
                >
                    <FileText className="w-3.5 h-3.5" />
                    Export Selected ({selectedRows.length})
                </button>
                <button
                    onClick={onClearSelection}
                    className="flex items-center gap-1 px-2.5 py-1 bg-slate-200 text-slate-700 text-xs font-semibold rounded-md hover:bg-slate-300 transition-all dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600 h-7.5 cursor-pointer"
                >
                    Clear Selection
                </button>
            </div>
        );
    };

    return (
        <>
            <Head title="Billing & Payment History" />

            <div className="min-h-screen bg-slate-100/80 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 p-1 sm:p-1.5 md:p-2 transition-colors duration-300">
                <div className="mx-auto max-w-[1600px] space-y-2 sm:space-y-2.5">
                    {/* Top Unified Container: Header + Summary Metric Filter Cards */}
                    <div className="rounded-xl border border-slate-200/80 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-2xs dark:shadow-xl overflow-hidden transition-colors duration-300">
                        {/* Header bar */}
                        <div className="relative border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40 px-3 sm:px-3.5 py-2 sm:py-2.5 transition-colors duration-300">
                            <div className="relative flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex flex-col">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <div className="h-6 w-6 rounded-md bg-blue-50 dark:bg-blue-950/60 border border-blue-200/80 dark:border-blue-800/60 flex items-center justify-center text-blue-600 dark:text-blue-400">
                                            <FileText className="w-3.5 h-3.5" />
                                        </div>

                                        <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
                                            Billing & Transaction Ledger
                                        </h1>

                                        <span className="rounded-md border border-blue-200/80 bg-blue-50/90 px-2 py-0.5 text-[11px] font-semibold text-blue-700 dark:border-blue-800/60 dark:bg-blue-950/50 dark:text-blue-300">
                                            {totalCount} Total Transactions
                                        </span>
                                    </div>

                                    <p className="mt-0.5 text-[11px] sm:text-xs font-normal text-slate-500 dark:text-slate-400">
                                        Consolidated audit history of generated
                                        billing invoices and recorded vendor
                                        payments.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Summary Action Filter Cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 sm:gap-3 px-2.5 sm:px-3 py-2 sm:py-2.5 bg-white dark:bg-[#161B26]">
                            {/* All Transactions */}
                            <button
                                type="button"
                                onClick={() => setTypeFilter('all')}
                                className={`group relative flex flex-col justify-between p-2.5 sm:p-3 rounded-lg border-2 transition-all duration-200 text-left cursor-pointer bg-blue-100/90 hover:bg-blue-200/80 dark:bg-blue-950/70 dark:hover:bg-blue-900/60 ${
                                    typeFilter === 'all'
                                        ? 'border-blue-700 ring-2 ring-blue-600/50 dark:border-blue-400 dark:ring-blue-400/50 shadow-md'
                                        : 'border-blue-400/90 dark:border-blue-600'
                                }`}
                            >
                                <div className="flex items-center justify-between gap-1">
                                    <span className="text-[10px] sm:text-[11px] font-bold tracking-wide uppercase text-blue-950 dark:text-blue-100 truncate">
                                        All Transactions
                                    </span>
                                    <div className="p-1 rounded-md shadow-2xs border border-black/5 dark:border-white/10 text-blue-800 dark:text-blue-200 bg-white/90 dark:bg-blue-900/80 shrink-0">
                                        <FileText className="h-3.5 w-3.5" />
                                    </div>
                                </div>
                                <div className="mt-1.5 flex items-baseline justify-between gap-1">
                                    <span className="text-xl sm:text-2xl font-black tracking-tight text-blue-950 dark:text-blue-100">
                                        {totalCount}
                                    </span>
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold border border-blue-300 dark:border-blue-700 text-blue-950 dark:text-blue-100 bg-white/90 dark:bg-slate-900/80 shadow-2xs">
                                        All Records
                                    </span>
                                </div>
                            </button>

                            {/* Invoices (Bills) */}
                            <button
                                type="button"
                                onClick={() => setTypeFilter('bill')}
                                className={`group relative flex flex-col justify-between p-2.5 sm:p-3 rounded-lg border-2 transition-all duration-200 text-left cursor-pointer bg-purple-100/90 hover:bg-purple-200/80 dark:bg-purple-950/70 dark:hover:bg-purple-900/60 ${
                                    typeFilter === 'bill'
                                        ? 'border-purple-700 ring-2 ring-purple-600/50 dark:border-purple-400 dark:ring-purple-400/50 shadow-md'
                                        : 'border-purple-400/90 dark:border-purple-600'
                                }`}
                            >
                                <div className="flex items-center justify-between gap-1">
                                    <span className="text-[10px] sm:text-[11px] font-bold tracking-wide uppercase text-purple-950 dark:text-purple-100 truncate">
                                        Bills Issued
                                    </span>
                                    <div className="p-1 rounded-md shadow-2xs border border-black/5 dark:border-white/10 text-purple-800 dark:text-purple-200 bg-white/90 dark:bg-purple-900/80 shrink-0">
                                        <FileText className="h-3.5 w-3.5" />
                                    </div>
                                </div>
                                <div className="mt-1.5 flex items-baseline justify-between gap-1">
                                    <span className="text-xl sm:text-2xl font-black tracking-tight text-purple-950 dark:text-purple-100">
                                        {billsCount}
                                    </span>
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold border border-purple-300 dark:border-purple-700 text-purple-950 dark:text-purple-100 bg-white/90 dark:bg-slate-900/80 shadow-2xs">
                                        Invoices
                                    </span>
                                </div>
                            </button>

                            {/* Payments */}
                            <button
                                type="button"
                                onClick={() => setTypeFilter('payment')}
                                className={`group relative flex flex-col justify-between p-2.5 sm:p-3 rounded-lg border-2 transition-all duration-200 text-left cursor-pointer bg-emerald-100/90 hover:bg-emerald-200/80 dark:bg-emerald-950/70 dark:hover:bg-emerald-900/60 ${
                                    typeFilter === 'payment'
                                        ? 'border-emerald-700 ring-2 ring-emerald-600/50 dark:border-emerald-400 dark:ring-emerald-400/50 shadow-md'
                                        : 'border-emerald-400/90 dark:border-emerald-600'
                                }`}
                            >
                                <div className="flex items-center justify-between gap-1">
                                    <span className="text-[10px] sm:text-[11px] font-bold tracking-wide uppercase text-emerald-950 dark:text-emerald-100 truncate">
                                        Payments Received
                                    </span>
                                    <div className="p-1 rounded-md shadow-2xs border border-black/5 dark:border-white/10 text-emerald-800 dark:text-emerald-200 bg-white/90 dark:bg-emerald-900/80 shrink-0">
                                        <FileText className="h-3.5 w-3.5" />
                                    </div>
                                </div>
                                <div className="mt-1.5 flex items-baseline justify-between gap-1">
                                    <span className="text-xl sm:text-2xl font-black tracking-tight text-emerald-950 dark:text-emerald-100">
                                        {paymentsCount}
                                    </span>
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold border border-emerald-300 dark:border-emerald-700 text-emerald-950 dark:text-emerald-100 bg-white/90 dark:bg-slate-900/80 shadow-2xs">
                                        Settled
                                    </span>
                                </div>
                            </button>

                            {/* Total Collected */}
                            <div className="group relative flex flex-col justify-between p-2.5 sm:p-3 rounded-lg border-2 border-slate-400/90 dark:border-slate-600 bg-slate-200/90 dark:bg-slate-800/80 shadow-2xs">
                                <div className="flex items-center justify-between gap-1">
                                    <span className="text-[10px] sm:text-[11px] font-bold tracking-wide uppercase text-slate-950 dark:text-slate-100 truncate">
                                        Total Collected
                                    </span>
                                    <div className="p-1 rounded-md shadow-2xs border border-black/5 dark:border-white/10 text-slate-800 dark:text-slate-200 bg-white/90 dark:bg-slate-900/80 shrink-0">
                                        <FileText className="h-3.5 w-3.5" />
                                    </div>
                                </div>
                                <div className="mt-1.5 flex items-baseline justify-between gap-1">
                                    <span className="text-xl sm:text-2xl font-black tracking-tight text-slate-950 dark:text-slate-100">
                                        {formatPHP(totalCollected)}
                                    </span>
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold border border-slate-300 dark:border-slate-700 text-slate-950 dark:text-slate-100 bg-white/90 dark:bg-slate-900/80 shadow-2xs">
                                        Revenue
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Table Workspace */}
                    <div className="rounded-xl border border-slate-200/80 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-2xs dark:shadow-xl overflow-hidden p-2.5 sm:p-3 transition-colors duration-300">
                        <DataTable
                            columns={columns}
                            data={filteredTransactions}
                            enableRowSelection={true}
                            bulkActions={(selectedRows, onClearSelection) => (
                                <BulkActions
                                    selectedRows={selectedRows}
                                    onClearSelection={onClearSelection}
                                />
                            )}
                            emptyMessage="No billing history found"
                        />
                    </div>
                </div>
            </div>
        </>
    );
}

BillingHistory.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);
