import { Head, usePage } from '@inertiajs/react';
import { useCallback, useEffect, useMemo, useState } from 'react';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import PaymentFilter from './PaymentFilter';
import PaymentTableList, { samplePayments } from './PaymentTableList';
import type { Payment, PaymentFilters } from './payment_types';

const breadcrumbs = [
    { title: 'Manage Payments', href: '/market-supervisor/manage-payments' },
];

export default function ManagePayments() {
    const page = usePage<{ initialPayments?: { data: Payment[] } }>();
    const initialPayments = useMemo(
        () => page.props.initialPayments?.data || samplePayments,
        [page.props.initialPayments],
    );

    const [filters, setFilters] = useState<PaymentFilters>({
        search: '',
        status: '',
        sort: '',
    });
    const [loading, setLoading] = useState(false);
    const [allPayments, setAllPayments] = useState(initialPayments); // All payments from server
    const [payments, setPayments] = useState(initialPayments); // Displayed payments (filtered)

    const fetchFilteredPayments = useCallback(async () => {
        // Only fetch for non-search filters (status, sort)
        const { search: _, ...otherFilters } = filters;
        const hasOtherFilters = Object.values(otherFilters).some(Boolean);

        if (!hasOtherFilters) {
            setAllPayments(initialPayments);
            setPayments(initialPayments);
            return;
        }

        setLoading(true);
        try {
            const params = new URLSearchParams(
                Object.entries(otherFilters).filter(([, v]) => !!v) as [
                    string,
                    string,
                ][],
            ).toString();

            const response = await fetch(
                `/market-supervisor/manage-payments?${params}`,
                {
                    headers: {
                        Accept: 'application/json',
                        'X-Requested-With': 'XMLHttpRequest',
                    },
                },
            );

            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const data = await response.json();
            setAllPayments(data.data);
            setPayments(data.data);
        } catch (err) {
            console.error('Failed to load payments:', err);
            setAllPayments([]);
            setPayments([]);
        } finally {
            setLoading(false);
        }
    }, [filters, initialPayments]);

    useEffect(() => {
        fetchFilteredPayments();
    }, [filters.status, filters.sort, fetchFilteredPayments]); // Only trigger on non-search filters

    const updateFilter = (key: keyof PaymentFilters, value: string) => {
        setFilters((prev) => ({ ...prev, [key]: value }));
    };

    const handleFilteredPayments = (filteredPayments: Payment[]) => {
        console.log('Filtered payments:', filteredPayments);
        setPayments(filteredPayments);
    };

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
                                            {payments.length} Total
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
                            payments={allPayments}
                            onFilterChange={updateFilter}
                            onFilteredPayments={handleFilteredPayments}
                        />

                        {/* Payments Table */}
                        <PaymentTableList
                            payments={payments}
                            loading={loading}
                            handleViewPayment={(payment) => {
                                // TODO: Implement view functionality (receipt/details modal)
                                console.log('View payment:', payment);
                            }}
                            handleMarkAsCompleted={(payment, checked) => {
                                setPayments((prev) =>
                                    prev.map((p) =>
                                        p.id === payment.id
                                            ? {
                                                  ...p,
                                                  status: checked
                                                      ? 'completed'
                                                      : 'pending',
                                              }
                                            : p,
                                    ),
                                );
                                // TODO: Send update to backend
                            }}
                            handleRefundPayment={(payment) => {
                                // TODO: Implement refund functionality
                                console.log('Refund payment:', payment);
                            }}
                            handleDeletePayment={(payment) => {
                                // TODO: Implement delete/void functionality
                                console.log('Delete payment:', payment);
                            }}
                        />
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
