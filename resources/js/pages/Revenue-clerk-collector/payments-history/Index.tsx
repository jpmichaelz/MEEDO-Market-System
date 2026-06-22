import { useMemo, useState } from 'react';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { Head, usePage } from '@inertiajs/react';
import PaymentHistoryModal from './PaymentHistoryModal';
import PaymentsHistoryFilters from './PaymentsHistoryFilters';
import PaymentsHistoryTable from './PaymentsHistoryTable';
import type { Payment, PaymentFilters } from './payment_types';
import { filterAndSortPayments } from './utils';

interface Transaction {
    type: 'payment' | 'bill';
    id: number;
    reference: string;
    vendor: {
        id: string;
        name: string;
        email: string;
    };
    stallNumber: string;
    establishment: string;
    amount: number;
    paymentMethod?: string;
    status: string;
    date: string;
    billNumber?: string;
    recordedBy?: {
        id: number;
        username: string;
        role: string;
    };
    createdAt: string;
}

interface PageProps {
    transactions: Transaction[];
    [key: string]: unknown;
}

const breadcrumbs = [
    {
        title: 'Dashboard',
        href: '/rcc/dashboard',
    },
    {
        title: 'Payments History',
        href: '/rcc/payments-history',
    },
];

const mapTransactionStatus = (
    transaction: Transaction,
): Payment['status'] => {
    if (transaction.type === 'payment') {
        return 'completed';
    }

    switch (transaction.status) {
        case 'paid':
        case 'completed':
            return 'completed';
        case 'partial':
            return 'Partial';
        case 'overdue':
            return 'overdue';
        case 'pending':
            return 'pending';
        default:
            return 'pending';
    }
};

const mapTransactionToPayment = (transaction: Transaction): Payment => ({
    id: transaction.id,
    referenceNumber: transaction.reference,
    vendorId: transaction.vendor.id,
    vendorName: transaction.vendor.name,
    vendorEmail: transaction.vendor.email,
    paymentType: 'rental',
    amount: transaction.amount,
    paymentMethod: transaction.paymentMethod ?? 'N/A',
    status: mapTransactionStatus(transaction),
    paymentDate: transaction.date,
    establishment: transaction.establishment,
    description: transaction.billNumber
        ? `Bill: ${transaction.billNumber}`
        : '',
    stallNumber: transaction.stallNumber,
    dueDate: transaction.date,
    createdAt: transaction.createdAt,
});

export default function PaymentsHistory() {
    const { transactions } = usePage<PageProps>().props;
    const [selectedPayment, setSelectedPayment] = useState<Payment | null>(
        null,
    );
    const [filters, setFilters] = useState<PaymentFilters>({
        search: '',
        statusFilter: '',
        typeFilter: '',
        establishment: '',
        dateSort: '',
        alphabeticalSort: '',
    });

    const updateFilter = (key: string, value: string) => {
        setFilters((prev) => ({ ...prev, [key]: value }));
    };

    const payments = useMemo(
        () => transactions.map(mapTransactionToPayment),
        [transactions],
    );

    const filteredPayments = useMemo(
        () => filterAndSortPayments(payments, filters),
        [payments, filters],
    );

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Payments History" />
            <div className="p-2 sm:p-4 bg-slate-100 dark:bg-gray-900 space-y-4 transition-colors duration-300">
                <div className="mx-auto max-w-7xl space-y-6">
                    <div className="rounded-2xl bg-white/90 dark:bg-gray-800/90 p-4 shadow-xl border border-white/20 dark:border-gray-700/30 backdrop-blur-xl transition-all duration-300">
                        <div className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border border-blue-200 dark:border-blue-700/30 rounded-xl p-4 sm:p-6 mb-4 sm:mb-6">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                <div>
                                    <h1 className="text-xl sm:text-2xl font-bold text-blue-900 dark:text-blue-100">
                                        Payments History
                                    </h1>
                                    <p className="text-xs sm:text-sm text-blue-700 dark:text-blue-300 mt-1">
                                        View vendor payment records. Use View for
                                        full transaction details.
                                    </p>
                                </div>
                                <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                                    <span className="px-3 py-1 bg-blue-600 text-white rounded-full text-xs sm:text-sm font-medium shadow-lg w-fit sm:w-auto text-center">
                                        {filteredPayments.length} of{' '}
                                        {transactions.length} Transactions
                                    </span>
                                </div>
                            </div>
                        </div>

                        <PaymentsHistoryFilters
                            filters={filters}
                            onFilterChange={updateFilter}
                        />

                        <PaymentsHistoryTable
                            filteredPayments={filteredPayments}
                            setSelectedPayment={setSelectedPayment}
                        />
                    </div>
                </div>
            </div>

            <PaymentHistoryModal
                selectedPayment={selectedPayment}
                setSelectedPayment={setSelectedPayment}
                allPayments={payments}
            />
        </AppSidebarLayout>
    );
}
