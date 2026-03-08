import { Head } from '@inertiajs/react';
import {
    Activity,
    AlertCircle,
    ArrowDownRight,
    ArrowUpRight,
    BarChart3,
    Calendar,
    Clock,
    CreditCard,
    DollarSign,
    PieChart,
    Store,
    Users,
} from 'lucide-react';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import type { BreadcrumbItem } from '@/types';

interface DashboardProps {
    analyticsData: {
        revenueMetrics: {
            monthly: number;
            yearly: number;
            growth: number;
            dailyAverage: number;
        };
        vendorMetrics: {
            total: number;
            active: number;
            newThisMonth: number;
            growth: number;
            riskDistribution: {
                high: number;
                medium: number;
                low: number;
            };
        };
        stallMetrics: {
            total: number;
            occupied: number;
            vacant: number;
            occupancyRate: number;
        };
        transactionMetrics: {
            monthly: number;
            dailyAverage: number;
            weeklyTotal: number;
            projection: number;
        };
        monthlyTrend: Array<{
            month: string;
            revenue: number;
            vendors: number;
        }>;
        recentActivities: Array<{
            id: string;
            type: 'vendor' | 'payment' | 'alert';
            title: string;
            desc: string;
            time: string;
            color: 'emerald' | 'blue' | 'orange' | 'red';
            amount?: number;
        }>;
        paymentBreakdown: Array<{
            method: string;
            amount: number;
            percentage: number;
        }>;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/market-supervisor/dashboard' },
];

// Format currency
const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
};

// Format large numbers
const formatNumber = (num: number) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
};

