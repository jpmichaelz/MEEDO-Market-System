import { Head, usePage } from '@inertiajs/react';
import { Receipt } from 'lucide-react';
import { useMemo, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import PaymentHistoryFilter from '@/pages/Vendor/PaymentHistory/PaymentHistoryFilter';

// Payment data structure from backend API
interface Payment {
    id: number;
    type: 'rental';
    reference: string;
    description: string;
    amount: number;
    status: 'full_paid' | 'partial';
    due_date: string;
    payment_date: string | null;
    total_paid: number;
    remaining_balance: number;
    payment_count: number;
    rental_id: number;
    stall_number: string;
    start_date: string;
    end_date: string;
}

const breadcrumbs = [
    { title: 'Payment History', href: '/vendor/payment-history' },
];

export default function PaymentHistory() {
    const { props } = usePage();
    const paymentsProp = props.payments as Payment[] | undefined;
    const payments = useMemo(() => paymentsProp ?? [], [paymentsProp]);

    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [paymentTypeFilter, setPaymentTypeFilter] = useState('');
    const [dateSortFilter, setDateSortFilter] = useState<'' | 'asc' | 'desc'>(
        '',
    );

    // Format currency
    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-PH', {
            style: 'currency',
            currency: 'PHP',
        }).format(amount);
    };

    // Format date
    const formatDate = (dateString: string | null) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-PH', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    // Get type badge styling
    const getTypeBadge = () => {
        return (
            <Badge className="bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-900 text-[10px] font-bold">
                Rental
            </Badge>
        );
    };

    // Get status badge styling
    const getStatusBadge = (status: 'full_paid' | 'partial') => {
        switch (status) {
            case 'full_paid':
                return (
                    <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900 text-[10px] font-bold">
                        <span className="flex items-center gap-1.5">
                            <span className="h-1 w-1 rounded-full bg-emerald-500" />
                            Full Paid
                        </span>
                    </Badge>
                );
            case 'partial':
                return (
                    <Badge className="bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900 text-[10px] font-bold">
                        <span className="flex items-center gap-1.5">
                            <span className="h-1 w-1 rounded-full bg-amber-500" />
                            Partial
                        </span>
                    </Badge>
                );
            default:
                return (
                    <Badge variant="secondary" className="text-[10px]">
                        {status}
                    </Badge>
                );
        }
    };

    const filteredPayments = useMemo(() => {
        const term = searchTerm.trim().toLowerCase();

        const matchesSearch = (payment: Payment) => {
            if (!term) return true;
            const haystack = [
                payment.id,
                payment.reference,
                payment.description,
                payment.stall_number,
                payment.amount,
                payment.total_paid,
                payment.remaining_balance,
            ]
                .join(' ')
                .toLowerCase();

            return haystack.includes(term);
        };

        const matchesStatus = (payment: Payment) => {
            if (!statusFilter) return true;
            return payment.status === statusFilter;
        };

        const matchesType = (payment: Payment) => {
            if (!paymentTypeFilter) return true;
            return payment.type === paymentTypeFilter;
        };

        const parseSortDate = (payment: Payment) => {
            const raw = payment.payment_date ?? payment.due_date;
            const d = new Date(raw);
            const t = d.getTime();
            return Number.isNaN(t) ? 0 : t;
        };

        const list = payments
            .filter(matchesSearch)
            .filter(matchesStatus)
            .filter(matchesType);

        if (!dateSortFilter) return list;

        return [...list].sort((a, b) => {
            const at = parseSortDate(a);
            const bt = parseSortDate(b);
            return dateSortFilter === 'asc' ? at - bt : bt - at;
        });
    }, [payments, searchTerm, statusFilter, paymentTypeFilter, dateSortFilter]);

    const filteredStats = useMemo(() => {
        const fullPaidCount = filteredPayments.filter(
            (p) => p.status === 'full_paid',
        ).length;
        const partialCount = filteredPayments.filter(
            (p) => p.status === 'partial',
        ).length;

        return {
            total_transactions: filteredPayments.length,
            full_paid_count: fullPaidCount,
            partial_count: partialCount,
        };
    }, [filteredPayments]);

    const onExportCSV = () => {
        const headers = [
            'ID',
            'Type',
            'Reference',
            'Description',
            'Amount',
            'Status',
            'Payment Date',
            'Due Date',
            'Total Paid',
            'Remaining Balance',
            'Stall Number',
            'Start Date',
            'End Date',
        ];

        const escapeCell = (value: unknown) => {
            const s = String(value ?? '');
            if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
            return s;
        };

        const rows = filteredPayments.map((p) => [
            p.id,
            p.type,
            p.reference,
            p.description,
            p.amount,
            p.status,
            p.payment_date ?? '',
            p.due_date,
            p.total_paid,
            p.remaining_balance,
            p.stall_number,
            p.start_date,
            p.end_date,
        ]);

        const csv = [headers, ...rows]
            .map((row) => row.map(escapeCell).join(','))
            .join('\n');

        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'payment-history.csv';
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
    };

    const onExportPDF = () => {
        window.print();
    };

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Payment History" />
            <div className="min-h-screen bg-slate-50 dark:bg-[#0F111A] text-slate-900 dark:text-white md:p-4 transition-colors duration-300">
                <div className="mx-auto max-w-7xl space-y-6">
                    {/* Main unified container – everything list-related */}
                    <div className="rounded-2xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-2xl overflow-hidden transition-colors duration-300">
                        {/* Header section - Tinted Glassmorphism */}
                        <div className="relative border-b border-green-500/10 dark:border-green-500/20 bg-green-50/40 dark:bg-green-900/10 px-3 py-3 sm:px-4 sm:py-4 backdrop-blur-xl transition-colors duration-300">
                            {/* The 'Sheen' - makes it look like polished glass */}
                            <div className="absolute inset-0 bg-gradient-to-b from-white/40 dark:from-white/5 to-transparent pointer-events-none" />

                            <div className="relative flex flex-col gap-3">
                                {/* Title and Stats */}
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <div className="flex flex-col">
                                        <div className="flex items-center gap-3">
                                            <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white transition-colors duration-300">
                                                Payment History
                                            </h1>
                                            <span className="rounded-md bg-green-600/10 dark:bg-green-500/20 border border-green-600/20 dark:border-green-500/30 px-2 py-0.5 text-xs font-bold text-green-700 dark:text-green-400 transition-colors duration-300">
                                                {filteredPayments.length}{' '}
                                                Transactions
                                            </span>
                                        </div>
                                        <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mt-0.5 transition-colors duration-300">
                                            Track your rental payments and
                                            transaction history.
                                        </p>
                                    </div>

                                    {/* Summary Stats - Horizontal on mobile, vertical on desktop */}
                                    <div className="flex items-center gap-4 sm:gap-6">
                                        <div className="text-right">
                                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                                Full Paid
                                            </p>
                                            <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                                                {filteredStats.full_paid_count}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                                Partial
                                            </p>
                                            <p className="text-sm font-bold text-amber-600 dark:text-amber-400">
                                                {filteredStats.partial_count}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Payments Table */}
                        <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm overflow-hidden">
                            <PaymentHistoryFilter
                                searchTerm={searchTerm}
                                setSearchTerm={setSearchTerm}
                                statusFilter={statusFilter}
                                setStatusFilter={setStatusFilter}
                                paymentTypeFilter={paymentTypeFilter}
                                setPaymentTypeFilter={setPaymentTypeFilter}
                                dateSortFilter={dateSortFilter}
                                setDateSortFilter={setDateSortFilter}
                                onExportCSV={onExportCSV}
                                onExportPDF={onExportPDF}
                            />
                            {/* Desktop Table View */}
                            <div className="hidden lg:block overflow-x-auto">
                                <Table className="w-full">
                                    <TableHeader className="bg-slate-50/50 dark:bg-slate-900/50">
                                        <TableRow className="hover:bg-transparent">
                                            <TableHead className="w-[80px] text-center text-[11px] uppercase tracking-wider font-semibold">
                                                Type
                                            </TableHead>
                                            <TableHead className="w-[120px] text-[11px] uppercase tracking-wider font-semibold">
                                                Reference
                                            </TableHead>
                                            <TableHead className="min-w-[200px] text-[11px] uppercase tracking-wider font-semibold">
                                                Description
                                            </TableHead>
                                            <TableHead className="w-[100px] text-right text-[11px] uppercase tracking-wider font-semibold">
                                                Amount
                                            </TableHead>
                                            <TableHead className="w-[100px] text-center text-[11px] uppercase tracking-wider font-semibold">
                                                Status
                                            </TableHead>
                                            <TableHead className="w-[100px] text-center text-[11px] uppercase tracking-wider font-semibold">
                                                Paid
                                            </TableHead>
                                            <TableHead className="w-[100px] text-center text-[11px] uppercase tracking-wider font-semibold">
                                                Balance
                                            </TableHead>
                                            <TableHead className="w-[100px] text-center text-[11px] uppercase tracking-wider font-semibold">
                                                Period
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {filteredPayments.length === 0 ? (
                                            <TableRow>
                                                <TableCell
                                                    colSpan={9}
                                                    className="h-48 text-center"
                                                >
                                                    <div className="flex flex-col items-center justify-center py-10 opacity-60">
                                                        <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-full mb-3">
                                                            <Receipt className="h-8 w-8 text-slate-400" />
                                                        </div>
                                                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                                            No payment records
                                                            found
                                                        </p>
                                                        <p className="text-xs text-muted-foreground">
                                                            Your payment history
                                                            will appear here
                                                            once you have
                                                            transactions.
                                                        </p>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            filteredPayments.map((payment) => (
                                                <TableRow
                                                    key={payment.id}
                                                    className="group transition-colors hover:bg-slate-50/50 dark:hover:bg-slate-900/40"
                                                >
                                                    {/* Type */}
                                                    <TableCell className="py-4 text-center">
                                                        {getTypeBadge()}
                                                    </TableCell>

                                                    {/* Reference */}
                                                    <TableCell className="py-4 font-mono text-[11px] text-muted-foreground">
                                                        {payment.reference}
                                                    </TableCell>

                                                    {/* Description */}
                                                    <TableCell className="py-4">
                                                        <div className="flex flex-col">
                                                            <span className="font-semibold text-sm text-slate-900 dark:text-slate-100 tracking-tight">
                                                                {
                                                                    payment.description
                                                                }
                                                            </span>
                                                            <span className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                                                                {
                                                                    payment.payment_count
                                                                }{' '}
                                                                payment
                                                                {payment.payment_count !==
                                                                1
                                                                    ? 's'
                                                                    : ''}{' '}
                                                                made
                                                            </span>
                                                        </div>
                                                    </TableCell>

                                                    {/* Amount */}
                                                    <TableCell className="py-4 text-right">
                                                        <span className="font-bold text-sm text-slate-900 dark:text-slate-100">
                                                            {formatCurrency(
                                                                payment.amount,
                                                            )}
                                                        </span>
                                                    </TableCell>

                                                    {/* Status */}
                                                    <TableCell className="py-4 text-center">
                                                        {getStatusBadge(
                                                            payment.status,
                                                        )}
                                                    </TableCell>

                                                    {/* Paid Amount */}
                                                    <TableCell className="py-4 text-center">
                                                        <span className="font-bold text-sm text-emerald-600 dark:text-emerald-400">
                                                            {formatCurrency(
                                                                payment.total_paid,
                                                            )}
                                                        </span>
                                                    </TableCell>

                                                    {/* Remaining Balance */}
                                                    <TableCell className="py-4 text-center">
                                                        <span
                                                            className={`font-bold text-sm ${
                                                                payment.remaining_balance <=
                                                                0
                                                                    ? 'text-emerald-600 dark:text-emerald-400'
                                                                    : 'text-red-600 dark:text-red-400'
                                                            }`}
                                                        >
                                                            {formatCurrency(
                                                                Math.abs(
                                                                    payment.remaining_balance,
                                                                ),
                                                            )}
                                                            {payment.remaining_balance <
                                                                0 &&
                                                                ' (overpaid)'}
                                                        </span>
                                                    </TableCell>

                                                    {/* Rental Period */}
                                                    <TableCell className="py-4 text-center">
                                                        <div className="flex flex-col">
                                                            <span className="text-xs text-slate-600 dark:text-slate-400">
                                                                {formatDate(
                                                                    payment.start_date,
                                                                )}
                                                            </span>
                                                            <span className="text-xs text-slate-500 dark:text-slate-400">
                                                                to{' '}
                                                                {formatDate(
                                                                    payment.end_date,
                                                                )}
                                                            </span>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        )}
                                    </TableBody>
                                </Table>
                            </div>

                            {/* Mobile Card View */}
                            <div className="lg:hidden p-4 space-y-4">
                                {filteredPayments.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center py-12 opacity-60">
                                        <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-full mb-3">
                                            <Receipt className="h-8 w-8 text-slate-400" />
                                        </div>
                                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                            No payment records found
                                        </p>
                                        <p className="text-xs text-muted-foreground text-center px-4">
                                            Your payment history will appear
                                            here once you have transactions.
                                        </p>
                                    </div>
                                ) : (
                                    filteredPayments.map((payment) => (
                                        <div
                                            key={payment.id}
                                            className="border border-slate-200 dark:border-slate-700 rounded-lg p-4 bg-white dark:bg-slate-900 space-y-3"
                                        >
                                            {/* Header with Type and Status */}
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        {getTypeBadge()}
                                                        <span className="text-xs font-mono text-muted-foreground">
                                                            {payment.reference}
                                                        </span>
                                                    </div>
                                                    <div className="font-semibold text-sm text-slate-900 dark:text-slate-100">
                                                        {payment.description}
                                                    </div>
                                                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                                                        {payment.payment_count}{' '}
                                                        payment
                                                        {payment.payment_count !==
                                                        1
                                                            ? 's'
                                                            : ''}{' '}
                                                        made
                                                    </div>
                                                </div>
                                                <div className="flex flex-col items-end">
                                                    {getStatusBadge(
                                                        payment.status,
                                                    )}
                                                </div>
                                            </div>

                                            {/* Financial Details */}
                                            <div className="grid grid-cols-3 gap-2 text-sm">
                                                <div>
                                                    <span className="text-xs text-muted-foreground block mb-1">
                                                        Amount
                                                    </span>
                                                    <span className="font-bold text-slate-900 dark:text-slate-100">
                                                        {formatCurrency(
                                                            payment.amount,
                                                        )}
                                                    </span>
                                                </div>
                                                <div>
                                                    <span className="text-xs text-muted-foreground block mb-1">
                                                        Paid
                                                    </span>
                                                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                                                        {formatCurrency(
                                                            payment.total_paid,
                                                        )}
                                                    </span>
                                                </div>
                                                <div>
                                                    <span className="text-xs text-muted-foreground block mb-1">
                                                        Balance
                                                    </span>
                                                    <span
                                                        className={`font-bold ${
                                                            payment.remaining_balance <=
                                                            0
                                                                ? 'text-emerald-600 dark:text-emerald-400'
                                                                : 'text-red-600 dark:text-red-400'
                                                        }`}
                                                    >
                                                        {formatCurrency(
                                                            Math.abs(
                                                                payment.remaining_balance,
                                                            ),
                                                        )}
                                                        {payment.remaining_balance <
                                                            0 && ' (overpaid)'}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Rental Period */}
                                            <div className="pt-2 border-t border-slate-100 dark:border-slate-700">
                                                <span className="text-xs text-muted-foreground block mb-1">
                                                    Rental Period
                                                </span>
                                                <div className="flex items-center gap-2 text-sm">
                                                    <span className="text-slate-600 dark:text-slate-400">
                                                        {formatDate(
                                                            payment.start_date,
                                                        )}
                                                    </span>
                                                    <span className="text-slate-400">
                                                        to
                                                    </span>
                                                    <span className="text-slate-600 dark:text-slate-400">
                                                        {formatDate(
                                                            payment.end_date,
                                                        )}
                                                    </span>
                                                </div>
                                                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                                                    Stall:{' '}
                                                    {payment.stall_number}
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
