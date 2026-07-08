import { DataTable } from '@/components/ui/data-table';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { Head, usePage } from '@inertiajs/react';
import {
    Download,
    LayoutDashboard,
    Printer,
    SlidersHorizontal,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { occupancyColumns, paymentColumns } from './columns';
import { BulkActions } from './components/BulkActions';
import { EstablishmentOccupancyChart } from './components/EstablishmentOccupancyChart';
import { OccupancyMetrics } from './components/OccupancyMetrics';
import PaymentHistoryReports from './components/PaymentHistoryReports';
import { PaymentMetrics } from './components/PaymentMetrics';
import { PaymentStatusPieChart } from './components/PaymentStatusPieChart';
import { RevenueTrendChart } from './components/RevenueTrendChart';
import VendorOccupancyView from './components/VendorOccupancyView';
import type { PageProps, Period } from './type';
import {
    PERIOD_DATA,
    breadcrumbs,
    calculateEstablishmentChartData,
    calculateOccupancyMetrics,
    calculatePaymentMetrics,
    exportCSV,
} from './utils';

export default function PaymentReports() {
    const [activeTab, setActiveTab] = useState<'payments' | 'occupancy'>(
        'payments',
    );
    const [period, setPeriod] = useState<Period>('monthly');
    const [establishmentFilter, setEstablishmentFilter] =
        useState<string>('all');
    const [sectionFilter, setSectionFilter] = useState<string>('all');

    const { paymentHistory, stalls, establishments, sections, auth } =
        usePage<PageProps>().props;

    // Calculate all necessary data
    const chartData = PERIOD_DATA[period];
    const { totalRevenue, totalCompleted, totalPending } =
        calculatePaymentMetrics(chartData);
    const {
        totalStalls,
        occupiedStallsCount,
        vacantStallsCount,
        occupancyRate,
    } = calculateOccupancyMetrics(stalls);
    const establishmentChartData = useMemo(
        () => calculateEstablishmentChartData(stalls, establishments),
        [stalls, establishments],
    );
    const filteredStalls = useMemo(() => {
        return stalls.filter((stall) => {
            const matchEst =
                establishmentFilter === 'all' ||
                stall.establishment_name === establishmentFilter;
            const matchSec =
                sectionFilter === 'all' || stall.section_name === sectionFilter;
            return matchEst && matchSec;
        });
    }, [stalls, establishmentFilter, sectionFilter]);

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <Head title="Reports & Analytics" />

            {/* Print Styling Rules */}
            <style>{`
                @media print {
                    [data-sidebar="sidebar"],
                    header,
                    .no-print,
                    .screen-container {
                        display: none !important;
                    }
                    body, html, #app {
                        background: white !important;
                        color: black !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        width: 100% !important;
                        height: auto !important;
                    }
                    .print-only {
                        display: block !important;
                        visibility: visible !important;
                        width: 100% !important;
                    }
                    tr {
                        page-break-inside: avoid !important;
                        break-inside: avoid !important;
                    }
                    thead {
                        display: table-header-group !important;
                    }
                    .print-table th,
                    .print-table td {
                        border: 1px solid #000000 !important;
                        padding: 6px 8px !important;
                        font-family: Georgia, serif !important;
                        color: #000000 !important;
                    }
                }
                
                @media screen {
                    .print-only {
                        display: none !important;
                    }
                }
            `}</style>

            {/* Print Only Components */}
            <PaymentHistoryReports
                data={paymentHistory}
                period={period}
                currentUser={auth.user}
            />
            <VendorOccupancyView
                data={filteredStalls}
                establishmentFilter={establishmentFilter}
                sectionFilter={sectionFilter}
                currentUser={auth.user}
            />

            {/* Screen Container */}
            <div className="screen-container min-h-screen p-4 md:p-6 bg-slate-50/50 dark:bg-gray-950 transition-colors duration-300 font-sans">
                <div className="max-w-7xl mx-auto space-y-6">
                    {/* Header */}
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white dark:bg-gray-900 p-5 rounded-2xl border border-slate-200/60 dark:border-gray-800/60 shadow-sm">
                        <div className="space-y-1">
                            <div className="flex items-center gap-2">
                                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-500/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400">
                                    Supervisor Hub
                                </span>
                            </div>
                            <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
                                <LayoutDashboard className="w-6 h-6 text-blue-600 dark:text-blue-500" />
                                Reports & Analytics
                            </h1>
                        </div>
                        {/* Actions & Tab Capsule */}
                        <div className="flex flex-wrap items-center gap-3">
                            {/* Slide Capsule Switcher */}
                            <div className="flex items-center bg-slate-100 dark:bg-gray-800/80 border border-slate-200/50 dark:border-gray-700/50 rounded-full p-1.5 gap-1.5 shadow-inner">
                                <button
                                    onClick={() => setActiveTab('payments')}
                                    className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all duration-300 cursor-pointer ${
                                        activeTab === 'payments'
                                            ? 'bg-blue-600 text-white shadow-md shadow-blue-600/15 scale-105'
                                            : 'text-slate-600 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                                    }`}
                                >
                                    Payments
                                </button>
                                <button
                                    onClick={() => setActiveTab('occupancy')}
                                    className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all duration-300 cursor-pointer ${
                                        activeTab === 'occupancy'
                                            ? 'bg-blue-600 text-white shadow-md shadow-blue-600/15 scale-105'
                                            : 'text-slate-600 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                                    }`}
                                >
                                    Occupancy
                                </button>
                            </div>
                            {activeTab === 'payments' && (
                                <div className="flex items-center bg-slate-100 dark:bg-gray-800/80 border border-slate-200/50 dark:border-gray-700/50 rounded-full p-1.5 gap-0.5">
                                    {(
                                        [
                                            'weekly',
                                            'monthly',
                                            'yearly',
                                        ] as Period[]
                                    ).map((p) => (
                                        <button
                                            key={p}
                                            onClick={() => setPeriod(p)}
                                            className={`px-3 py-1 rounded-full text-xs font-bold capitalize transition-all duration-200 cursor-pointer ${
                                                period === p
                                                    ? 'bg-indigo-600 text-white shadow-sm'
                                                    : 'text-slate-600 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                                            }`}
                                        >
                                            {p}
                                        </button>
                                    ))}
                                </div>
                            )}
                            <button
                                onClick={() =>
                                    exportCSV(
                                        activeTab,
                                        period,
                                        paymentHistory,
                                        filteredStalls,
                                        establishmentFilter,
                                    )
                                }
                                className="flex items-center gap-1.5 px-4 py-2 border border-slate-200 dark:border-gray-700 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-xl bg-white dark:bg-gray-800 hover:bg-slate-50 dark:hover:bg-gray-700 hover:border-slate-300 transition-all shadow-sm cursor-pointer"
                            >
                                <Download className="w-3.5 h-3.5 text-slate-500" />
                                Export CSV
                            </button>
                            <button
                                onClick={() => window.print()}
                                className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-xl hover:bg-blue-700 transition-all shadow-md shadow-blue-500/10 cursor-pointer"
                            >
                                <Printer className="w-3.5 h-3.5" />
                                Print Official
                            </button>
                        </div>
                    </div>
                    {/* Occupancy Filters */}
                    {activeTab === 'occupancy' && (
                        <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-white/70 dark:bg-gray-900/60 backdrop-blur-md rounded-2xl border border-slate-200/60 dark:border-gray-800/60 shadow-sm animate-fadeIn">
                            <div className="flex items-center gap-2">
                                <SlidersHorizontal className="w-4 h-4 text-blue-600 dark:text-blue-500" />
                                <span className="text-sm font-bold text-slate-800 dark:text-slate-200">
                                    Filter Data:
                                </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-4">
                                <div className="flex items-center gap-2">
                                    <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                                        Establishment:
                                    </label>
                                    <select
                                        value={establishmentFilter}
                                        onChange={(e) => {
                                            setEstablishmentFilter(
                                                e.target.value,
                                            );
                                            setSectionFilter('all');
                                        }}
                                        className="px-3 py-1.5 text-xs border border-slate-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer transition-all"
                                    >
                                        <option value="all">
                                            All Establishments
                                        </option>
                                        {establishments.map((est) => (
                                            <option key={est} value={est}>
                                                {est
                                                    .replace(/_/g, ' ')
                                                    .replace(/\b\w/g, (c) =>
                                                        c.toUpperCase(),
                                                    )}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                {establishmentFilter === 'public_market' && (
                                    <div className="flex items-center gap-2">
                                        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                                            Section:
                                        </label>
                                        <select
                                            value={sectionFilter}
                                            onChange={(e) =>
                                                setSectionFilter(e.target.value)
                                            }
                                            className="px-3 py-1.5 text-xs border border-slate-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20 cursor-pointer transition-all"
                                        >
                                            <option value="all">
                                                All Sections
                                            </option>
                                            {sections.map((sec) => (
                                                <option
                                                    key={sec.section_id}
                                                    value={sec.section_name}
                                                >
                                                    {sec.section_name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                    {/* Metrics Grid */}
                    {activeTab === 'payments' ? (
                        <PaymentMetrics
                            totalRevenue={totalRevenue}
                            totalCompleted={totalCompleted}
                            totalPending={totalPending}
                            occupancyRate={occupancyRate}
                        />
                    ) : (
                        <OccupancyMetrics
                            totalStalls={totalStalls}
                            occupiedStallsCount={occupiedStallsCount}
                            vacantStallsCount={vacantStallsCount}
                            occupancyRate={occupancyRate}
                        />
                    )}
                    {/* Charts Container */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {activeTab === 'payments' ? (
                            <>
                                <RevenueTrendChart data={chartData} />
                                <PaymentStatusPieChart
                                    totalCompleted={totalCompleted}
                                    totalPending={totalPending}
                                />
                                <EstablishmentOccupancyChart
                                    data={establishmentChartData}
                                />
                            </>
                        ) : (
                            <EstablishmentOccupancyChart
                                data={establishmentChartData}
                            />
                        )}
                    </div>
                    {/* Data Tables */}
                    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-slate-200/60 dark:border-gray-800/60 shadow-sm overflow-hidden">
                        {activeTab === 'payments' ? (
                            <DataTable
                                columns={paymentColumns}
                                data={paymentHistory}
                                enableRowSelection
                                bulkActions={(
                                    selectedRows,
                                    onClearSelection,
                                ) => (
                                    <BulkActions
                                        selectedRows={selectedRows}
                                        onClearSelection={onClearSelection}
                                        period={period}
                                    />
                                )}
                            />
                        ) : (
                            <DataTable
                                columns={occupancyColumns}
                                data={filteredStalls}
                            />
                        )}
                    </div>
                </div>
            </div>
        </AppSidebarLayout>
    );
}
