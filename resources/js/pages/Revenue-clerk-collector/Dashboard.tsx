import { Head, usePage } from '@inertiajs/react';

import CompactRecentActivities from '@/components/CompactRecentActivities';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';

import Metrics from './DashboardComponents/Metrics';
import PaymentDistribution from './DashboardComponents/PaymentDistribution';
import PendingCollectionList from './DashboardComponents/PendingCollectionList';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/rcc/dashboard' },
];

interface DashboardStats {
    totalRevenue: number;
    paidPayments: number;
    partialPayments: number;
    overduePayments: number;
}

interface PendingCollectionItem {
    id: number;
    rental_id: number;
    reference: string;
    vendor_name: string;
    amount: number;
    status: 'overdue';
    date: string;
    payment_type: string;
    stall_number?: string | null;
}

interface RevenueDashboardProps {
    stats: DashboardStats;
    pendingCollection: PendingCollectionItem[];
}

function RevenueDashboard({ stats, pendingCollection }: RevenueDashboardProps) {
    const page = usePage<{
        auth: {
            user: {
                first_name: string;
                last_name: string;
            };
        };
    }>();

    const first_name = page.props.auth.user
        ? `${page.props.auth.user.first_name}`
        : 'there';

    const handleExportCSV = () => {
        const headers = ['Reference', 'Vendor', 'Amount', 'Status', 'Due Date'];
        const rows = pendingCollection.map((item) =>
            [
                item.reference,
                `"${item.vendor_name}"`,
                item.amount,
                item.status,
                item.date,
            ].join(','),
        );
        const csv = [headers.join(','), ...rows].join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `pending-collection-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <>
            <Head title="Dashboard" />

            <div className="p-2 sm:p-3 md:p-4 bg-slate-100 dark:bg-gray-900 transition-colors duration-300 min-h-screen">
                <div className="mx-auto max-w-[1600px]">
                    <div className="rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-xs dark:shadow-xl overflow-hidden transition-colors duration-300">
                        <div className="p-3 sm:p-4 space-y-3 sm:space-y-4">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                                            Hi {first_name}!
                                        </h1>
                                        <img
                                            src="/Images/waving-hand.svg"
                                            className="w-6 h-6 sm:w-7 sm:h-7"
                                            alt="Waving hand"
                                        />
                                    </div>
                                    <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
                                        Here's an overview of your market
                                        collections today.
                                    </p>
                                </div>

                                <div className="flex items-center gap-2">
                                    <a
                                        href="/rcc/payment-transaction/scan-qr"
                                        className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors w-full sm:w-auto"
                                    >
                                        <span>📷 Scan Stall QR</span>
                                    </a>
                                </div>
                            </div>
                            <Metrics
                                stats={stats}
                                onExportCSV={handleExportCSV}
                            />

                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                                <PendingCollectionList
                                    pendingCollection={pendingCollection}
                                />

                                <PaymentDistribution stats={stats} />
                            </div>

                            <CompactRecentActivities limit={5} />
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

RevenueDashboard.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default RevenueDashboard;
