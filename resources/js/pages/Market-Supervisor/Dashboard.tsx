import { Head, usePage } from '@inertiajs/react';
import { Calendar } from 'lucide-react';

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
    application_type: 'rental' | 'loi' | 'contract_termination';
    application_status: string;
    submitted_at: string;
    vendor_name: string;
    stall_number: string;
    stall_establishment: string;
    has_conflict?: boolean;
    competing_count?: number;
    termination_reason?: string;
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

    const todayFormatted = new Intl.DateTimeFormat('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    }).format(new Date());

    return (
        <>
            <Head title="Dashboard" />

            <div className="p-3 sm:p-5 md:p-6 bg-slate-100 dark:bg-zinc-950 min-h-screen transition-colors duration-300">
                <div className="mx-auto max-w-[1600px] space-y-5 sm:space-y-6">
                    {/* Page Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1">
                        <div>
                            <div className="flex items-center gap-2.5">
                                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight [word-spacing:2px]">
                                    Hi {first_name}!
                                </h1>
                                <img
                                    src="/Images/waving-hand.svg"
                                    className="w-8 h-8 sm:w-9 sm:h-9 animate-bounce duration-1000"
                                    alt="Waving hand"
                                />
                            </div>
                            <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 mt-1 font-medium">
                                Here's an overview of your market operations
                                today and pending authorization queues.
                            </p>
                        </div>

                        {/* Simple Date Badge */}
                        <div className="flex items-center gap-2 self-start sm:self-auto bg-white dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 px-3.5 py-1.5 rounded-lg shadow-2xs text-xs text-slate-600 dark:text-zinc-300">
                            <Calendar className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                            <span className="font-medium">
                                {todayFormatted}
                            </span>
                        </div>
                    </div>

                    {/* METRICS - 3 COLUMNS */}
                    {stats && <Metrics stats={stats} />}

                    {/* CHARTS & LISTS ROW */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-3 gap-2 md:gap-2.5">
                        {/* Pending Applications List */}
                        {pendingApplications && (
                            <PendingApplicationsList
                                pendingApplications={pendingApplications}
                            />
                        )}

                        {/* Stall Utilization */}
                        {stats && (
                            <StallUtilization
                                occupied={stats.occupied}
                                available={stats.available}
                            />
                        )}
                    </div>

                    {/* COMPACT RECENT ACTIVITIES */}
                    <CompactRecentActivities limit={4} />
                </div>
            </div>
        </>
    );
}

SupervisorDashboard.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default SupervisorDashboard;
