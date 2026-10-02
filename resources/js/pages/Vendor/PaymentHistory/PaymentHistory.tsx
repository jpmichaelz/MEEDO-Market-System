import { Head, router, usePage } from '@inertiajs/react';
import { AlertCircle, CheckCircle, Clock, Sparkles, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';

import PaymentsTableSkeleton from '@/components/skeletons/market-supervisor/PaymentsTableSkeleton';
import { normalizePaymentStatus } from '@/consts/color';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import PaymentHistoryStats from './PaymentHistoryStats';
import PaymentHistoryTable from './PaymentHistoryTable';
import type { ActiveStall } from './types';

interface PageProps {
    active_stalls?: ActiveStall[];
    [key: string]: unknown;
}

function PaymentHistory() {
    const { active_stalls = [] } = usePage<PageProps>().props;
    const [stallSearch, setStallSearch] = useState<string>('');
    const [statusFilter, setStatusFilter] = useState<string>('');

    const handleSelectStall = (stall: ActiveStall) => {
        router.visit(`/vendor/payment-history/${stall.rental_id}`);
    };

    const statusOptions = [
        {
            value: 'advance',
            label: 'Paid in Advance',
            icon: <Sparkles className="w-4 h-4 text-indigo-500" />,
            color: 'indigo' as const,
        },
        {
            value: 'completed',
            label: 'Full Paid',
            icon: <CheckCircle className="w-4 h-4" />,
            color: 'green' as const,
        },
        {
            value: 'partial',
            label: 'Partial Pay',
            icon: <Clock className="w-4 h-4" />,
            color: 'yellow' as const,
        },
        {
            value: 'overdue',
            label: 'Overdue',
            icon: <XCircle className="w-4 h-4" />,
            color: 'red' as const,
        },
        {
            value: 'pending',
            label: 'Pending',
            icon: <AlertCircle className="w-4 h-4" />,
            color: 'yellow' as const,
        },
    ];

    const filteredStalls = useMemo(() => {
        return (active_stalls || []).filter((stall) => {
            // Stall search filter
            const matchesSearch =
                !stallSearch ||
                stall.stall.stall_number
                    .toLowerCase()
                    .includes(stallSearch.toLowerCase()) ||
                (stall.stall.establishment?.name
                    ? stall.stall.establishment.name
                          .toLowerCase()
                          .includes(stallSearch.toLowerCase())
                    : false) ||
                (stall.stall.section?.section_name
                    ?.toLowerCase()
                    .includes(stallSearch.toLowerCase()) ??
                    false);

            // Status filter
            const effectiveStatus =
                stall.is_advance || stall.isAdvance
                    ? 'advance'
                    : stall.payment_status;
            const normalizedStallStatus = normalizePaymentStatus(effectiveStatus);
            const matchesStatus =
                !statusFilter || normalizedStallStatus === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [active_stalls, stallSearch, statusFilter]);

    return (
        <>
            <Head title="Payment History" />
            <div className="w-full text-slate-900 dark:text-slate-100 transition-colors duration-300">
                <div className="mx-auto max-w-[1600px] space-y-2 sm:space-y-2.5">
                    <div className="rounded-xl sm:rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-gradient-to-b from-slate-50/80 via-white to-slate-50/80 dark:from-[#111827] dark:via-[#0e1422] dark:to-[#111827] shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.10)] dark:shadow-2xl overflow-hidden p-3 sm:p-4 transition-colors duration-300">
                        <div className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border border-blue-200 dark:border-blue-700/30 rounded-xl p-3 sm:p-4 mb-3 sm:mb-4 shadow-sm sm:shadow-[0_2px_8px_rgba(59,130,246,0.12)]">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                <div>
                                    <h1 className="text-lg sm:text-xl font-bold text-blue-900 dark:text-blue-100">
                                        Payment History
                                    </h1>
                                    <p className="text-xs text-blue-700 dark:text-blue-300 mt-0.5">
                                        Select an active rented unit to view its complete payment ledger
                                    </p>
                                </div>
                                <span className="px-2.5 py-1 bg-blue-600 text-white rounded-full text-xs font-semibold shadow-xs w-fit sm:w-auto text-center">
                                    {(active_stalls || []).length} Active Rental
                                    {(active_stalls || []).length === 1
                                        ? ''
                                        : 's'}
                                </span>
                            </div>
                        </div>

                        {/* Top KPI Metrics Strip */}
                        <PaymentHistoryStats active_stalls={active_stalls || []} />

                        <PaymentHistoryTable
                            active_stalls={active_stalls || []}
                            filteredStalls={filteredStalls}
                            stallSearch={stallSearch}
                            setStallSearch={setStallSearch}
                            statusFilter={statusFilter}
                            setStatusFilter={setStatusFilter}
                            statusOptions={statusOptions}
                            onSelectStall={handleSelectStall}
                        />
                    </div>
                </div>
            </div>
        </>
    );
}

const breadcrumbs = [
    { title: 'Payment History', href: '/vendor/payment-history' },
];

PaymentHistory.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default PaymentHistory;
