import { Head } from '@inertiajs/react';
import {
    Building,
    DollarSign,
    Download,
    FileText,
    TrendingUp,
    Users,
} from 'lucide-react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';

const breadcrumbs = [
    {
        title: 'Reports & Analytics',
        href: '/market-supervisor/payment-reports',
    },
];

const revenueData = [
    { month: 'Jan', revenue: 280000 },
    { month: 'Feb', revenue: 320000 },
    { month: 'Mar', revenue: 350000 },
    { month: 'Apr', revenue: 310000 },
    { month: 'May', revenue: 360000 },
    { month: 'Jun', revenue: 340000 },
];

const vendorData = [
    { month: 'Jan', vendors: 45 },
    { month: 'Feb', vendors: 48 },
    { month: 'Mar', vendors: 52 },
    { month: 'Apr', vendors: 55 },
    { month: 'May', vendors: 57 },
    { month: 'Jun', vendors: 58 },
];

const availableReports = [
    {
        id: 1,
        title: 'Monthly Revenue Report',
        description: 'Detailed revenue breakdown for the month',
        period: 'March 2024',
        icon: DollarSign,
        color: 'bg-blue-100',
        iconColor: 'text-blue-600',
    },
    {
        id: 2,
        title: 'Vendor Activity Report',
        description: 'Vendor registration and activity statistics',
        period: 'March 2024',
        icon: Users,
        color: 'bg-blue-100',
        iconColor: 'text-blue-600',
    },
    {
        id: 3,
        title: 'Stall Occupancy Report',
        description: 'Stall utilization and vacancy rates',
        period: 'March 2024',
        icon: Building,
        color: 'bg-blue-100',
        iconColor: 'text-blue-600',
    },
    {
        id: 4,
        title: 'Payment Compliance Report',
        description: 'Payment status and overdue accounts',
        period: 'March 2024',
        icon: FileText,
        color: 'bg-blue-100',
        iconColor: 'text-blue-600',
    },
];

export default function PaymentReports() {
    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Reports & Analytics" />
            <div className="min-h-screen p-4 md:p-6 bg-gray-50">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">
                        Reports & Analytics
                    </h1>
                    <p className="text-gray-600">
                        Generate and download comprehensive reports
                    </p>
                </div>

                {/* Key Metrics Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
                    <MetricCard
                        icon={DollarSign}
                        iconColor="bg-blue-50 text-blue-600 border border-blue-100"
                        title="Monthly Revenue"
                        value="P350,000"
                        change="-1.2% from last month"
                        changeType="negative"
                    />
                    <MetricCard
                        icon={Users}
                        iconColor="bg-blue-50 text-blue-600 border border-blue-100"
                        title="Active Vendors"
                        value="58"
                        change="+6 new vendors"
                        changeType="positive"
                    />
                    <MetricCard
                        icon={Building}
                        iconColor="bg-blue-50 text-blue-600 border border-blue-100"
                        title="Occupancy Rate"
                        value="75%"
                        change="45 of 60 stalls"
                        changeType="neutral"
                    />
                    <MetricCard
                        icon={TrendingUp}
                        iconColor="bg-blue-50 text-blue-600 border border-blue-100"
                        title="Growth Rate"
                        value="12%"
                        change="Year over year"
                        changeType="positive"
                    />
                </div>

                {/* Charts Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                    {/* Revenue Trend Chart */}
                    <div className="bg-white rounded-xl shadow-sm p-6">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">
                            Revenue Trend
                        </h2>
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={revenueData}>
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        stroke="#f0f0f0"
                                    />
                                    <XAxis
                                        dataKey="month"
                                        stroke="#6b7280"
                                        fontSize={12}
                                    />
                                    <YAxis
                                        stroke="#6b7280"
                                        fontSize={12}
                                        tickFormatter={(value) =>
                                            `P${value / 1000}k`
                                        }
                                    />
                                    <Tooltip
                                        formatter={(value) => [
                                            `P${value.toLocaleString()}`,
                                            'Revenue',
                                        ]}
                                        contentStyle={{
                                            backgroundColor: '#ffffff',
                                            border: '1px solid #e5e7eb',
                                            borderRadius: '8px',
                                        }}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="revenue"
                                        stroke="#2563eb"
                                        strokeWidth={2}
                                        dot={{ fill: '#2563eb', r: 4 }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Vendor Growth Chart */}
                    <div className="bg-white rounded-xl shadow-sm p-6">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">
                            Vendor Growth
                        </h2>
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={vendorData}>
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        stroke="#f0f0f0"
                                    />
                                    <XAxis
                                        dataKey="month"
                                        stroke="#6b7280"
                                        fontSize={12}
                                    />
                                    <YAxis stroke="#6b7280" fontSize={12} />
                                    <Tooltip
                                        formatter={(value) => [
                                            value,
                                            'Vendors',
                                        ]}
                                        contentStyle={{
                                            backgroundColor: '#ffffff',
                                            border: '1px solid #e5e7eb',
                                            borderRadius: '8px',
                                        }}
                                    />
                                    <Bar
                                        dataKey="vendors"
                                        fill="#2563eb"
                                        radius={[8, 8, 0, 0]}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                {/* Available Reports Section */}
                <div className="bg-white rounded-xl shadow-sm p-6">
                    <h2 className="text-xl font-semibold text-gray-900 mb-6">
                        Available Reports
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {availableReports.map((report) => (
                            <ReportCard key={report.id} report={report} />
                        ))}
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}

