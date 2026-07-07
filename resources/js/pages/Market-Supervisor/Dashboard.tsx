import { Head, usePage } from '@inertiajs/react';

import CompactRecentActivities from '@/components/CompactRecentActivities';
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

export default function SupervisorDashboard({
    stats,
    pendingApplications,
}: {
    stats: DashboardStats;
    pendingApplications: PendingApplication[];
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
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />

            <div className="p-2 py-4 md:p-3 bg-slate-100 dark:bg-gray-900 transition-colors duration-300">
                <div className="mx-auto max-w-7xl">
                    <div className="rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-lg dark:shadow-2xl overflow-hidden transition-colors duration-300">
                        <div className="p-6 space-y-6">
                            <div>
                                <div className="flex items-center gap-3">
                                    <h1 className="text-3xl md:text-3xl font-bold text-slate-900 dark:text-white [word-spacing:4px]">
                                        Hi {first_name}!
                                    </h1>
                                    <img
                                        src="/Images/waving-hand.svg"
                                        className="w-10 h-10 md:w-12 md:h-12"
                                    />
                                </div>
                                <p className="text-sm text-slate-600 dark:text-gray-400">
                                    Here's an overview of your market operations
                                    today and what you need to attend to.
                                </p>
                            </div>
                            {/* METRICS - 4 COLUMNS */}
                            <Metrics stats={stats} />

                            {/* CHARTS ROW */}
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                                {/* Pending Applications List */}
                                <PendingApplicationsList
                                    pendingApplications={pendingApplications}
                                />

                                {/* Stall Utilization */}
                                <StallUtilization
                                    occupied={stats.occupied}
                                    available={stats.available}
                                />
                            </div>

                            {/* COMPACT RECENT ACTIVITIES */}
                            <CompactRecentActivities limit={5} />
                        </div>
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
