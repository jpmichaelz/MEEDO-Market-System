import { Head, usePage } from '@inertiajs/react';
import { useMemo, useState } from 'react';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import PaymentsHistoryFilters from './PaymentsHistoryFilters';
import PaymentsHistoryTable from './PaymentsHistoryTable';
import type { VendorPaymentFilters, VendorPaymentRow } from './types';

const breadcrumbs = [
    { title: 'Payments History', href: '/rcc/payments-history' },
];

export default function PaymentsHistory() {
    const page = usePage<{ vendors: VendorPaymentRow[] }>();
    const initialVendors = useMemo(
        () => page.props.vendors || [],
        [page.props.vendors],
    );

    const [filters, setFilters] = useState<VendorPaymentFilters>({
        search: '',
        alphabeticalSort: '',
    });

    const updateFilter = (key: string, value: string) => {
        setFilters((prev) => ({ ...prev, [key]: value }));
    };

    const filteredVendors = initialVendors.filter((vendor) => {
        if (!filters.search) {
            return true;
        }

        const searchLower = filters.search.toLowerCase();
        const vendorName =
            `${vendor.first_name} ${vendor.last_name}`.toLowerCase();
        const vendorEmail = (vendor.email || '').toLowerCase();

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
            <Head title="Payments History" />

            <div className="min-h-screen bg-slate-50 dark:bg-[#0F111A] text-slate-90 dark:text-white p-4 md:p-5 transition-colors duration-300">
                <div className="mx-auto max-w-7xl space-y-2">
                    {/* Main unified container – everything list-related */}
                    <div className="rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-lg dark:shadow-2xl overflow-hidden transition-colors duration-300">
                        {/* Header section - Tinted Glassmorphism */}
                        <div className="relative border-b border-blue-500/20 dark:border-blue-400/30 bg-blue-50/40 dark:bg-blue-900/10 px-4 py-3 backdrop-blur-xl transition-colors duration-300">
                            <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                {/* Title + Subtext */}
                                <div className="flex flex-col">
                                    <div className="flex flex-wrap items-center gap-3">
                                        <h1 className="text-xl font-bold tracking-tight text-blue-900 dark:text-blue-100 transition-colors duration-300">
                                            Payments History
                                        </h1>

                                        <span className="rounded-md border border-blue-600/30 bg-blue-600/15 px-2.5 py-1 text-xs font-semibold text-blue-800 dark:border-blue-400/40 dark:bg-blue-400/20 dark:text-blue-300 transition-colors duration-300">
                                            {sortedVendors.length} Vendors
                                        </span>
                                    </div>

                                    <p className="mt-1 text-sm font-medium text-blue-700/80 dark:text-blue-300/80 transition-colors duration-300">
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
                        <PaymentsHistoryFilters
                            filters={filters}
                            onFilterChange={updateFilter}
                        />

                        {/* Payments History Table */}
                        <PaymentsHistoryTable vendors={sortedVendors} />
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
