import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { Head } from '@inertiajs/react';
import { useState } from 'react';
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Legend,
    Line,
    LineChart,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

const breadcrumbs = [
    { title: 'Payment Reports', href: '/market-supervisor/payment-reports' },
];

const monthly = [
    { month: 'Jan', payments: 320, revenue: 400000, performance: 90 },
    { month: 'Feb', payments: 280, revenue: 350000, performance: 75 },
    { month: 'Mar', payments: 39, revenue: 45000, performance: 20 },
];
const yearly = [
    { year: '2024', payments: 3200, revenue: 4200000 },
    { year: '2025', payments: 4100, revenue: 5300000 },
    { year: '2026', payments: 639, revenue: 795000 },
];
const daily = [
    { date: '03-01', payments: 12, revenue: 15000 },
    { date: '03-02', payments: 18, revenue: 21000 },
    { date: '03-03', payments: 9, revenue: 9000 },
];

const tabs = [
    { key: 'monthly', label: 'Monthly' },
    { key: 'yearly', label: 'Yearly' },
    { key: 'daily', label: 'Daily' },
];

const pieData = [
    { name: 'Cash', value: 420 },
    { name: 'GCash', value: 150 },
    { name: 'Bank', value: 69 },
];
const pieColors = ['#2563eb', '#10b981', '#f59e42'];

