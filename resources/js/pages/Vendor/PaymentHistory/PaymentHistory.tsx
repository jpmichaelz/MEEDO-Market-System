import { Deferred, Head, usePage } from '@inertiajs/react';
import { AlertCircle, CheckCircle, Clock, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';

import PaymentsTableSkeleton from '@/components/skeletons/market-supervisor/PaymentsTableSkeleton';
import { normalizePaymentStatus } from '@/consts/color';
import type { ActiveStall } from './types';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import StallPaymentHistoryDialog from './dialogs/StallPaymentHistoryDialog';
import PaymentHistoryTable from './PaymentHistoryTable';

interface PageProps {
    active_stalls?: ActiveStall[];
    [key: string]: unknown;
}

function PaymentHistory() {
    const { active_stalls = [] } = usePage<PageProps>().props;
    const [selectedStall, setSelectedStall] = useState<ActiveStall | null>(
        null,
    );
    const [stallSearch, setStallSearch] = useState<string>('');
    const [statusFilter, setStatusFilter] = useState<string>('');

    const statusOptions = [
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
            const normalizedStallStatus = normalizePaymentStatus(
                stall.payment_status,
            );
            const matchesStatus =
                !statusFilter || normalizedStallStatus === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [active_stalls, stallSearch, statusFilter]);

    return (
        <>
            <Head title="Payment History" />
            <div className="p-2 sm:p-3 lg:p-4 bg-slate-100/90 dark:bg-[#0b0f19] transition-colors duration-300 min-h-screen">
                <div className="mx-auto max-w-[1600px] space-y-6">
                    <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-gradient-to-b from-slate-50/80 via-white to-slate-50/80 dark:from-[#111827] dark:via-[#0e1422] dark:to-[#111827] shadow-sm dark:shadow-2xl overflow-hidden p-4 sm:p-6 transition-colors duration-300">
                        <div className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border border-blue-200 dark:border-blue-700/30 rounded-xl p-4 sm:p-6 mb-4 sm:mb-6">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                                <div>
                                    <h1 className="text-xl sm:text-2xl font-bold text-blue-900 dark:text-blue-100">
                                        Payment History
                                    </h1>
                                    <p className="text-xs sm:text-sm text-blue-700 dark:text-blue-300 mt-1">
                                        View payment transactions for your
                                        active stalls
                                    </p>
                                </div>
                                <span className="px-3 py-1 bg-blue-600 text-white rounded-full text-xs sm:text-sm font-medium shadow-lg w-fit sm:w-auto text-center">
                                    {(active_stalls || []).length} Active Stall
                                    {(active_stalls || []).length === 1 ? '' : 's'}
                                </span>
                            </div>
                        </div>

                        <Deferred
                            data="active_stalls"
                            fallback={<PaymentsTableSkeleton />}
                        >
                            <PaymentHistoryTable
                                active_stalls={active_stalls || []}
                                filteredStalls={filteredStalls}
                                stallSearch={stallSearch}
                                setStallSearch={setStallSearch}
                                statusFilter={statusFilter}
                                setStatusFilter={setStatusFilter}
                                statusOptions={statusOptions}
                                onSelectStall={setSelectedStall}
                            />
                        </Deferred>
                    </div>
                </div>
            </div>

            {/* Stall Payment History Modal */}
            <StallPaymentHistoryDialog
                selectedStall={selectedStall}
                onClose={() => setSelectedStall(null)}
            />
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

