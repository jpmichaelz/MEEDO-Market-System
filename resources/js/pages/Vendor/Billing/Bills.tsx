import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    CheckCircle,
    Clock,
    Eye,
    Receipt,
    XCircle,
} from 'lucide-react';
import React from 'react';

import { Button } from '@/components/ui/button';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';

interface Bill {
    bill_id: number;
    billing_period_start: string;
    billing_period_end: string;
    amount: string | number;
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

    const formatCurrency = (amount: number | string) => {
        return new Intl.NumberFormat('en-PH', {
            style: 'currency',
            currency: 'PHP',
        }).format(Number(amount));
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    };

    const getStatusBadge = (status: string) => {
        const s = status.toLowerCase();
        if (s === 'paid') {
            return (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 border border-emerald-200 text-emerald-700 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-400">
                    <CheckCircle className="w-3 h-3" /> Paid
                </span>
            );
        }
        if (s === 'overdue') {
            return (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 border border-rose-200 text-rose-700 dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-400">
                    <XCircle className="w-3 h-3 animate-pulse" /> Overdue
                </span>
            );
        }
        return (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 border border-amber-200 text-amber-700 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-400">
                <Clock className="w-3 h-3" /> Unpaid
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
            <div className="p-1.5 sm:p-2 md:p-2.5 bg-slate-100/90 dark:bg-[#0b0f19] transition-colors duration-300 min-h-screen">
                <div className="mx-auto max-w-[1600px] space-y-3 sm:space-y-4">
                    {/* Header Card */}
                    <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-gradient-to-b from-slate-50/80 via-white to-slate-50/80 dark:from-[#111827] dark:via-[#0e1422] dark:to-[#111827] shadow-xs p-3 sm:p-4 transition-colors duration-300">
                        <div className="flex flex-col gap-4 mb-4">
                            <div className="flex items-center gap-2">
                                <Link href="/vendor/billing">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-8 w-8 rounded-lg text-slate-500 hover:text-slate-800 cursor-pointer"
                                    >
                                        <ArrowLeft className="w-4 h-4" />
                                    </Button>
                                </Link>
                                <div>
                                    <h1 className="text-lg sm:text-xl font-bold text-blue-900 dark:text-blue-100 flex items-center gap-2">
                                        <Receipt className="w-5 h-5" /> My
                                        Rental Bills
                                    </h1>
                                    <p className="text-xs text-blue-700 dark:text-blue-300 mt-0.5">
                                        Track and review all monthly billing
                                        records for your stall leases.
                                    </p>
                                </div>
                            </div>

                            {/* Status Filter Buttons */}
                            <div className="flex flex-wrap gap-1.5">
                                {filterOptions.map((opt) => (
                                    <button
                                        key={opt.value}
                                        onClick={() =>
                                            handleStatusFilter(opt.value)
                                        }
                                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all duration-200 cursor-pointer ${
                                            currentStatus === opt.value
                                                ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                                                : 'bg-white dark:bg-slate-900 border-slate-250 dark:border-slate-800 text-slate-650 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800'
                                        }`}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Bills List Table */}
                        <div className="bg-white dark:bg-[#161B26] border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-2xs">
                            {bills.data.length > 0 ? (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="border-b border-slate-100 dark:border-slate-800 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                                                <th className="pb-2">Stall</th>
                                                <th className="pb-2">
                                                    Billing Period
                                                </th>
                                                <th className="pb-2">
                                                    Due Date
                                                </th>
                                                <th className="pb-2">
                                                    Amount Due
                                                </th>
                                                <th className="pb-2">Status</th>
                                                <th className="pb-2 text-right">
                                                    Action
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {bills.data.map((bill) => (
                                                <tr
                                                    key={bill.bill_id}
                                                    className="border-b border-slate-50 dark:border-slate-800/50 hover:bg-slate-50/50 dark:hover:bg-slate-900/30 text-xs transition-colors"
                                                >
                                                    <td className="py-3 font-semibold text-slate-900 dark:text-slate-100">
                                                        {bill.rental?.stall
                                                            ?.stall_number
                                                            ? `Stall #${bill.rental.stall.stall_number}`
                                                            : '—'}
                                                    </td>
                                                    <td className="py-3 text-slate-600 dark:text-slate-400 font-medium">
                                                        {formatDate(
                                                            bill.billing_period_start,
                                                        )}{' '}
                                                        -{' '}
                                                        {formatDate(
                                                            bill.billing_period_end,
                                                        )}
                                                    </td>
                                                    <td className="py-3 text-slate-600 dark:text-slate-400">
                                                        {formatDate(
                                                            bill.due_date,
                                                        )}
                                                    </td>
                                                    <td className="py-3 font-semibold text-slate-850 dark:text-white">
                                                        {formatCurrency(
                                                            bill.amount,
                                                        )}
                                                    </td>
                                                    <td className="py-3">
                                                        {getStatusBadge(
                                                            bill.status,
                                                        )}
                                                    </td>
                                                    <td className="py-3 text-right">
                                                        <Link
                                                            href={`/vendor/billing/bills/${bill.bill_id}`}
                                                        >
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                className="h-7 w-7 rounded-lg text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 cursor-pointer"
                                                            >
                                                                <Eye className="w-3.5 h-3.5" />
                                                            </Button>
                                                        </Link>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <p className="text-xs text-slate-500 text-center py-8">
                                    No rent bills found matching this filter.
                                </p>
                            )}

                            {/* Pagination */}
                            {bills.total > bills.per_page && (
                                <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500">
                                    <div>
                                        Showing {bills.data.length} of{' '}
                                        {bills.total} entries
                                    </div>
                                    <div className="flex items-center space-x-1">
                                        {bills.links.map((link, index) => (
                                            <Link
                                                key={index}
                                                href={link.url || '#'}
                                                className={`px-2.5 py-1 rounded text-xs transition-colors ${
                                                    link.active
                                                        ? 'bg-blue-600 text-white font-medium'
                                                        : link.url
                                                          ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                                                          : 'opacity-50 pointer-events-none'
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
