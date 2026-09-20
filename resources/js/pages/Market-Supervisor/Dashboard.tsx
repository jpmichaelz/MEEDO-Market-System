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

            <div className="min-h-screen bg-slate-100/80 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 px-1 pt-1 pb-16 sm:px-1.5 sm:pt-1.5 sm:pb-20 md:px-2 md:pt-2 md:pb-24 transition-colors duration-300">
                <div className="mx-auto max-w-[1600px] space-y-2 sm:space-y-2.5 pb-12 sm:pb-16">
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
                                Here's an overview of your market operations
                                today and pending authorization queues.
                            </p>
                        </div>

                        {/* Simple Date Badge */}
                        <div className="flex items-center gap-2 self-start sm:self-auto bg-slate-50 dark:bg-zinc-900 border border-slate-200/90 dark:border-zinc-800 px-3 py-1.5 rounded-xl shadow-xs text-xs text-slate-600 dark:text-zinc-300">
                            <Calendar className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                            <span className="font-semibold text-[11px] sm:text-xs">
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
