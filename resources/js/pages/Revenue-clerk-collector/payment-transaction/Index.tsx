import { usePage } from '@inertiajs/react';
import { useMemo, useState } from 'react';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';
import type { Payment, PaymentFilters } from './payment_types';
import PaymentTransactionFilter from './PaymentTransactionFilter';
import PaymentTransactionList from './PaymentTransactionList';

// Format currency
const formatCurrency = (amount: number, currency: string = 'PHP') => {
    return new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: currency,
    }).format(amount);
};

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

export default function PaymentTransactionIndex() {
    const page = usePage<{ payments: Payment[]; totalCompleted: number }>();
    const initialPayments = useMemo(
        () => page.props.payments || [],
        [page.props.payments],
    );
    const totalCompleted = page.props.totalCompleted || 0;

    const [filters, setFilters] = useState<PaymentFilters>({
        search: '',
        alphabeticalSort: '',
        dateSort: '',
        paymentStatus: '',
    });

    const updateFilter = (key: string, value: string) => {
        setFilters((prev) => ({ ...prev, [key]: value }));
    };

    // Client-side filtering for search
    const filteredPayments = initialPayments.filter((payment) => {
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

        return (
            vendorName.includes(searchLower) ||
            vendorEmail.includes(searchLower) ||
            stallNumber.includes(searchLower) ||
            establishment.includes(searchLower)
        );
    });

    // Apply other filters
    const finalPayments = filteredPayments.filter((payment) => {
        if (filters.paymentStatus) {
            if (filters.paymentStatus === 'partial') {
                return payment.status === 'partial';
            }
            if (filters.paymentStatus === 'paid') {
                return payment.status === 'completed';
            }
            if (filters.paymentStatus === 'unpaid') {
                return payment.status === 'pending';
            }
            if (filters.paymentStatus === 'overdue') {
                // For overdue, we need to check if payment is pending AND past due date
                // Since we don't have due date info in flat structure,
                // we'll treat pending payments as potentially overdue
                return payment.status === 'pending';
            }
            return payment.status === filters.paymentStatus;
        }
        return true;
    });

    // Apply sorting
    const sortedPayments = [...finalPayments].sort((a, b) => {
        // Alphabetical sorting
        if (filters.alphabeticalSort) {
            const nameA = a.vendorName.toLowerCase();
            const nameB = b.vendorName.toLowerCase();
            return filters.alphabeticalSort === 'asc'
                ? nameA.localeCompare(nameB)
                : nameB.localeCompare(nameA);
        }

        // Date sorting
        if (filters.dateSort) {
            const dateA = new Date(a.createdAt).getTime();
            const dateB = new Date(b.createdAt).getTime();
            return filters.dateSort === 'asc' ? dateA - dateB : dateB - dateA;
        }

        return 0;
    });

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <div className="p-2 sm:p-3 md:p-4 bg-slate-100 dark:bg-gray-900 space-y-4 sm:space-y-6 transition-colors duration-300">
                <div className="mx-auto max-w-7xl space-y-3 sm:space-y-4">
                    {/* Main unified container – everything list-related */}
                    <div className="rounded-xl sm:rounded-2xl bg-white/90 dark:bg-gray-800/90 p-3 sm:p-4 shadow-lg sm:shadow-xl border border-white/20 dark:border-gray-700/30 backdrop-blur-xl transition-all duration-300">
                        {/* Full-width header inside container */}
                        <div className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border border-blue-200 dark:border-blue-700/30 rounded-xl p-4 sm:p-6 mb-4 sm:mb-6">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                <div>
                                    <h1 className="text-xl sm:text-2xl font-bold text-blue-900 dark:text-blue-100">
                                        Payment Transactions
                                    </h1>
                                    <p className="text-xs sm:text-sm text-blue-700 dark:text-blue-300 mt-1">
                                        Track, verify, and reconcile vendor
                                        payments securely.
                                    </p>
                                </div>
                                <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                                    <div className="text-left sm:text-right">
                                        <p className="text-xs text-green-600 dark:text-green-400">
                                            Total Completed
                                        </p>
                                        <p className="text-sm font-bold text-green-700 dark:text-green-300">
                                            {formatCurrency(totalCompleted)}
                                        </p>
                                    </div>
                                    <span className="px-3 py-1 bg-blue-600 text-white rounded-full text-xs sm:text-sm font-medium shadow-lg w-fit sm:w-auto text-center">
                                        {sortedPayments.length} Transactions
                                    </span>
                                </div>
                            </div>
                        </div>
                        <PaymentTransactionFilter
                            filters={filters}
                            onFilterChange={updateFilter}
                        />

                        {/* Payment Transactions Table */}
                        <PaymentTransactionList payments={sortedPayments} />
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
