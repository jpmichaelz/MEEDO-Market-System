import { Head, usePage } from '@inertiajs/react';
import { useMemo, useState } from 'react';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import PaymentsHistoryFilters from './PaymentsHistoryFilters';
import PaymentsHistoryTable from './PaymentsHistoryTable';
import type { VendorPaymentFilters, VendorPaymentRow } from './types';

const breadcrumbs = [
    { title: 'Payments History', href: '/rcc/payments-history' },
];

function PaymentsHistory() {
    const page = usePage<{ vendors: VendorPaymentRow[] }>();
    const initialVendors = useMemo(
        () => page.props.vendors || [],
        [page.props.vendors],
    );

    const getInitialFilters = (): VendorPaymentFilters => {
        if (typeof window === 'undefined') {
            return {
                search: '',
                alphabeticalSort: '',
                payerRating: '',
                status: '',
            };
        }
        const params = new URLSearchParams(window.location.search);
        return {
            search: params.get('search') || '',
            alphabeticalSort: (params.get('alphabeticalSort') as '' | 'asc' | 'desc') || '',
            payerRating: (params.get('payerRating') as '' | 'good' | 'bad' | 'neutral') || '',
            status: params.get('status') || '',
        };
    };

    const [filters, setFilters] = useState<VendorPaymentFilters>(getInitialFilters);

    const updateFilter = (key: string, value: string) => {
        setFilters((prev) => {
            const next = { ...prev, [key]: value };
            if (typeof window !== 'undefined') {
                const cleanParams = new URLSearchParams();
                if (next.status && next.status !== 'all') cleanParams.set('status', next.status);
                if (next.search && next.search.trim() !== '') cleanParams.set('search', next.search.trim());
                if (next.payerRating) cleanParams.set('payerRating', next.payerRating);
                if (next.alphabeticalSort) cleanParams.set('alphabeticalSort', next.alphabeticalSort);

                const query = cleanParams.toString();
                const newUrl = query ? `${window.location.pathname}?${query}` : window.location.pathname;
                window.history.replaceState(null, '', newUrl);
            }
            return next;
        });
    };

    const filteredVendors = initialVendors.filter((vendor) => {
        if (
            filters.status &&
            filters.status !== 'all'
        ) {
            const hasMatchingStall = vendor.active_stalls?.some((stall) => {
                const s = (stall.status || stall.payment_status || '').toLowerCase();
                if (filters.status === 'overdue') {
                    return (
                        s === 'overdue' ||
                        (stall.balance !== undefined && Number(stall.balance) > 0) ||
                        (stall.current_balance !== undefined && Number(stall.current_balance) > 0) ||
                        Boolean(stall.bills?.some((b: any) => b.status === 'overdue'))
                    );
                }
                if (filters.status === 'advance') {
                    return s === 'advance' || Boolean(stall.is_advance || stall.isAdvance);
                }
                if (filters.status === 'partial') {
                    return s === 'partial' || Boolean(stall.bills?.some((b: any) => b.status === 'partial'));
                }
                if (filters.status === 'completed') {
                    return (
                        s === 'completed' ||
                        ((stall.balance === undefined || Number(stall.balance) <= 0) &&
                            (stall.current_balance === undefined || Number(stall.current_balance) <= 0) &&
                            !stall.bills?.some((b: any) => b.status === 'overdue'))
                    );
                }
                return s === filters.status.toLowerCase();
            });

            if (!hasMatchingStall) {
                return false;
            }
        }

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
            <Head title="Payments History" />

            <div className="w-full bg-slate-100/80 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 p-1 sm:p-1.5 md:p-2 pb-24 sm:pb-28 md:pb-3 transition-colors duration-300">
                <div className="mx-auto max-w-[1600px] space-y-2 sm:space-y-2.5">
                    {/* Main unified container – everything list-related */}
                    <div className="rounded-xl border border-slate-200/80 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-sm dark:shadow-xl overflow-hidden transition-colors duration-300 w-full min-w-0">
                        {/* Header Section - Responsive padding and sizing */}
                        <div className="relative border-b border-blue-500/20 dark:border-blue-400/30 bg-blue-50/40 dark:bg-blue-900/10 px-3 py-2.5 sm:px-4 sm:py-3 backdrop-blur-xl transition-colors duration-300">
                            <div className="relative flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                                {/* Title + Subtext */}
                                <div className="flex flex-col">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h1 className="text-lg sm:text-xl font-bold tracking-tight text-blue-900 dark:text-blue-100 transition-colors duration-300">
                                            Payments History
                                        </h1>

                                        <span className="rounded-md border border-blue-600/30 bg-blue-600/15 px-2 py-0.5 text-[10px] sm:text-xs font-semibold text-blue-800 dark:border-blue-400/40 dark:bg-blue-400/20 dark:text-blue-300 transition-colors duration-300">
                                            {sortedVendors.length} Vendors
                                        </span>
                                    </div>

                                    <p className="mt-0.5 text-xs font-medium text-blue-700/80 dark:text-blue-300/80 transition-colors duration-300">
                                        View payment history per vendor with
                                        active stalls.
                                    </p>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex items-center gap-2"></div>
                            </div>
                        </div>
                        <PaymentsHistoryFilters
                            filters={filters}
                            onFilterChange={updateFilter}
                        />

                        {/* Payments History Table */}
                        <div className="px-3 sm:px-4 pb-4">
                            <PaymentsHistoryTable vendors={sortedVendors} />
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

PaymentsHistory.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default PaymentsHistory;