export default function SupervisorDashboard({ analyticsData }: DashboardProps) {
    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Market Supervisor Dashboard" />

            <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 text-slate-900 dark:text-white p-6">
                <div className="max-w-7xl mx-auto space-y-6">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                                Market Supervisor Dashboard
                            </h1>
                            <p className="text-slate-500 dark:text-slate-400 mt-1">
                                Real-time market analytics and insights
                            </p>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                            <Calendar className="w-4 h-4" />
                            <span>
                                {new Date().toLocaleDateString('en-US', {
                                    weekday: 'long',
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                })}
                            </span>
                        </div>
                    </div>

                    {/* Key Metrics Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <MetricCard
                            title="Monthly Revenue"
                            value={formatCurrency(
                                analyticsData.revenueMetrics.monthly,
                            )}
                            change={`${analyticsData.revenueMetrics.growth > 0 ? '+' : ''}${analyticsData.revenueMetrics.growth}%`}
                            positive={analyticsData.revenueMetrics.growth >= 0}
                            icon={<DollarSign className="w-5 h-5" />}
                            color="blue"
                            subtitle={`Daily avg: ${formatCurrency(analyticsData.revenueMetrics.dailyAverage)}`}
                        />
                        <MetricCard
                            title="Active Vendors"
                            value={analyticsData.vendorMetrics.active.toString()}
                            change={`${analyticsData.vendorMetrics.growth > 0 ? '+' : ''}${analyticsData.vendorMetrics.growth}%`}
                            positive={analyticsData.vendorMetrics.growth >= 0}
                            icon={<Users className="w-5 h-5" />}
                            color="emerald"
                            subtitle={`${analyticsData.vendorMetrics.newThisMonth} new this month`}
                        />
                        <MetricCard
                            title="Occupancy Rate"
                            value={`${analyticsData.stallMetrics.occupancyRate}%`}
                            change={`${analyticsData.stallMetrics.occupied} occupied`}
                            positive={
                                analyticsData.stallMetrics.occupancyRate >= 60
                            }
                            icon={<Store className="w-5 h-5" />}
                            color="purple"
                            subtitle={`${analyticsData.stallMetrics.vacant} available`}
                        />
                        <MetricCard
                            title="Monthly Transactions"
                            value={formatNumber(
                                analyticsData.transactionMetrics.monthly,
                            )}
                            change={`${analyticsData.transactionMetrics.dailyAverage} daily avg`}
                            positive={true}
                            icon={<CreditCard className="w-5 h-5" />}
                            color="orange"
                            subtitle={`Weekly: ${formatCurrency(analyticsData.transactionMetrics.weeklyTotal)}`}
                        />
                    </div>

                    {/* Charts and Analytics */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
                        {/* Revenue Trend Chart */}
                        <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm border border-slate-200 dark:border-slate-700">
                            <div className="flex items-center justify-between mb-3">
                                <h3 className="text-sm font-semibold text-slate-800 dark:text-white flex items-center">
                                    <BarChart3 className="w-4 h-4 mr-2" />
                                    Revenue & Vendor Growth
                                </h3>
                                <select className="text-xs border border-slate-300 dark:border-slate-600 rounded px-2 py-1 bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                                    <option>Last 6 months</option>
                                    <option>Last year</option>
                                </select>
                            </div>
                            <div className="h-48 flex items-end space-x-1">
                                {analyticsData.monthlyTrend.length > 0 ? (
                                    analyticsData.monthlyTrend.map(
                                        (item, index) => {
                                            const maxRevenue = Math.max(
                                                ...analyticsData.monthlyTrend.map(
                                                    (t) => t.revenue,
                                                ),
                                            );
                                            const maxVendors = Math.max(
                                                ...analyticsData.monthlyTrend.map(
                                                    (t) => t.vendors,
                                                ),
                                            );

                                            return (
                                                <div
                                                    key={index}
                                                    className="flex-1 flex flex-col items-center group"
                                                >
                                                    <div className="w-full space-y-1">
                                                        <div
                                                            className="h-16 bg-blue-500 dark:bg-blue-400 rounded-t transition-all duration-300 group-hover:bg-blue-600 dark:group-hover:bg-blue-500"
                                                            style={{
                                                                height: `${maxRevenue > 0 ? (item.revenue / maxRevenue) * 64 : 0}px`,
                                                            }}
                                                            title={`Revenue: ${formatCurrency(item.revenue)}`}
                                                        />
                                                        <div
                                                            className="h-8 bg-emerald-500 dark:bg-emerald-400 rounded-b transition-all duration-300 group-hover:bg-emerald-600 dark:group-hover:bg-emerald-500"
                                                            style={{
                                                                height: `${maxVendors > 0 ? (item.vendors / maxVendors) * 32 : 0}px`,
                                                            }}
                                                            title={`Vendors: ${item.vendors}`}
                                                        />
                                                    </div>
                                                    <span className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                                                        {item.month}
                                                    </span>
                                                </div>
                                            );
                                        },
                                    )
                                ) : (
                                    <div className="col-span-full text-center text-slate-500 dark:text-slate-400 py-8">
                                        No trend data available
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Risk Distribution */}
                        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm border border-slate-200 dark:border-slate-700">
                            <h3 className="text-sm font-semibold text-slate-800 dark:text-white mb-3 flex items-center">
                                <PieChart className="w-4 h-4 mr-2" />
                                Risk Distribution
                            </h3>
                            <div className="space-y-2">
                                <CompactRiskItem
                                    label="High Risk"
                                    count={
                                        analyticsData.vendorMetrics
                                            .riskDistribution.high
                                    }
                                    color="red"
                                    percentage={
                                        analyticsData.vendorMetrics
                                            .riskDistribution.high > 0
                                            ? Math.round(
                                                  (analyticsData.vendorMetrics
                                                      .riskDistribution.high /
                                                      (analyticsData
                                                          .vendorMetrics
                                                          .riskDistribution
                                                          .high +
                                                          analyticsData
                                                              .vendorMetrics
                                                              .riskDistribution
                                                              .medium +
                                                          analyticsData
                                                              .vendorMetrics
                                                              .riskDistribution
                                                              .low)) *
                                                      100,
                                              )
                                            : 0
                                    }
                                />
                                <CompactRiskItem
                                    label="Medium Risk"
                                    count={
                                        analyticsData.vendorMetrics
                                            .riskDistribution.medium
                                    }
                                    color="orange"
                                    percentage={
                                        analyticsData.vendorMetrics
                                            .riskDistribution.medium > 0
                                            ? Math.round(
                                                  (analyticsData.vendorMetrics
                                                      .riskDistribution.medium /
                                                      (analyticsData
                                                          .vendorMetrics
                                                          .riskDistribution
                                                          .high +
                                                          analyticsData
                                                              .vendorMetrics
                                                              .riskDistribution
                                                              .medium +
                                                          analyticsData
                                                              .vendorMetrics
                                                              .riskDistribution
                                                              .low)) *
                                                      100,
                                              )
                                            : 0
                                    }
                                />
                                <CompactRiskItem
                                    label="Low Risk"
                                    count={
                                        analyticsData.vendorMetrics
                                            .riskDistribution.low
                                    }
                                    color="yellow"
                                    percentage={
                                        analyticsData.vendorMetrics
                                            .riskDistribution.low > 0
                                            ? Math.round(
                                                  (analyticsData.vendorMetrics
                                                      .riskDistribution.low /
                                                      (analyticsData
                                                          .vendorMetrics
                                                          .riskDistribution
                                                          .high +
                                                          analyticsData
                                                              .vendorMetrics
                                                              .riskDistribution
                                                              .medium +
                                                          analyticsData
                                                              .vendorMetrics
                                                              .riskDistribution
                                                              .low)) *
                                                      100,
                                              )
                                            : 0
                                    }
                                />
                            </div>
                            <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-600">
                                <div className="text-xs text-slate-600 dark:text-slate-400">
                                    Total Vendors:{' '}
                                    <span className="font-bold text-slate-800 dark:text-white">
                                        {analyticsData.vendorMetrics.total}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Payment Analytics & Activity */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
                        {/* Payment Breakdown */}
                        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm border border-slate-200 dark:border-slate-700">
                            <h3 className="text-sm font-semibold text-slate-800 dark:text-white mb-3 flex items-center">
                                <CreditCard className="w-4 h-4 mr-2" />
                                Payment Analytics
                            </h3>
                            <div className="space-y-3">
                                <div className="flex justify-between items-center">
                                    <span className="text-xs text-slate-600 dark:text-slate-400">
                                        Daily Average
                                    </span>
                                    <span className="text-sm font-bold text-slate-800 dark:text-white">
                                        {formatCurrency(
                                            analyticsData.revenueMetrics
                                                .dailyAverage,
                                        )}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-xs text-slate-600 dark:text-slate-400">
                                        Weekly Total
                                    </span>
                                    <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                                        {formatCurrency(
                                            analyticsData.transactionMetrics
                                                .weeklyTotal,
                                        )}
                                    </span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-xs text-slate-600 dark:text-slate-400">
                                        Monthly Projection
                                    </span>
                                    <span className="text-sm font-bold text-blue-600 dark:text-blue-400">
                                        {formatCurrency(
                                            analyticsData.transactionMetrics
                                                .projection,
                                        )}
                                    </span>
                                </div>
                            </div>
                            <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-600">
                                <div className="space-y-2">
                                    {analyticsData.paymentBreakdown.length >
                                    0 ? (
                                        analyticsData.paymentBreakdown.map(
                                            (payment, index) => (
                                                <div
                                                    key={index}
                                                    className="flex justify-between items-center"
                                                >
                                                    <span className="text-xs text-slate-600 dark:text-slate-400">
                                                        {payment.method}
                                                    </span>
                                                    <div className="flex items-center space-x-2">
                                                        <div className="w-16 bg-slate-200 dark:bg-slate-600 rounded-full h-2">
                                                            <div
                                                                className={`h-2 rounded-full ${
                                                                    payment.method ===
                                                                    'Cash'
                                                                        ? 'bg-emerald-500'
                                                                        : payment.method ===
                                                                                'GCash' ||
                                                                            payment.method ===
                                                                                'Bank Transfer'
                                                                          ? 'bg-blue-500'
                                                                          : 'bg-purple-500'
                                                                }`}
                                                                style={{
                                                                    width: `${payment.percentage}%`,
                                                                }}
                                                            />
                                                        </div>
                                                        <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                                                            {payment.percentage}
                                                            %
                                                        </span>
                                                    </div>
                                                    <span className="text-sm font-bold text-slate-800 dark:text-white">
                                                        {formatCurrency(
                                                            payment.amount,
                                                        )}
                                                    </span>
                                                </div>
                                            ),
                                        )
                                    ) : (
                                        <div className="text-xs text-slate-500 dark:text-slate-400 text-center py-2">
                                            No payment data available for this
                                            month
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Recent Activity */}
                        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm border border-slate-200 dark:border-slate-700">
                            <div className="flex items-center justify-between mb-3">
                                <h3 className="text-sm font-semibold text-slate-800 dark:text-white flex items-center">
                                    <Activity className="w-4 h-4 mr-2" />
                                    Recent Activity
                                </h3>
                                <button className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium">
                                    View All
                                </button>
                            </div>
                            <div className="space-y-2 max-h-64 overflow-y-auto">
                                {analyticsData.recentActivities.map(
                                    (activity) => (
                                        <CompactActivityItem
                                            key={activity.id}
                                            {...activity}
                                        />
                                    ),
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}

// Compact Components
function MetricCard({
    title,
    value,
    change,
    positive,
    color,
    subtitle,
    icon,
}: {
    title: string;
    value: string;
    change: string;
    positive: boolean;
    icon: React.ReactNode;
    color: 'blue' | 'emerald' | 'purple' | 'orange';
    subtitle?: string;
}) {
    const colorClasses = {
        blue: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800',
        emerald:
            'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800',
        purple: 'bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800',
        orange: 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800',
    };

    const iconColorClasses = {
        blue: 'text-blue-600 dark:text-blue-400',
        emerald: 'text-emerald-600 dark:text-emerald-400',
        purple: 'text-purple-600 dark:text-purple-400',
        orange: 'text-orange-600 dark:text-orange-400',
    };

    return (
        <div
            className={`relative ${colorClasses[color]} rounded-xl p-4 border transition-all duration-300 hover:shadow-lg hover:scale-[1.02]`}
        >
            <div className="flex items-start justify-between mb-3">
                <div
                    className={`p-2 rounded-lg ${iconColorClasses[color]} bg-opacity-10`}
                >
                    {icon}
                </div>
                <div
                    className={`flex items-center space-x-1 text-xs font-medium ${
                        positive
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-red-600 dark:text-red-400'
                    }`}
                >
                    {positive ? (
                        <ArrowUpRight className="w-3 h-3" />
                    ) : (
                        <ArrowDownRight className="w-3 h-3" />
                    )}
                    <span>{change}</span>
                </div>
            </div>
            <div>
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    {title}
                </p>
                <p className="text-xl font-bold text-slate-800 dark:text-white">
                    {value}
                </p>
                {subtitle && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {subtitle}
                    </p>
                )}
            </div>
        </div>
    );
}

function CompactRiskItem({
    label,
    count,
    color,
    percentage,
}: {
    label: string;
    count: number;
    color: 'red' | 'orange' | 'yellow';
    percentage: number;
}) {
    const colorClasses = {
        red: 'bg-red-100 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-700 dark:text-red-400',
        orange: 'bg-orange-100 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800 text-orange-700 dark:text-orange-400',
        yellow: 'bg-yellow-100 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800 text-yellow-700 dark:text-yellow-400',
    };

    return (
        <div className="flex items-center justify-between py-1">
            <div className="flex items-center space-x-2">
                <div
                    className={`w-2 h-2 rounded-full ${colorClasses[color]}`}
                />
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    {label}
                </span>
            </div>
            <div className="text-right">
                <span className="text-sm font-bold text-slate-800 dark:text-white">
                    {count}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                    ({percentage}%)
                </span>
            </div>
        </div>
    );
}

function CompactActivityItem({
    type,
    title,
    desc,
    time,
    color,
    amount,
}: {
    type: 'vendor' | 'payment' | 'alert';
    title: string;
    desc: string;
    time: string;
    color: 'emerald' | 'blue' | 'orange' | 'red';
    amount?: number;
}) {
    const colorClasses = {
        emerald:
            'bg-emerald-100 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400',
        blue: 'bg-blue-100 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-400',
        orange: 'bg-orange-100 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800 text-orange-700 dark:text-orange-400',
        red: 'bg-red-100 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-700 dark:text-red-400',
    };

    const getActivityIcon = () => {
        switch (type) {
            case 'vendor':
                return <Users className="w-3 h-3" />;
            case 'payment':
                return <DollarSign className="w-3 h-3" />;
            case 'alert':
                return <AlertCircle className="w-3 h-3" />;
            default:
                return <Activity className="w-3 h-3" />;
        }
    };

    return (
        <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-700/70 transition-colors duration-200">
            <div className="flex items-center space-x-3">
                <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center ${colorClasses[color]}`}
                >
                    {getActivityIcon()}
                </div>
                <div className="flex-1">
                    <p className="text-sm font-medium text-slate-800 dark:text-white">
                        {title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                        {desc}
                    </p>
                </div>
            </div>
            <div className="text-right">
                {amount && (
                    <span
                        className={`text-sm font-bold block mb-1 ${
                            type === 'payment'
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : type === 'alert'
                                  ? 'text-orange-600 dark:text-orange-400'
                                  : 'text-red-600 dark:text-red-400'
                        }`}
                    >
                        {type === 'payment'
                            ? '+'
                            : type === 'alert'
                              ? '!'
                              : '-'}
                        {formatCurrency(amount)}
                    </span>
                )}
                <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center">
                    <Clock className="w-3 h-3 mr-1" />
                    {time}
                </span>
            </div>
        </div>
    );
}
