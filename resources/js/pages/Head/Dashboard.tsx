import { Head, usePage } from '@inertiajs/react';

import CompactRecentActivities from '@/components/CompactRecentActivities';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';
import Metrics from './DashboardComponents/Metrics';
import StallUtilization from './DashboardComponents/StallUtilization';
import SystemOverview from './DashboardComponents/SystemOverview';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/head/dashboard' },
];

interface DashboardStats {
    vendors: number;
    total?: number;
    occupied: number;
    available: number;
    revenue: number;
}

interface HeadDashboardProps {
    stats: DashboardStats;
}

function HeadDashboard({ stats }: HeadDashboardProps) {
    const page = usePage<{
        auth: {
            user: {
                first_name: string;
                last_name: string;
            };
        };
    }>();

    const first_name = page.props.auth?.user
        ? page.props.auth.user.first_name
        : 'there';

    return (
        <>
            <Head title="Dashboard" />

            <div className="p-1.5 sm:p-2 md:p-2.5 bg-slate-100 dark:bg-gray-900 transition-colors duration-300">
                <div className="mx-auto max-w-[1600px] space-y-3">
                    {/* Main container */}
                    <div className="rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-xs dark:shadow-2xl overflow-hidden transition-colors duration-300 w-full min-w-0">
                        <div className="p-3 sm:p-4 space-y-3.5 sm:space-y-4">
                            {/* Greeting Header */}
                            <div>
                                <div className="flex items-center gap-2.5">
                                    <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white [word-spacing:3px]">
                                        Hi {first_name}!
                                    </h1>
                                    <img
                                        src="/Images/waving-hand.svg"
                                        alt="Waving Hand"
                                        className="w-8 h-8 sm:w-9 sm:h-9"
                                    />
                                </div>
                                <p className="text-xs sm:text-sm text-slate-600 dark:text-gray-400 mt-0.5">
                                    Welcome to the Head Executive Dashboard. Here is an overview of overall market operations and statistics.
                                </p>
                            </div>

                            {/* 4 METRICS CARDS */}
                            <Metrics stats={stats} />

                            {/* CHARTS ROW */}
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-3.5">
                                <div className="lg:col-span-2">
                                    <SystemOverview
                                        revenue={stats.revenue}
                                        total={stats.total}
                                        occupied={stats.occupied}
                                        available={stats.available}
                                    />
                                </div>
                                <div>
                                    <StallUtilization
                                        total={stats.total}
                                        occupied={stats.occupied}
                                        available={stats.available}
                                    />
                                </div>
                            </div>

                            {/* RECENT ACTIVITIES */}
                            <CompactRecentActivities limit={5} />
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

HeadDashboard.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default HeadDashboard;

