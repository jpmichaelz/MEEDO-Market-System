import { Head, usePage } from '@inertiajs/react';
import { useState } from 'react';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';
import type { Payment, PaymentFilters } from './payment_types';
import PaymentHistoryModal from './PaymentHistoryModal';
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
        establishment: '',
        dateSort: '',
        alphabeticalSort: '',
    });
    const [selectedPayment, setSelectedPayment] = useState<Payment | null>(
        null,
    );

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
                .includes(filters.search.toLowerCase()) ||
            (payment.stallNumber &&
                payment.stallNumber
                    .toLowerCase()
                    .includes(filters.search.toLowerCase())) ||
            (payment.establishment &&
                payment.establishment
                    .toLowerCase()
                    .includes(filters.search.toLowerCase()));

        const matchesStatus =
            filters.statusFilter === 'all' ||
            payment.status === filters.statusFilter;
        const matchesType =
            filters.typeFilter === 'all' ||
            payment.paymentType === filters.typeFilter;
        const matchesEstablishment =
            !filters.establishment ||
            payment.establishment === filters.establishment;

        return (
            matchesSearch &&
            matchesStatus &&
            matchesType &&
            matchesEstablishment
        );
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
        .filter((p) => p.status === 'overdue')
        .reduce((sum, p) => sum + p.amount, 0);

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Payments History" />
            <div className="p-2 sm:p-4 bg-slate-100 dark:bg-gray-900 space-y-4 transition-colors duration-300">
                <div className="mx-auto max-w-7xl space-y-6">
                    {/* Main unified container – everything list-related */}
                    <div className="rounded-2xl bg-white/90 dark:bg-gray-800/90 p-4 shadow-xl border border-white/20 dark:border-gray-700/30 backdrop-blur-xl transition-all duration-300">
                        {/* Full-width header inside container */}
                        <div className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border border-blue-200 dark:border-blue-700/30 rounded-xl p-4 sm:p-6 mb-4 sm:mb-6">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                <div>
                                    <h1 className="text-xl sm:text-2xl font-bold text-blue-900 dark:text-blue-100">
                                        Payments History
                                    </h1>
                                    <p className="text-xs sm:text-sm text-blue-700 dark:text-blue-300 mt-1">
                                        View and manage all payment transactions
                                        history.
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
                                        {filteredPayments.length} Transactions
                                    </span>
                                </div>
                            </div>
                        </div>
                        {/* Filters Section */}
                        <PaymentsHistoryFilters
                            filters={filters}
                            onFilterChange={handleFilterChange}
                        />

                        {/* Table Section */}
                        <div>
                            <PaymentsHistoryTable
                                filteredPayments={filteredPayments}
                                selectedPayment={selectedPayment}
                                setSelectedPayment={setSelectedPayment}
                            />
                        </div>

                        {/* Payment Details Modal */}
                        <PaymentHistoryModal
                            selectedPayment={selectedPayment}
                            setSelectedPayment={setSelectedPayment}
                        />
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
