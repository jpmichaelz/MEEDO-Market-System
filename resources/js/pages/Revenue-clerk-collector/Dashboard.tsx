import { Head, Link, usePage } from '@inertiajs/react';
import { Calendar, QrCode } from 'lucide-react';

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

function RevenueDashboard({
    stats,
    pendingCollection = [],
}: RevenueDashboardProps) {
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

    const todayFormatted = new Intl.DateTimeFormat('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    }).format(new Date());

    const handleExportCSV = () => {
        const headers = [
            'Reference',
            'Vendor',
            'Stall',
            'Amount',
            'Status',
            'Due Date',
        ];
        const rows = pendingCollection.map((item) =>
            [
                item.reference,
                `"${item.vendor_name}"`,
                item.stall_number || 'N/A',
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

            <div className="min-h-screen bg-slate-100/80 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 p-1 pb-4 sm:p-1.5 sm:pb-4 md:p-2 md:pb-6 transition-colors duration-300">
                <div className="mx-auto max-w-[1600px] space-y-2 sm:space-y-2.5">
                    {/* Page Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-0.5">
                        <div>
                            <div className="flex items-center gap-2.5">
                                <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight [word-spacing:2px]">
                                    Hi {first_name}!
                                </h1>
                                <img
                                    src="/Images/waving-hand.svg"
                                    className="w-7 h-7 sm:w-8 sm:h-8 animate-bounce duration-1000"
                                    alt="Waving hand"
                                />
                            </div>
                            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5 font-medium">
                                Here's an overview of your market collections
                                today and pending collection queues.
                            </p>
                        </div>

                        {/* Date Badge & Quick Action */}
                        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
                            <div className="flex items-center gap-2 bg-white dark:bg-zinc-900 border border-slate-200/90 dark:border-zinc-800 px-3 py-1.5 rounded-xl shadow-xs text-xs text-slate-600 dark:text-zinc-300">
                                <Calendar className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                                <span className="font-semibold text-[11px] sm:text-xs">
                                    {todayFormatted}
                                </span>
                            </div>

                            <Link
                                href="/rcc/payment-transaction/scan-qr"
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors"
                            >
                                <QrCode className="w-3.5 h-3.5" />
                                <span>Scan Stall QR</span>
                            </Link>
                        </div>
                    </div>

                    {/* METRICS ROW */}
                    <Metrics stats={stats} onExportCSV={handleExportCSV} />

                    {/* CHARTS & LISTS ROW */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-2.5 md:gap-3">
                        <PendingCollectionList
                            pendingCollection={pendingCollection}
                        />

                        <PaymentDistribution stats={stats} />
                    </div>

                    {/* COMPACT RECENT ACTIVITIES */}
                    <CompactRecentActivities limit={4} />
                </div>
            </div>
        </>
    );
}

RevenueDashboard.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default RevenueDashboard;
