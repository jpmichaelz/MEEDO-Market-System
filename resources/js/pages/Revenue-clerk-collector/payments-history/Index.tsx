import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';
import { Head, usePage } from '@inertiajs/react';
import { useState } from 'react';
import type { Payment, PaymentFilters } from './payment_types';
import PaymentsHistoryFilters from './PaymentsHistoryFilters';
import PaymentsHistoryTable from './PaymentsHistoryTable';
import { formatCurrency } from './utils';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/rcc/dashboard',
    },
    {
        title: 'Payments History',
        href: '/rcc/payments-history',
    },
];

interface PageProps {
    payments: Payment[];
    [key: string]: unknown;
}

export default function PaymentsHistory() {
    const { payments } = usePage<PageProps>().props;
    const [filters, setFilters] = useState<PaymentFilters>({
        search: '',
        statusFilter: 'all',
        typeFilter: 'all',
    });

    // Filter payments
    const filteredPayments = payments.filter((payment) => {
        const matchesSearch =
            payment.referenceNumber
                .toLowerCase()
                .includes(filters.search.toLowerCase()) ||
            payment.vendorName
                .toLowerCase()
                .includes(filters.search.toLowerCase()) ||
            payment.vendorEmail
                .toLowerCase()
                .includes(filters.search.toLowerCase());

        const matchesStatus =
            filters.statusFilter === 'all' ||
            payment.status === filters.statusFilter;
        const matchesType =
            filters.typeFilter === 'all' ||
            payment.paymentType === filters.typeFilter;

        return matchesSearch && matchesStatus && matchesType;
    });

    const handleFilterChange = (key: string, value: string) => {
        setFilters((prev) => ({
            ...prev,
            [key]: value,
        }));
    };

    const totalCompleted = payments
        .filter((p) => p.status === 'completed')
        .reduce((sum, p) => sum + p.amount, 0);

    const totalPending = payments
        .filter((p) => p.status === 'pending')
        .reduce((sum, p) => sum + p.amount, 0);

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Payments History" />
            <div className="min-h-screen bg-slate-50 dark:bg-[#0F111A] text-slate-900 dark:text-white p-4 md:p-4 transition-colors duration-300">
                <div className="mx-auto max-w-7xl space-y-6">
                    {/* Main unified container */}
                    <div className="rounded-2xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-2xl overflow-hidden transition-colors duration-300">
                        {/* Header Section */}
                        <div className="relative border-b border-blue-500/10 dark:border-blue-500/20 bg-blue-50/40 dark:bg-blue-900/10 px-6 py-4 backdrop-blur-xl transition-colors duration-300">
                            {/* The 'Sheen' - makes it look like polished glass */}
                            <div className="absolute inset-0 bg-gradient-to-b from-white/40 dark:from-white/5 to-transparent pointer-events-none" />

                            <div className="relative flex items-center justify-between gap-4">
                                {/* Title + Subtext */}
                                <div className="flex flex-col">
                                    <div className="flex items-center gap-3">
                                        <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white transition-colors duration-300">
                                            Payments History
                                        </h1>
                                        <span className="rounded-md bg-blue-600/10 dark:bg-blue-500/20 border border-blue-600/20 dark:border-blue-500/30 px-2 py-0.5 text-xs font-bold text-blue-700 dark:text-blue-400 transition-colors duration-300">
                                            {filteredPayments.length}{' '}
                                            Transactions
                                        </span>
                                    </div>
                                    <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mt-0.5 transition-colors duration-300">
                                        View and manage all payment transactions
                                        history.
                                    </p>
                                </div>

                                {/* Summary Stats */}
                                <div className="flex items-center gap-4">
                                    <div className="text-right">
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            Total Completed
                                        </p>
                                        <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                                            {formatCurrency(totalCompleted)}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            Total Pending
                                        </p>
                                        <p className="text-sm font-bold text-amber-600 dark:text-amber-400">
                                            {formatCurrency(totalPending)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Filters Section */}
                        <PaymentsHistoryFilters
                            filters={filters}
                            onFilterChange={handleFilterChange}
                        />

                        {/* Table Section */}
                        <div className="p-6">
                            <PaymentsHistoryTable
                                filteredPayments={filteredPayments}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
