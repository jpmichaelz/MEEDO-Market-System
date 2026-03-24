import { Head, usePage } from '@inertiajs/react';
import { useMemo, useState } from 'react';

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

export default function PaymentTransactionIndex() {
    const page = usePage<{ payments: Payment[] }>();
    const initialPayments = useMemo(
        () => page.props.payments || [],
        [page.props.payments],
    );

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
        const establishment = (payment.establishment || '').toLowerCase();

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
            <Head title="Payment Transactions" />
            <div className="min-h-screen bg-slate-50 dark:bg-[#0F111A] text-slate-900 dark:text-white p-4 md:p-8 transition-colors duration-300">
                <div className="mx-auto max-w-7xl space-y-6">
                    {/* Main unified container – everything list-related */}
                    <div className="rounded-2xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-2xl overflow-hidden transition-colors duration-300">
                        {/* Header section - Tinted Glassmorphism (emerald money theme) */}
                        <div className="relative border-b border-emerald-500/10 dark:border-emerald-500/20 bg-emerald-50/40 dark:bg-emerald-900/10 px-6 py-4 backdrop-blur-xl transition-colors duration-300">
                            {/* The 'Sheen' - makes it look like polished glass */}
                            <div className="absolute inset-0 bg-gradient-to-b from-white/40 dark:from-white/5 to-transparent pointer-events-none" />

                            <div className="relative flex items-center justify-between gap-4">
                                {/* Title + Subtext */}
                                <div className="flex flex-col">
                                    <div className="flex items-center gap-3">
                                        <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white transition-colors duration-300">
                                            Payment Transactions
                                        </h1>
                                        <span className="rounded-md bg-emerald-600/10 dark:bg-emerald-500/20 border border-emerald-600/20 dark:border-emerald-500/30 px-2 py-0.5 text-xs font-bold text-emerald-700 dark:text-emerald-400 transition-colors duration-300">
                                            {sortedPayments.length} Total
                                        </span>
                                    </div>
                                    <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mt-0.5 transition-colors duration-300">
                                        Track, verify, and reconcile vendor
                                        payments securely.
                                    </p>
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
