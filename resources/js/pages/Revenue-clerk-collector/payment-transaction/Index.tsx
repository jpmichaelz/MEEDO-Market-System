import { Head, usePage } from '@inertiajs/react';
import { useState } from 'react';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';
import type { Payment, PaymentFilters } from './payment_types';
import PaymentTransactionFilter from './PaymentTransactionFilter';
import PaymentTransactionList from './PaymentTransactionList';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/rcc/dashboard',
    },
    {
        title: 'Payment Transactions',
        href: '/rcc/payment-transaction',
    },
];

function PaymentTransactionIndex() {
    const page = usePage<{
        payments: Payment[];
        totalCompleted: number;
    }>();

    const payments = page.props.payments || [];

    const [filters, setFilters] = useState<PaymentFilters>({
        search: '',
        alphabeticalSort: '',
        dateSort: '',
        paymentStatus: '',
        paymentCategory: '',
        dateFilter: '',
    });
    const updateFilter = (key: string, value: string) => {
        setFilters((prev) => ({ ...prev, [key]: value }));
    };

    // Client-side filtering for search across all recorded payments
    const searchFilteredPayments = payments.filter((payment) => {
        if (!filters.search) return true;

        const searchLower = filters.search.toLowerCase();
        const vendorName = payment.vendorName.toLowerCase();
        const vendorEmail = payment.vendorEmail.toLowerCase();
        const stallNumber = (payment.stallNumber || '').toLowerCase();
        const establishment =
            'establishment' in payment
                ? (
                      payment as Payment & { establishment?: string }
                  ).establishment?.toLowerCase() || ''
                : '';
        const orNumber = (payment.orNumber || '').toLowerCase();

        return (
            vendorName.includes(searchLower) ||
            vendorEmail.includes(searchLower) ||
            stallNumber.includes(searchLower) ||
            establishment.includes(searchLower) ||
            orNumber.includes(searchLower)
        );
    });

    // Apply payment status filter
    const statusFiltered = searchFilteredPayments.filter((payment) => {
        if (filters.paymentStatus) {
            if (filters.paymentStatus === 'action_required') {
                return !!payment.isPendingSecurityDeposit;
            }
            if (filters.paymentStatus === 'partial') {
                return payment.status === 'partial';
            }
            if (filters.paymentStatus === 'paid') {
                return payment.status === 'completed';
            }
            if (filters.paymentStatus === 'unpaid') {
                return (
                    payment.status === 'pending' &&
                    !payment.isPendingSecurityDeposit
                );
            }
            if (filters.paymentStatus === 'overdue') {
                return payment.status === 'overdue';
            }
            if (filters.paymentStatus === 'voided') {
                return payment.isVoided === true || payment.status === 'voided';
            }
            if (filters.paymentStatus === 'advance') {
                return (
                    payment.isAdvance === true ||
                    payment.status === 'advance' ||
                    payment.paymentTransactionType === 'advance_payment'
                );
            }
            return payment.status === filters.paymentStatus;
        }
        return true;
    });

    // Apply payment category filter (Security Deposit / Advance Payment / Monthly Rental / Voided)
    const categoryFiltered = statusFiltered.filter((payment) => {
        if (!filters.paymentCategory) return true;

        if (filters.paymentCategory === 'voided') {
            return payment.isVoided === true || payment.status === 'voided';
        }

        return payment.paymentTransactionType === filters.paymentCategory;
    });

    // Apply date scope filter (today, this_month)
    const dateScopedFiltered = categoryFiltered.filter((payment) => {
        if (!filters.dateFilter) return true;

        const pDate = payment.paymentDate || (payment.createdAt ? payment.createdAt.slice(0, 10) : null);
        if (!pDate) return false;

        const todayStr = new Date().toISOString().slice(0, 10);

        if (filters.dateFilter === 'today') {
            return pDate.startsWith(todayStr);
        }

        if (filters.dateFilter === 'this_month') {
            return pDate.slice(0, 7) === todayStr.slice(0, 7);
        }

        return true;
    });

    // Apply sorting
    const sortedPayments = [...dateScopedFiltered].sort((a, b) => {
        // Alphabetical sorting
        if (filters.alphabeticalSort) {
            const nameA = a.vendorName.toLowerCase();
            const nameB = b.vendorName.toLowerCase();
            return filters.alphabeticalSort === 'asc'
                ? nameA.localeCompare(nameB)
                : nameB.localeCompare(nameA);
        }

        // Date sorting (ASC = newest first, DESC = oldest first)
        if (filters.dateSort) {
            const dateA = new Date(a.createdAt || a.paymentDate || 0).getTime();
            const dateB = new Date(b.createdAt || b.paymentDate || 0).getTime();
            if (dateA !== dateB) {
                return filters.dateSort === 'asc' ? dateB - dateA : dateA - dateB;
            }
            return filters.dateSort === 'asc'
                ? (b.paymentId ?? b.id ?? 0) - (a.paymentId ?? a.id ?? 0)
                : (a.paymentId ?? a.id ?? 0) - (b.paymentId ?? b.id ?? 0);
        }

        // Default sort: newest transactions first
        const timeA = new Date(a.createdAt || a.paymentDate || 0).getTime();
        const timeB = new Date(b.createdAt || b.paymentDate || 0).getTime();
        if (timeB !== timeA) return timeB - timeA;
        return (b.paymentId ?? b.id ?? 0) - (a.paymentId ?? a.id ?? 0);
    });

    return (
        <div className="w-full space-y-2 sm:space-y-2.5">
            <Head title="Payment Transactions" />
            {/* Main unified container – clearly elevated from background with depth */}
            <div className="rounded-xl border border-slate-200/80 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-sm dark:shadow-xl overflow-hidden transition-colors duration-300">
                {/* Seamless header bar */}
                <div className="border-b border-blue-500/20 dark:border-blue-400/20 bg-gradient-to-r from-blue-50/70 via-blue-50/40 to-indigo-50/60 dark:from-blue-950/40 dark:via-blue-900/10 dark:to-indigo-950/30 px-3.5 sm:px-4 py-3 sm:py-3.5 transition-colors duration-300">
                    <div>
                        <h1 className="text-lg sm:text-xl font-bold text-blue-900 dark:text-blue-100">
                            Payment Transactions Terminal
                        </h1>
                        <p className="text-xs text-blue-700 dark:text-blue-300 mt-0.5">
                            Track, verify, and reconcile vendor payments
                            with Accountable Form 51 issuance.
                        </p>
                    </div>
                </div>

                {/* Sub-header info bar */}
                <div className="bg-slate-50/60 dark:bg-[#121620]/60 px-3 sm:px-4 py-2 sm:py-2.5 border-b border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-colors">
                    <div className="flex items-center justify-between sm:justify-start gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                            <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
                            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 truncate">
                                Payment Records Ledger
                            </span>
                        </div>
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 shrink-0">
                            {sortedPayments.length} records
                        </span>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-1.5 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-medium pt-1.5 sm:pt-0 border-t border-slate-200/60 dark:border-slate-800/60 sm:border-0">
                        <span>Total Settled Collections:</span>
                        <span className="font-bold text-slate-900 dark:text-white font-mono px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/50">
                            ₱
                            {Number(
                                page.props.totalCompleted || 0,
                            ).toLocaleString('en-US', {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                            })}
                        </span>
                    </div>
                </div>

                <PaymentTransactionFilter
                    filters={filters}
                    onFilterChange={updateFilter}
                />

                {/* Payment Transactions Read-Only List & Table */}
                <div className="px-3 sm:px-4 pb-4">
                    <PaymentTransactionList
                        payments={sortedPayments}
                        onPaymentVoided={() => {
                            // Reload page data cleanly on void without full refresh
                            window.location.reload();
                        }}
                    />
                </div>
            </div>
        </div>
    );
}

PaymentTransactionIndex.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default PaymentTransactionIndex;
