import { Head } from '@inertiajs/react';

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

export default function RevenueDashboard({
    stats,
    pendingCollection,
}: RevenueDashboardProps) {
    const handleExportCSV = () => {
        const headers = [
            'Reference',
            'Vendor',
            'Amount',
            'Status',
            'Due Date',
        ];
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
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />

            <div className="p-2 py-4 md:p-3 bg-slate-100 dark:bg-gray-900 transition-colors duration-300">
                <div className="mx-auto max-w-7xl">
                    <div className="rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-lg dark:shadow-2xl overflow-hidden transition-colors duration-300">
                        <div className="p-6 space-y-6">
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

                            <CompactRecentActivities limit={3} />
                        </div>
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
