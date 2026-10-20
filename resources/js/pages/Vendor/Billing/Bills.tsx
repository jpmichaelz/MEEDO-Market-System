import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    Calendar,
    CheckCircle2,
    ChevronRight,
    Clock,
    CreditCard,
    Eye,
    Receipt,
    Store,
    XCircle,
} from 'lucide-react';
import React from 'react';

import { Button } from '@/components/ui/button';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';

interface Bill {
    bill_id: number;
    billing_period_start?: string;
    billing_period_end?: string;
    billing_month?: string;
    amount?: string | number;
    amount_due?: string | number;
    due_date: string;
    status: 'paid' | 'unpaid' | 'overdue';
    rental: {
        stall?: {
            stall_number: string;
        };
    };
}

interface PaginatedBills {
    data: Bill[];
    current_page: number;
    last_page: number;
    prev_page_url: string | null;
    next_page_url: string | null;
    links: Array<{
        url: string | null;
        label: string;
        active: boolean;
    }>;
    total: number;
    per_page: number;
}

interface BillsProps {
    bills: PaginatedBills;
    filters: {
        status?: string;
    };
    [key: string]: unknown;
}

function RentalBills() {
    const { bills, filters } = usePage<BillsProps>().props;
    const currentStatus = filters.status || 'all';

    const formatCurrency = (amount?: number | string | null) => {
        const num = Number(amount);
        if (isNaN(num)) return '₱0.00';
        return new Intl.NumberFormat('en-PH', {
            style: 'currency',
            currency: 'PHP',
        }).format(num);
    };

    const formatDate = (dateString?: string | null) => {
        if (!dateString) return '—';
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return '—';
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    };

    const formatBillingPeriod = (bill: Bill) => {
        if (bill.billing_period_start && bill.billing_period_end) {
            const start = formatDate(bill.billing_period_start);
            const end = formatDate(bill.billing_period_end);
            if (start !== '—' && end !== '—') return `${start} - ${end}`;
        }
        if (bill.billing_month) {
            const date = new Date(bill.billing_month);
            if (!isNaN(date.getTime())) {
                return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
            }
        }
        if (bill.due_date) {
            const d = formatDate(bill.due_date);
            if (d !== '—') return `Due ${d}`;
        }
        return 'Monthly Rent';
    };

    const getStatusBadge = (status: string) => {
        const s = status.toLowerCase();
        if (s === 'paid') {
            return (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 border border-emerald-200 text-emerald-700 dark:bg-emerald-950/50 dark:border-emerald-800 dark:text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Paid
                </span>
            );
        }
        if (s === 'overdue') {
            return (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-50 border border-rose-200 text-rose-700 dark:bg-rose-950/50 dark:border-rose-800 dark:text-rose-400">
                    <XCircle className="w-3.5 h-3.5 animate-pulse" /> Overdue
                </span>
            );
        }
        return (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 border border-amber-200 text-amber-700 dark:bg-amber-950/50 dark:border-amber-800 dark:text-amber-400">
                <Clock className="w-3.5 h-3.5" /> Unpaid
            </span>
        );
    };

    const handleStatusFilter = (status: string) => {
        router.get(
            '/vendor/billing/bills',
            { status },
            { preserveState: true },
        );
    };

    const filterOptions = [
        { value: 'all', label: 'All Bills' },
        { value: 'unpaid', label: 'Unpaid' },
        { value: 'overdue', label: 'Overdue' },
        { value: 'paid', label: 'Paid' },
    ];

    return (
        <>
            <Head title="My Rental Bills" />
            <div className="w-full text-slate-900 dark:text-slate-100 transition-colors duration-300">
                <div className="mx-auto max-w-[1600px] space-y-2 sm:space-y-2.5">
                    {/* Header Card */}
                    <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-50 dark:bg-[#111827] shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.10)] p-4 sm:p-6 transition-colors duration-300">
                        <div className="flex flex-col gap-4">
                            <div className="flex items-center gap-3">
                                <Link href="/vendor/billing">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        aria-label="Back to billing dashboard"
                                        title="Back to billing dashboard"
                                        className="h-11 w-11 min-h-[44px] min-w-[44px] rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                                    >
                                        <ArrowLeft className="w-5 h-5" />
                                    </Button>
                                </Link>
                                <div>
                                    <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                                        <Receipt className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                                        My Rental Bills
                                    </h1>
                                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                                        Track, view timelines, and check due dates for your stall leases.
                                    </p>
                                </div>
                            </div>

                            {/* Status Filter Buttons */}
                            <div className="flex flex-wrap gap-2 pt-1">
                                {filterOptions.map((opt) => (
                                    <button
                                        key={opt.value}
                                        onClick={() => handleStatusFilter(opt.value)}
                                        className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold border transition-all duration-200 cursor-pointer select-none flex items-center justify-center ${
                                            currentStatus === opt.value
                                                ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/20'
                                                : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                                        }`}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Mobile Timeline View (< md screens) */}
                    <div className="md:hidden space-y-3">
                        <div className="flex items-center justify-between px-1">
                            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                                Billing Timeline
                            </span>
                            <span className="text-xs font-semibold text-slate-500">
                                {bills.total} records
                            </span>
                        </div>

                        {bills.data.length > 0 ? (
                            <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
                                {bills.data.map((bill) => {
                                    const isPaid = bill.status === 'paid';
                                    const isOverdue = bill.status === 'overdue';

                                    return (
                                        <div key={bill.bill_id} className="relative group">
                                            {/* Timeline Node Dot */}
                                            <div
                                                className={`absolute -left-6 top-4 w-3.5 h-3.5 rounded-full border-2 bg-white dark:bg-slate-900 z-10 transition-transform ${
                                                    isPaid
                                                        ? 'border-emerald-500 ring-4 ring-emerald-50 dark:ring-emerald-950/50'
                                                        : isOverdue
                                                          ? 'border-rose-500 ring-4 ring-rose-50 dark:ring-rose-950/50 animate-pulse'
                                                          : 'border-amber-500 ring-4 ring-amber-50 dark:ring-amber-950/50'
                                                }`}
                                            />

                                            {/* Card Content */}
                                            <Link
                                                href={`/vendor/billing/bills/${bill.bill_id}`}
                                                className={`block p-4 rounded-2xl border transition-all shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)] active:scale-[0.99] ${
                                                    isOverdue
                                                        ? 'bg-rose-50/40 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/50'
                                                        : isPaid
                                                          ? 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                                                          : 'bg-amber-50/40 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/50'
                                                }`}
                                            >
                                                <div className="flex items-start justify-between gap-2">
                                                    <div>
                                                        <div className="flex items-center gap-1.5 text-slate-900 dark:text-white font-extrabold text-sm">
                                                            <Store className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                                            {bill.rental?.stall?.stall_number
                                                                ? `Stall #${bill.rental.stall.stall_number}`
                                                                : 'Stall Lease'}
                                                        </div>
                                                        <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-1">
                                                            <Calendar className="w-3.5 h-3.5" />
                                                            {formatBillingPeriod(bill)}
                                                        </div>
                                                    </div>
                                                    {getStatusBadge(bill.status)}
                                                </div>

                                                <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                                                    <div>
                                                        <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                                                            Amount Due
                                                        </span>
                                                        <span className="text-base font-black text-slate-900 dark:text-white">
                                                            {formatCurrency(bill.amount ?? bill.amount_due)}
                                                        </span>
                                                    </div>

                                                    <div className="text-right">
                                                        <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                                                            Due Date
                                                        </span>
                                                        <span className={`text-xs font-bold ${isOverdue ? 'text-rose-600 dark:text-rose-400' : 'text-slate-700 dark:text-slate-300'}`}>
                                                            {formatDate(bill.due_date)}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="mt-3 flex items-center justify-end text-xs font-bold text-blue-600 dark:text-blue-400 min-h-[44px]">
                                                    <span className="flex items-center gap-1">
                                                        View Bill Statement <ChevronRight className="w-4 h-4" />
                                                    </span>
                                                </div>
                                            </Link>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="p-8 text-center bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
                                <AlertCircle className="w-10 h-10 text-slate-400 mx-auto mb-2 opacity-60" />
                                <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                                    No rental bills found
                                </p>
                                <p className="text-xs text-slate-400 mt-1">
                                    Try switching filters to view other billing statements.
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Desktop Bills Table (>= md screens) */}
                    <div className="hidden md:block bg-slate-50 dark:bg-[#161B26] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.10)]">
                        {bills.data.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="border-b border-slate-100 dark:border-slate-800 text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                                            <th scope="col" className="pb-3">Stall</th>
                                            <th scope="col" className="pb-3">Billing Period</th>
                                            <th scope="col" className="pb-3">Due Date</th>
                                            <th scope="col" className="pb-3">Amount Due</th>
                                            <th scope="col" className="pb-3">Status</th>
                                            <th scope="col" className="pb-3 text-right">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {bills.data.map((bill) => (
                                            <tr
                                                key={bill.bill_id}
                                                className="border-b border-slate-50 dark:border-slate-800/50 hover:bg-slate-50/50 dark:hover:bg-slate-900/30 text-xs transition-colors"
                                            >
                                                <td className="py-4 font-bold text-slate-900 dark:text-slate-100">
                                                    {bill.rental?.stall?.stall_number
                                                        ? `Stall #${bill.rental.stall.stall_number}`
                                                        : '—'}
                                                </td>
                                                <td className="py-4 text-slate-600 dark:text-slate-400 font-medium">
                                                    {formatBillingPeriod(bill)}
                                                </td>
                                                <td className="py-4 text-slate-600 dark:text-slate-400">
                                                    {formatDate(bill.due_date)}
                                                </td>
                                                <td className="py-4 font-extrabold text-slate-900 dark:text-white">
                                                    {formatCurrency(bill.amount ?? bill.amount_due)}
                                                </td>
                                                <td className="py-4">
                                                    {getStatusBadge(bill.status)}
                                                </td>
                                                <td className="py-4 text-right">
                                                    <Link href={`/vendor/billing/bills/${bill.bill_id}`}>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            aria-label={`View bill #${bill.bill_id} details`}
                                                            title="View Bill Details"
                                                            className="h-10 w-10 min-h-[40px] min-w-[40px] rounded-xl text-slate-500 hover:text-blue-600 hover:bg-blue-50 dark:text-slate-400 dark:hover:text-blue-400 dark:hover:bg-blue-950/50 cursor-pointer"
                                                        >
                                                            <Eye className="w-4 h-4" />
                                                        </Button>
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <p className="text-xs text-slate-500 text-center py-10">
                                No rent bills found matching this filter.
                            </p>
                        )}
                    </div>

                    {/* Pagination for both mobile & desktop */}
                    {bills.total > bills.per_page && (
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs text-slate-500 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.06)]">
                            <div>
                                Showing {bills.data.length} of {bills.total} entries
                            </div>
                            <div className="flex items-center flex-wrap gap-1">
                                {bills.links.map((link, index) => (
                                    <Link
                                        key={index}
                                        href={link.url || '#'}
                                        className={`min-h-[44px] min-w-[44px] flex items-center justify-center px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                                            link.active
                                                ? 'bg-blue-600 text-white shadow-sm'
                                                : link.url
                                                  ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                                                  : 'opacity-40 pointer-events-none'
                                        }`}
                                        dangerouslySetInnerHTML={{
                                            __html: link.label,
                                        }}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}

const breadcrumbs = [
    { title: 'Bills & Payments', href: '/vendor/billing' },
    { title: 'Rental Bills', href: '/vendor/billing/bills' },
];

RentalBills.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default RentalBills;