function MetricCard({
    icon: Icon,
    iconColor,
    title,
    value,
    change,
    changeType,
}: {
    icon: React.ComponentType<{ className?: string }>;
    iconColor: string;
    title: string;
    value: string;
    change: string;
    changeType: 'positive' | 'negative' | 'neutral';
}) {
    const changeColor =
        changeType === 'positive'
            ? 'text-emerald-600'
            : changeType === 'negative'
              ? 'text-red-600'
              : 'text-slate-500';

    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 hover:shadow-md transition-all duration-200 overflow-hidden group">
            <div className="p-4 sm:p-6">
                <div className="flex items-start justify-between mb-3 sm:mb-4">
                    <div
                        className={`p-2 sm:p-3 rounded-xl ${iconColor} group-hover:scale-105 transition-transform duration-200`}
                    >
                        <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
                    </div>
                    <div
                        className={`text-xs sm:text-sm font-medium px-2 py-1 rounded-full ${
                            changeType === 'positive'
                                ? 'bg-emerald-50 text-emerald-600'
                                : changeType === 'negative'
                                  ? 'bg-red-50 text-red-600'
                                  : 'bg-slate-50 text-slate-500'
                        }`}
                    >
                        {changeType === 'positive'
                            ? '↑'
                            : changeType === 'negative'
                              ? '↓'
                              : '→'}
                    </div>
                </div>
                <div className="space-y-1">
                    <p className="text-xl sm:text-2xl font-bold text-slate-900 leading-tight">
                        {value}
                    </p>
                    <p className="text-xs sm:text-sm font-medium text-slate-600">
                        {title}
                    </p>
                    <p className={`text-xs ${changeColor} font-medium`}>
                        {change}
                    </p>
                </div>
            </div>
            <div className="h-1 bg-gradient-to-r from-blue-500 to-blue-600 opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
        </div>
    );
}

function ReportCard({ report }: { report: (typeof availableReports)[0] }) {
    const Icon = report.icon;

    return (
        <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
                <div className={`p-2 rounded-lg ${report.color}`}>
                    <Icon className={`w-5 h-5 ${report.iconColor}`} />
                </div>
                <span className="text-xs text-gray-500">{report.period}</span>
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">{report.title}</h3>
            <p className="text-sm text-gray-600 mb-3">{report.description}</p>
            <button className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors">
                <Download className="w-4 h-4" />
                Download Report
            </button>
        </div>
    );
}
