import { Head, usePage } from '@inertiajs/react';
import { useMemo, useState } from 'react';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { VendorPaymentFilters, VendorPaymentRow } from './payment_types';
import PaymentFilter from './PaymentFilter';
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

    const sortedVendors = [...filteredVendors].sort((a, b) => {
        if (!filters.alphabeticalSort) {
            return 0;
        }

        const nameA = `${a.first_name} ${a.last_name}`.toLowerCase();
        const nameB = `${b.first_name} ${b.last_name}`.toLowerCase();

        return filters.alphabeticalSort === 'asc'
            ? nameA.localeCompare(nameB)
            : nameB.localeCompare(nameA);
    });

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Manage Payments" />

            <div className="min-h-screen bg-slate-50 dark:bg-[#0F111A] text-slate-900 dark:text-white p-4 md:p-6 transition-colors duration-300 w-full min-w-0">
                <div className="mx-auto max-w-7xl space-y-3 sm:space-y-4 md:space-y-6 w-full min-w-0">
                    {/* Main unified container – everything list-related */}
                    <div className="rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-lg dark:shadow-2xl overflow-hidden transition-colors duration-300 w-full min-w-0">
                        {/* Header Section - Responsive padding and sizing */}
                        <div className="relative border-b border-blue-500/20 dark:border-blue-400/30 bg-blue-50/40 dark:bg-blue-900/10 px-4 py-3.5 sm:px-6 sm:py-4 md:px-8 md:py-5 backdrop-blur-xl transition-colors duration-300">
                            <div className="relative flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                                {/* Title + Subtext */}
                                <div className="flex flex-col">
                                    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                                        <h1 className="text-lg sm:text-xl md:text-2xl font-bold tracking-tight text-blue-900 dark:text-blue-100 transition-colors duration-300">
                                            Payment Management
                                        </h1>

                                        <span className="rounded-md border border-blue-600/30 bg-blue-600/15 px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] sm:text-xs font-semibold text-blue-800 dark:border-blue-400/40 dark:bg-blue-400/20 dark:text-blue-300 transition-colors duration-300">
                                            {sortedVendors.length} Vendors
                                        </span>
                                    </div>

                                    <p className="mt-1 text-xs sm:text-sm font-medium text-blue-700/80 dark:text-blue-300/80 transition-colors duration-300">
                                        View payment history per vendor with
                                        active stalls.
                                    </p>
                                </div>

                                {/* Action Buttons (placeholder for payment-specific actions) */}
                                <div className="flex items-center gap-2">
                                    {/* Add payment-specific action buttons here in the future */}
                                </div>
                            </div>
                        </div>
                        <PaymentFilter
                            filters={filters}
                            onFilterChange={updateFilter}
                        />

                        {/* Payments Table */}
                        <PaymentTableList vendors={sortedVendors} />
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
