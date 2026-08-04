import { Deferred, Head, usePage } from '@inertiajs/react';

import CompactRecentActivities from '@/components/CompactRecentActivities';
import MetricsSkeleton from '@/components/skeletons/market-supervisor/MetricsSkeleton';
import PendingApplicationsSkeleton from '@/components/skeletons/market-supervisor/PendingApplicationsSkeleton';
import StallUtilizationSkeleton from '@/components/skeletons/market-supervisor/StallUtilizationSkeleton';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';
import Metrics from './DashboardComponents/Metrics';
import PendingApplicationsList from './DashboardComponents/PendingApplicationsList';
import StallUtilization from './DashboardComponents/StallUtilization';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/market-supervisor/dashboard' },
];

interface DashboardStats {
    vendors: number;
    occupied: number;
    available: number;
    revenue: number;
}

interface PendingApplication {
    application_id: number;
    application_type: 'rental' | 'loi';
    application_status: string;
    submitted_at: string;
    vendor_name: string;
    stall_number: string;
    stall_establishment: string;
}

function SupervisorDashboard({
    stats,
    pendingApplications,
}: {
    stats?: DashboardStats;
    pendingApplications?: PendingApplication[];
}) {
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

    return (
        <>
            <Head title="Dashboard" />

            <div className="p-2 md:p-3 lg:p-4 bg-slate-100 dark:bg-gray-900 transition-colors duration-300">
                <div className="mx-auto max-w-[1600px]">
                    <div className="rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-sm dark:shadow-xl overflow-hidden transition-colors duration-300">
                        <div className="p-3 sm:p-4 lg:p-5 space-y-4">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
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
                                        operations today and what you need to
                                        attend to.
                                    </p>
                                </div>
                            </div>
                            {/* METRICS - 4 COLUMNS */}
                            <Deferred data="stats" fallback={<MetricsSkeleton />}>
                                {stats && <Metrics stats={stats} />}
                            </Deferred>

                            {/* CHARTS & LISTS ROW */}
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
                                {/* Pending Applications List */}
                                <Deferred
                                    data="pendingApplications"
                                    fallback={<PendingApplicationsSkeleton />}
                                >
                                    {pendingApplications && (
                                        <PendingApplicationsList
                                            pendingApplications={
                                                pendingApplications
                                            }
                                        />
                                    )}
                                </Deferred>

                                {/* Stall Utilization */}
                                <Deferred
                                    data="stats"
                                    fallback={<StallUtilizationSkeleton />}
                                >
                                    {stats && (
                                        <StallUtilization
                                            occupied={stats.occupied}
                                            available={stats.available}
                                        />
                                    )}
                                </Deferred>
                            </div>

                            {/* COMPACT RECENT ACTIVITIES */}
                            <CompactRecentActivities limit={5} />
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

SupervisorDashboard.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default SupervisorDashboard;


