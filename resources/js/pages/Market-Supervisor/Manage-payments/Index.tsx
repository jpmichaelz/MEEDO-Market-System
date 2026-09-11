import { Head, usePage } from '@inertiajs/react';
import { useMemo, useState } from 'react';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { VendorPaymentFilters, VendorPaymentRow } from './payment_types';
import PaymentFilter from './PaymentFilter';
import { PaymentSummaryCards } from './PaymentSummaryCards';
import PaymentTableList from './PaymentTableList';

const breadcrumbs = [
    { title: 'Manage Payments', href: '/market-supervisor/manage-payments' },
];

export default function ManagePayments() {
    const page = usePage<{ vendors: VendorPaymentRow[] }>();
    const initialVendors = useMemo(
        () => page.props.vendors || [],
        [page.props.vendors],
    );

    const [filters, setFilters] = useState<VendorPaymentFilters>({
        search: '',
        alphabeticalSort: '',
        payerRating: '',
    });

    const updateFilter = (key: string, value: string) => {
        setFilters((prev) => ({ ...prev, [key]: value }));
    };

    const resetFilters = () => {
        setFilters({
            search: '',
            alphabeticalSort: '',
            payerRating: '',
        });
    };

    const filteredVendors = initialVendors.filter((vendor) => {
        if (
            filters.payerRating &&
            vendor.payer_rating !== filters.payerRating
        ) {
            return false;
        }

        if (!filters.search) {
            return true;
        }

        const searchLower = filters.search.toLowerCase();
        const vendorName =
            `${vendor.first_name} ${vendor.last_name}`.toLowerCase();
        const vendorEmail = (vendor.email ?? '').toLowerCase();

        return (
            vendorName.includes(searchLower) ||
            vendorEmail.includes(searchLower)
        );
    });

    const sortedVendors = useMemo(() => {
        const ratingPriority: Record<string, number> = {
            good: 3,
            neutral: 2,
            bad: 1,
        };

        const getVendorPaymentScore = (v: VendorPaymentRow) => {
            return v.active_stalls.reduce(
                (sum, s) => sum + (s.payments ? s.payments.length : 0),
                0,
            );
        };

        return [...filteredVendors].sort((a, b) => {
            if (filters.alphabeticalSort) {
                const nameA = `${a.first_name} ${a.last_name}`.toLowerCase();
                const nameB = `${b.first_name} ${b.last_name}`.toLowerCase();

                return filters.alphabeticalSort === 'asc'
                    ? nameA.localeCompare(nameB)
                    : nameB.localeCompare(nameA);
            }

            // Default Smart Performance Sort: Good Payers first (Top 1, 2, 3), then Neutral, then Bad
            const priorityA = ratingPriority[a.payer_rating] ?? 0;
            const priorityB = ratingPriority[b.payer_rating] ?? 0;

            if (priorityA !== priorityB) {
                return priorityB - priorityA;
            }

            // Within good payers, rank by total recorded payments count descending
            if (a.payer_rating === 'good' && b.payer_rating === 'good') {
                const scoreA = getVendorPaymentScore(a);
                const scoreB = getVendorPaymentScore(b);
                if (scoreB !== scoreA) {
                    return scoreB - scoreA;
                }
            }

            const nameA = `${a.first_name} ${a.last_name}`.toLowerCase();
            const nameB = `${b.first_name} ${b.last_name}`.toLowerCase();
            return nameA.localeCompare(nameB);
        });
    }, [filteredVendors, filters.alphabeticalSort]);

    return (
        <>
            <Head title="Manage Payments" />

            <div className="min-h-screen bg-slate-100/80 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 p-1 sm:p-1.5 md:p-2 transition-colors duration-300">
                <div className="mx-auto max-w-[1600px] space-y-2 sm:space-y-2.5">
                    {/* Main unified container – everything list-related */}
                    <div className="rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-sm dark:shadow-xl overflow-hidden transition-colors duration-300 w-full min-w-0">
                        {/* Header Section - Responsive padding and sizing */}
                        <div className="relative border-b border-blue-500/20 dark:border-blue-400/30 bg-blue-50/40 dark:bg-blue-900/10 px-3 sm:px-3.5 py-2 sm:py-2.5 backdrop-blur-xl transition-colors duration-300">
                            <div className="relative flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                {/* Title + Subtext */}
                                <div className="flex flex-col">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h1 className="text-base sm:text-lg font-bold tracking-tight text-blue-900 dark:text-blue-100 transition-colors duration-300">
                                            Payment Management
                                        </h1>

                                        <span className="rounded-md border border-blue-600/30 bg-blue-600/15 px-2 py-0.5 text-[11px] font-semibold text-blue-800 dark:border-blue-400/40 dark:bg-blue-400/20 dark:text-blue-300 transition-colors duration-300">
                                            {sortedVendors.length}{' '}
                                            {sortedVendors.length === 1
                                                ? 'Vendor'
                                                : 'Vendors'}{' '}
                                            Shown
                                        </span>
                                    </div>

                                    <p className="mt-0.5 text-[11px] sm:text-xs font-medium text-blue-700/80 dark:text-blue-300/80 transition-colors duration-300">
                                        Track vendor stall payment statuses,
                                        ratings, and billing records.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Top KPI Action Summary Cards */}
                        <PaymentSummaryCards
                            vendors={initialVendors}
                            activeRatingFilter={filters.payerRating}
                            onSelectRatingFilter={(rating) =>
                                updateFilter('payerRating', rating)
                            }
                        />

                        {/* Filter Bar */}
                        <PaymentFilter
                            filters={filters}
                            onFilterChange={updateFilter}
                            onResetFilters={resetFilters}
                        />

                        {/* Payments Table */}
                        <PaymentTableList vendors={sortedVendors} />
                    </div>
                </div>
            </div>
        </>
    );
}

ManagePayments.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);