export default function PaymentReports() {
    const [activeTab, setActiveTab] = useState('monthly');
    const data =
        activeTab === 'monthly'
            ? monthly
            : activeTab === 'yearly'
              ? yearly
              : daily;

    // Analytics
    const totalRevenue = data.reduce((sum, r) => sum + r.revenue, 0);
    const totalPayments = data.reduce((sum, r) => sum + r.payments, 0);
    const avgPayment = totalPayments
        ? Math.round(totalRevenue / totalPayments)
        : 0;

    // Chart key for x-axis
    const xKey =
        activeTab === 'monthly'
            ? 'month'
            : activeTab === 'yearly'
              ? 'year'
              : 'date';

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Payment Reports" />
            <div className="min-h-screen p-4 md:p-6 bg-gradient-to-br from-blue-50 via-white to-emerald-50 dark:from-[#0f172a] dark:via-slate-900 dark:to-slate-950 space-y-6">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-1">
                            Payment Reports
                        </h1>
                        <p className="text-slate-500 dark:text-slate-400 text-base md:text-lg">
                            Analytics and exportable summaries
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <button
                            className="px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow text-sm"
                            onClick={() => window.print()}
                        >
                            Export PDF
                        </button>
                        <button
                            className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 shadow text-sm"
                            onClick={() => exportCSV(data, activeTab)}
                        >
                            Export CSV
                        </button>
                    </div>
                </div>

                {/* Analytics Cards & Pie */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                    <AnalyticsCard
                        icon="💰"
                        label="Total Revenue"
                        value={`₱${totalRevenue.toLocaleString()}`}
                    />
                    <AnalyticsCard
                        icon="💳"
                        label="Total Payments"
                        value={totalPayments}
                    />
                    <AnalyticsCard
                        icon="📈"
                        label="Avg Payment"
                        value={`₱${avgPayment.toLocaleString()}`}
                    />
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 flex flex-col items-center justify-center shadow-md min-h-[110px]">
                        <span className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                            Payment Methods
                        </span>
                        <ResponsiveContainer width={90} height={90}>
                            <PieChart>
                                <Pie
                                    data={pieData}
                                    dataKey="value"
                                    nameKey="name"
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={40}
                                    innerRadius={22}
                                >
                                    {pieData.map((entry, idx) => (
                                        <Cell
                                            key={`cell-${idx}`}
                                            fill={
                                                pieColors[
                                                    idx % pieColors.length
                                                ]
                                            }
                                        />
                                    ))}
                                </Pie>
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="flex gap-2 mt-2">
                            {pieData.map((d, i) => (
                                <span
                                    key={d.name}
                                    className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400"
                                >
                                    <span
                                        className="inline-block w-2 h-2 rounded-full"
                                        style={{ background: pieColors[i] }}
                                    />
                                    {d.name}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex gap-2 mt-2">
                    {tabs.map((tab) => (
                        <button
                            key={tab.key}
                            className={`px-4 py-1.5 rounded-full font-semibold transition-all border ${activeTab === tab.key ? 'bg-blue-600 text-white border-blue-600 shadow' : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'}`}
                            onClick={() => setActiveTab(tab.key)}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Compact Bar, Line, and Area Charts */}
                <div className="grid md:grid-cols-3 gap-4 mt-1">
                    {/* Bar Chart */}
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow p-3 md:p-4 flex flex-col items-center">
                        <h2 className="text-sm font-bold mb-2">Bar Chart</h2>
                        <div className="w-full h-40">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    data={data}
                                    margin={{
                                        top: 5,
                                        right: 10,
                                        left: 0,
                                        bottom: 0,
                                    }}
                                    barSize={18}
                                >
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        stroke="#e5e7eb"
                                    />
                                    <XAxis
                                        dataKey={xKey}
                                        stroke="#64748b"
                                        fontSize={11}
                                    />
                                    <YAxis stroke="#64748b" fontSize={11} />
                                    <Tooltip
                                        contentStyle={{
                                            background: '#fff',
                                            borderRadius: 8,
                                            border: '1px solid #e5e7eb',
                                        }}
                                    />
                                    <Legend wrapperStyle={{ fontSize: 11 }} />
                                    <Bar
                                        dataKey="revenue"
                                        fill="#2563eb"
                                        name="Revenue"
                                        radius={[6, 6, 0, 0]}
                                    />
                                    <Bar
                                        dataKey="payments"
                                        fill="#10b981"
                                        name="Payments"
                                        radius={[6, 6, 0, 0]}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                    {/* Line Chart */}
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow p-3 md:p-4 flex flex-col items-center">
                        <h2 className="text-sm font-bold mb-2">Line Chart</h2>
                        <div className="w-full h-40">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart
                                    data={data}
                                    margin={{
                                        top: 5,
                                        right: 10,
                                        left: 0,
                                        bottom: 0,
                                    }}
                                >
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        stroke="#e5e7eb"
                                    />
                                    <XAxis
                                        dataKey={xKey}
                                        stroke="#64748b"
                                        fontSize={11}
                                    />
                                    <YAxis stroke="#64748b" fontSize={11} />
                                    <Tooltip
                                        contentStyle={{
                                            background: '#fff',
                                            borderRadius: 8,
                                            border: '1px solid #e5e7eb',
                                        }}
                                    />
                                    <Legend wrapperStyle={{ fontSize: 11 }} />
                                    <Line
                                        type="monotone"
                                        dataKey="revenue"
                                        stroke="#2563eb"
                                        name="Revenue"
                                        strokeWidth={2}
                                        dot={{ r: 3 }}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="payments"
                                        stroke="#10b981"
                                        name="Payments"
                                        strokeWidth={2}
                                        dot={{ r: 3 }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                    {/* Area Chart */}
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow p-3 md:p-4 flex flex-col items-center">
                        <h2 className="text-sm font-bold mb-2">Area Chart</h2>
                        <div className="w-full h-40">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart
                                    data={data}
                                    margin={{
                                        top: 5,
                                        right: 10,
                                        left: 0,
                                        bottom: 0,
                                    }}
                                >
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        stroke="#e5e7eb"
                                    />
                                    <XAxis
                                        dataKey={xKey}
                                        stroke="#64748b"
                                        fontSize={11}
                                    />
                                    <YAxis stroke="#64748b" fontSize={11} />
                                    <Tooltip
                                        contentStyle={{
                                            background: '#fff',
                                            borderRadius: 8,
                                            border: '1px solid #e5e7eb',
                                        }}
                                    />
                                    <Legend wrapperStyle={{ fontSize: 11 }} />
                                    <Area
                                        type="monotone"
                                        dataKey="revenue"
                                        stroke="#2563eb"
                                        fill="#2563eb22"
                                        name="Revenue"
                                        strokeWidth={2}
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="payments"
                                        stroke="#10b981"
                                        fill="#10b98122"
                                        name="Payments"
                                        strokeWidth={2}
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                {/* Report Table */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow overflow-hidden mt-1">
                    <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3">
                        <h2 className="text-base font-bold">
                            {tabs.find((t) => t.key === activeTab)?.label}{' '}
                            Report
                        </h2>
                    </div>
                    <ReportTable tab={activeTab} data={data} />
                </div>
            </div>
        </AppSidebarLayout>
    );
}

function AnalyticsCard({
    icon,
    label,
    value,
}: {
    icon: string;
    label: string;
    value: string | number;
}) {
    return (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 flex flex-col items-center justify-center shadow-md min-h-[110px]">
            <div className="text-xl md:text-2xl">{icon}</div>
            <div className="text-lg md:text-xl font-bold">{value}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
                {label}
            </div>
        </div>
    );
}

function ReportTable({ tab, data }: { tab: string; data: any[] }) {
    return (
        <table className="w-full text-xs md:text-sm">
            <thead className="bg-slate-100 dark:bg-slate-800">
                <tr>
                    {tab === 'monthly' && (
                        <th className="p-3 text-left">Month</th>
                    )}
                    {tab === 'yearly' && (
                        <th className="p-3 text-left">Year</th>
                    )}
                    {tab === 'daily' && <th className="p-3 text-left">Date</th>}
                    <th className="p-3 text-right">Payments</th>
                    <th className="p-3 text-right">Revenue</th>
                    {tab === 'monthly' && (
                        <th className="p-3 text-left">Performance</th>
                    )}
                </tr>
            </thead>
            <tbody>
                {data.map((row, idx) => (
                    <tr
                        key={idx}
                        className="border-t border-slate-200 dark:border-slate-800"
                    >
                        {tab === 'monthly' && (
                            <td className="p-3 font-medium">{row.month}</td>
                        )}
                        {tab === 'yearly' && (
                            <td className="p-3 font-medium">{row.year}</td>
                        )}
                        {tab === 'daily' && (
                            <td className="p-3 font-medium">{row.date}</td>
                        )}
                        <td className="p-3 text-right">
                            {row.payments.toLocaleString()}
                        </td>
                        <td className="p-3 text-right font-semibold">
                            ₱{row.revenue.toLocaleString()}
                        </td>
                        {tab === 'monthly' && (
                            <td className="p-3 w-40">
                                <div className="flex items-center gap-2">
                                    <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                                        <div
                                            className="bg-blue-600 h-2 rounded-full"
                                            style={{
                                                width: `${row.performance}%`,
                                            }}
                                        />
                                    </div>
                                    <span className="text-xs text-slate-500">
                                        {row.performance}%
                                    </span>
                                </div>
                            </td>
                        )}
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

function exportCSV(data: any[], tab: string) {
    let headers = '';
    if (tab === 'monthly') headers = 'Month,Payments,Revenue,Performance';
    if (tab === 'yearly') headers = 'Year,Payments,Revenue';
    if (tab === 'daily') headers = 'Date,Payments,Revenue';
    const rows = data.map((row) => {
        if (tab === 'monthly')
            return `${row.month},${row.payments},${row.revenue},${row.performance}`;
        if (tab === 'yearly')
            return `${row.year},${row.payments},${row.revenue}`;
        if (tab === 'daily')
            return `${row.date},${row.payments},${row.revenue}`;
        return '';
    });
    const csvContent = [headers, ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `payment-reports-${tab}.csv`;
    a.click();
    URL.revokeObjectURL(url);
}
