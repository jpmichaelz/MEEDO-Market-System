import { Head, Link, usePage } from '@inertiajs/react';
import { Calendar, PhilippinePeso, QrCode } from 'lucide-react';

import { toast } from 'sonner';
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
        if (!pendingCollection || pendingCollection.length === 0) {
            toast.warning('No pending collections available to export.');
            return;
        }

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

            <div className="min-h-screen bg-slate-100/80 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 p-1 pb-16 sm:p-1.5 sm:pb-20 md:p-2 md:pb-16 transition-colors duration-300">
                <div className="mx-auto max-w-[1600px] space-y-2 sm:space-y-2.5 pb-6 sm:pb-8">
                    {/* Page Header */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5 sm:gap-3 pb-0.5">
                        <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                    <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight [word-spacing:2px] truncate">
                                        Hi {first_name}!
                                    </h1>
                                    <img
                                        src="/Images/waving-hand.svg"
                                        className="w-7 h-7 sm:w-8 sm:h-8 shrink-0"
                                        alt="Waving hand"
                                    />
                                </div>
                                <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5 font-medium leading-relaxed">
                                    Here's an overview of your market
                                    collections today and pending collection
                                    queues.
                                </p>
                            </div>

                            {/* Mobile Date Badge */}
                            <div className="flex sm:hidden items-center gap-1.5 bg-white dark:bg-zinc-900 border border-slate-200/90 dark:border-zinc-800 h-7.5 px-2 rounded-lg shadow-2xs text-slate-600 dark:text-zinc-300 shrink-0">
                                <Calendar className="w-3 h-3 text-blue-600 dark:text-blue-400 shrink-0" />
                                <span className="font-semibold text-[11px] whitespace-nowrap">
                                    {todayFormatted}
                                </span>
                            </div>
                        </div>

                        {/* Date Badge & Quick Actions */}
                        <div className="grid grid-cols-2 sm:flex sm:items-center gap-1.5 sm:gap-2 shrink-0 w-full sm:w-auto">
                            <div className="hidden sm:flex items-center gap-1.5 bg-white dark:bg-zinc-900 border border-slate-200/90 dark:border-zinc-800 h-8 px-2.5 rounded-lg shadow-2xs text-slate-600 dark:text-zinc-300 shrink-0">
                                <Calendar className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                                <span className="font-semibold text-[11px] sm:text-xs whitespace-nowrap">
                                    {todayFormatted}
                                </span>
                            </div>

                            <Link
                                href="/rcc/record-payment"
                                className="inline-flex items-center justify-center gap-1.5 h-8.5 sm:h-8 px-3 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xs transition-colors whitespace-nowrap"
                            >
                                <PhilippinePeso className="w-3.5 h-3.5 shrink-0" />
                                <span>Record Payment</span>
                            </Link>

                            <Link
                                href="/rcc/payment-transaction/scan-qr"
                                className="inline-flex items-center justify-center gap-1.5 h-8.5 sm:h-8 px-2.5 rounded-lg text-xs font-semibold bg-white dark:bg-zinc-900 border border-slate-200/90 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-800 text-slate-700 dark:text-zinc-200 shadow-2xs transition-colors whitespace-nowrap"
                            >
                                <QrCode className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                <span>Scan Stall QR</span>
                            </Link>
                        </div>
                    </div>

                    {/* METRICS ROW */}
                    <Metrics stats={stats} />

                    {/* CHARTS & LISTS ROW */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-2.5 md:gap-3">
                        <PendingCollectionList
                            pendingCollection={pendingCollection}
                            onExportCSV={handleExportCSV}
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
