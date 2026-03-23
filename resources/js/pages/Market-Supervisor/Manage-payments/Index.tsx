import { Head, usePage } from '@inertiajs/react';
import { useMemo, useState } from 'react';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { Payment, PaymentFilters } from './payment_types';
import PaymentFilter from './PaymentFilter';
import PaymentTableList from './PaymentTableList';

const breadcrumbs = [
    { title: 'Manage Payments', href: '/market-supervisor/manage-payments' },
];

export default function ManagePayments() {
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
        const vendorName =
            `${payment.rental.vendor.first_name} ${payment.rental.vendor.last_name}`.toLowerCase();
        const vendorEmail = payment.rental.vendor.email.toLowerCase();
        const stallNumber = payment.rental.stall.stall_number.toLowerCase();
        const establishment = payment.rental.stall.establishment.toLowerCase();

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
                // Calculate partial payments: sum of payments < total amount due
                const rentalPayments = initialPayments.filter(
                    (p) => p.rental.id === payment.rental.id,
                );
                const totalPaid = rentalPayments.reduce(
                    (sum, p) => sum + p.amount,
                    0,
                );
                return totalPaid > 0 && totalPaid < payment.rental.total_amount;
            }
            if (filters.paymentStatus === 'paid') {
                // Calculate fully paid: sum of payments >= total amount due
                const rentalPayments = initialPayments.filter(
                    (p) => p.rental.id === payment.rental.id,
                );
                const totalPaid = rentalPayments.reduce(
                    (sum, p) => sum + p.amount,
                    0,
                );
                return totalPaid >= payment.rental.total_amount;
            }
            if (filters.paymentStatus === 'unpaid') {
                // Calculate unpaid: no payments made
                const rentalPayments = initialPayments.filter(
                    (p) => p.rental.id === payment.rental.id,
                );
                return rentalPayments.length === 0;
            }
            if (filters.paymentStatus === 'overdue') {
                // Calculate overdue: unpaid rentals with passed due date
                const rentalPayments = initialPayments.filter(
                    (p) => p.rental.id === payment.rental.id,
                );
                const totalPaid = rentalPayments.reduce(
                    (sum, p) => sum + p.amount,
                    0,
                );
                const isUnpaid = rentalPayments.length === 0;
                const isPastDue =
                    new Date(payment.rental.end_date) < new Date();
                return (
                    (isUnpaid || totalPaid < payment.rental.total_amount) &&
                    isPastDue
                );
            }
            return payment.rental.payment_status === filters.paymentStatus;
        }
        return true;
    });

    // Apply sorting
    const sortedPayments = [...finalPayments].sort((a, b) => {
        // Alphabetical sorting
        if (filters.alphabeticalSort) {
            const nameA =
                `${a.rental.vendor.first_name} ${a.rental.vendor.last_name}`.toLowerCase();
            const nameB =
                `${b.rental.vendor.first_name} ${b.rental.vendor.last_name}`.toLowerCase();
            return filters.alphabeticalSort === 'asc'
                ? nameA.localeCompare(nameB)
                : nameB.localeCompare(nameA);
        }

        // Date sorting
        if (filters.dateSort) {
            const dateA = new Date(a.created_at).getTime();
            const dateB = new Date(b.created_at).getTime();
            return filters.dateSort === 'asc' ? dateA - dateB : dateB - dateA;
        }

        return 0;
    });

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Manage Payments" />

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
                                            Payment Management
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

                        <PaymentFilter
                            filters={filters}
                            onFilterChange={updateFilter}
                        />

                        {/* Payments Table */}
                        <PaymentTableList payments={sortedPayments} />
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
