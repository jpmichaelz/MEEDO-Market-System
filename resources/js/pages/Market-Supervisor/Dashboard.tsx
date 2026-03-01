import { Head } from '@inertiajs/react';
import {
    AlertCircle,
    DollarSign,
    Store,
    TrendingDown,
    TrendingUp,
    Users,
} from 'lucide-react';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/head/dashboard' },
];

export default function SupervisorDashboard() {
    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Market Supervisor Dashboard" />

            {/* Added modern light/dark mode responsive classes */}
            <div className="min-h-screen bg-slate-50 dark:bg-[#0f172a] text-slate-900 dark:text-white p-8 space-y-10 transition-colors duration-300">
                {/* Header */}
                <div>
                    <h1 className="text-4xl font-semibold tracking-tight text-slate-900 dark:text-white transition-colors duration-300">
                        Supervisor Dashboard
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-2 transition-colors duration-300">
                        Market analytics overview
                    </p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                    <StatCard
                        title="Total Vendors"
                        value="383"
                        change="+2.5%"
                        positive
                        icon={<Users className="w-5 h-5" />}
                        glow="from-blue-500/20"
                    />

                    <StatCard
                        title="Vacant Stalls"
                        value="234"
                        change="-1.3%"
                        positive={false}
                        icon={<Store className="w-5 h-5" />}
                        glow="from-rose-500/20"
                    />

                    <StatCard
                        title="Occupied Stalls"
                        value="136"
                        change="+5.7%"
                        positive
                        icon={<Store className="w-5 h-5" />}
                        glow="from-emerald-500/20"
                    />

                    <StatCard
                        title="Monthly Revenue"
                        value="₱234,000"
                        change="+12.3%"
                        positive
                        icon={<DollarSign className="w-5 h-5" />}
                        glow="from-purple-500/20"
                    />
                </div>

                {/* Lower Section */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                    {/* Modern Donut */}
                    <div className="xl:col-span-1 bg-white dark:bg-slate-900/60 backdrop-blur-xl rounded-3xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-2xl border border-slate-200 dark:border-slate-800 transition-colors duration-300">
                        <h2 className="text-lg font-medium text-slate-800 dark:text-slate-300 mb-8 transition-colors duration-300">
                            Vendor Risk Distribution
                        </h2>

                        <div className="flex justify-center">
                            <div className="relative w-56 h-56">
                                <div
                                    className="w-full h-full rounded-full shadow-inner"
                                    style={{
                                        background:
                                            'conic-gradient(#ef4444 0% 22%, #f97316 22% 60%, #eab308 60% 100%)',
                                    }}
                                />
                                <div className="absolute inset-6 bg-white dark:bg-[#0f172a] rounded-full flex flex-col items-center justify-center border border-slate-50 dark:border-none shadow-sm dark:shadow-none transition-colors duration-300">
                                    <span className="text-3xl font-semibold text-slate-800 dark:text-white transition-colors duration-300">
                                        383
                                    </span>
                                    <span className="text-slate-500 dark:text-slate-400 text-sm transition-colors duration-300">
                                        Vendors
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="mt-8 space-y-3 text-sm text-slate-600 dark:text-slate-400 transition-colors duration-300">
                            <Legend color="bg-red-500" label="High Risk (82)" />
                            <Legend
                                color="bg-orange-500"
                                label="Medium Risk (147)"
                            />
                            <Legend
                                color="bg-yellow-400"
                                label="Low Risk (154)"
                            />
                        </div>
                    </div>

                    {/* Activity Feed */}
                    <div className="xl:col-span-2 bg-white dark:bg-slate-900/60 backdrop-blur-xl rounded-3xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-2xl border border-slate-200 dark:border-slate-800 transition-colors duration-300">
                        <h2 className="text-lg font-medium text-slate-800 dark:text-slate-300 mb-8 transition-colors duration-300">
                            Recent Activity
                        </h2>

                        <div className="space-y-6">
                            <Activity
                                icon={<Users size={16} />}
                                title="New vendor registered"
                                desc="John Smith - Stall B-15"
                                time="2m ago"
                            />

                            <Activity
                                icon={<DollarSign size={16} />}
                                title="Payment received"
                                desc="Vendor #V023"
                                time="15m ago"
                            />

                            <Activity
                                icon={<AlertCircle size={16} />}
                                title="Compliance required"
                                desc="Vendor #V045 renewal"
                                time="1h ago"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}

/* Components */

function StatCard({
    title,
    value,
    change,
    positive,
    icon,
    glow,
}: {
    title: string;
    value: string;
    change: string;
    positive: boolean;
    icon: React.ReactNode;
    glow: string;
}) {
    return (
        <div
            className={`relative bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden transition-colors duration-300 group`}
        >
            {/* Glow Accent */}
            <div
                className={`absolute inset-0 bg-gradient-to-br ${glow} to-transparent opacity-5 dark:opacity-40 transition-opacity duration-300`}
            />

            <div className="relative z-10 flex justify-between items-start">
                <div>
                    <p className="text-slate-500 dark:text-slate-400 text-sm font-medium transition-colors duration-300">
                        {title}
                    </p>
                    <h3 className="text-3xl font-bold text-slate-800 dark:text-white mt-2 tracking-tight transition-colors duration-300">
                        {value}
                    </h3>
                    <div className="flex items-center mt-3 text-sm font-medium transition-colors duration-300">
                        {positive ? (
                            <TrendingUp className="w-4 h-4 text-emerald-500 dark:text-emerald-400 mr-1" />
                        ) : (
                            <TrendingDown className="w-4 h-4 text-rose-500 dark:text-rose-400 mr-1" />
                        )}
                        <span
                            className={
                                positive
                                    ? 'text-emerald-600 dark:text-emerald-400'
                                    : 'text-rose-600 dark:text-rose-400'
                            }
                        >
                            {change}
                        </span>
                    </div>
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl text-slate-700 dark:text-slate-300 group-hover:scale-110 transition-transform duration-300 shadow-sm dark:shadow-none border border-slate-100 dark:border-none">
                    {icon}
                </div>
            </div>
        </div>
    );
}

function Activity({
    icon,
    title,
    desc,
    time,
}: {
    icon: React.ReactNode;
    title: string;
    desc: string;
    time: string;
}) {
    return (
        <div className="flex items-center justify-between group cursor-default">
            <div className="flex items-center gap-4">
                <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl text-slate-700 dark:text-slate-300 group-hover:bg-slate-100 dark:group-hover:bg-slate-700 transition-colors duration-300 border border-slate-100 dark:border-none">
                    {icon}
                </div>
                <div>
                    <p className="font-semibold text-slate-800 dark:text-white transition-colors duration-300">
                        {title}
                    </p>
                    <p className="text-sm text-slate-500 dark:text-slate-400 transition-colors duration-300">
                        {desc}
                    </p>
                </div>
            </div>
            <span className="text-sm font-medium text-slate-400 dark:text-slate-500 transition-colors duration-300">
                {time}
            </span>
        </div>
    );
}

function Legend({ color, label }: { color: string; label: string }) {
    return (
        <div className="flex items-center gap-3">
            <div className={`w-3 h-3 rounded-full ${color} shadow-sm`} />
            <span className="font-medium transition-colors duration-300">
                {label}
            </span>
        </div>
    );
}
