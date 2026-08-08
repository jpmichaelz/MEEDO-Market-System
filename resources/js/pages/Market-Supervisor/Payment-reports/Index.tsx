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
    breadcrumbs,
    calculateEstablishmentChartData,
    calculateOccupancyMetrics,
    calculatePaymentMetricsFromHistory,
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

    // Calculate all necessary data dynamically from DB paymentHistory
    const { totalRevenue, totalCompleted, totalPending, chartData } = useMemo(
        () => calculatePaymentMetricsFromHistory(paymentHistory || [], period),
        [paymentHistory, period],
    );
    const {
        totalStalls,
        occupiedStallsCount,
        vacantStallsCount,
        occupancyRate,
    } = calculateOccupancyMetrics(stalls || []);
    const establishmentChartData = useMemo(
        () => calculateEstablishmentChartData(stalls || [], establishments || []),
        [stalls, establishments],
    );
    const filteredStalls = useMemo(() => {
        return (stalls || []).filter((stall) => {
            const matchEst =
                establishmentFilter === 'all' ||
                stall.establishment_name === establishmentFilter;
            const matchSec =
                sectionFilter === 'all' || stall.section_name === sectionFilter;
            return matchEst && matchSec;
        });
    }, [stalls, establishmentFilter, sectionFilter]);

    return (
        <>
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
            <div className="screen-container min-h-screen p-1.5 sm:p-2 md:p-2.5 bg-slate-100/80 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 transition-colors duration-300">
                <div className="max-w-[1600px] mx-auto space-y-2 md:space-y-2.5">
                    <div className="rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-sm dark:shadow-xl overflow-hidden transition-colors duration-300">
                        {/* Header Section */}
                        <div className="relative border-b border-blue-500/20 dark:border-blue-400/30 bg-blue-50/40 dark:bg-blue-900/10 px-3 sm:px-3.5 py-2 sm:py-2.5 backdrop-blur-xl transition-colors duration-300">
                            <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h1 className="text-base sm:text-lg font-bold tracking-tight text-blue-900 dark:text-blue-100 transition-colors duration-300 flex items-center gap-1.5">
                                            <LayoutDashboard className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                            Reports & Analytics
                                        </h1>
                                        <span className="rounded-md border border-blue-600/30 bg-blue-600/15 px-2 py-0.5 text-[11px] font-semibold text-blue-800 dark:border-blue-400/40 dark:bg-blue-400/20 dark:text-blue-300">
                                            Executive Financial Report
                                        </span>
                                    </div>
                                    <p className="mt-0.5 text-[11px] sm:text-xs font-medium text-blue-700/80 dark:text-blue-300/80">
                                        System-wide market revenue, stall
                                        occupancy performance, and collection
                                        analytics.
                                    </p>
                                </div>

                                {/* Report Action Buttons */}
                                <div className="flex items-center gap-1.5 sm:gap-2">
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
                                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 sm:px-3 py-1 text-xs font-medium text-slate-700 shadow-xs transition-all hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer h-7.5 sm:h-8"
                                    >
                                        <Download className="w-3.5 h-3.5 text-slate-500" />
                                        <span>Export CSV</span>
                                    </button>
                                    <button
                                        onClick={() => window.print()}
                                        className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-white px-2.5 sm:px-3 py-1 text-xs font-medium text-blue-700 shadow-xs transition-all hover:bg-blue-50 dark:border-blue-800 dark:bg-slate-900 dark:text-blue-300 dark:hover:bg-slate-800 cursor-pointer h-7.5 sm:h-8"
                                    >
                                        <Printer className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                                        <span>Print Official Report</span>
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Executive Toolbar Controls */}
                        <div className="bg-slate-50/80 dark:bg-slate-900/60 border-b border-slate-200/80 dark:border-slate-800 px-3 sm:px-3.5 py-2 flex flex-wrap items-center justify-between gap-2">
                            {/* Segmented Tab Switcher */}
                            <div className="flex items-center bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-0.5 shadow-xs">
                                <button
                                    onClick={() => setActiveTab('payments')}
                                    className={`px-3 py-0.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                                        activeTab === 'payments'
                                            ? 'bg-blue-600 text-white shadow-xs'
                                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                                    }`}
                                >
                                    Payments Overview
                                </button>
                                <button
                                    onClick={() => setActiveTab('occupancy')}
                                    className={`px-3 py-0.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                                        activeTab === 'occupancy'
                                            ? 'bg-blue-600 text-white shadow-xs'
                                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                                    }`}
                                >
                                    Stall Occupancy Audit
                                </button>
                            </div>

                            {/* Filters Toolbar */}
                            {activeTab === 'payments' ? (
                                <div className="flex items-center gap-1.5">
                                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 hidden sm:inline">
                                        Time Frame:
                                    </span>
                                    <div className="flex items-center bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-0.5 shadow-xs">
                                        {(
                                            [
                                                'daily',
                                                'weekly',
                                                'monthly',
                                                'yearly',
                                            ] as Period[]
                                        ).map((p) => (
                                            <button
                                                key={p}
                                                onClick={() => setPeriod(p)}
                                                className={`px-2.5 py-0.5 text-xs font-medium rounded capitalize transition-colors cursor-pointer ${
                                                    period === p
                                                        ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                                                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                                                }`}
                                            >
                                                {p}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <div className="flex flex-wrap items-center gap-1.5">
                                    <div className="flex items-center gap-1">
                                        <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
                                        <select
                                            value={establishmentFilter}
                                            onChange={(e) =>
                                                setEstablishmentFilter(
                                                    e.target.value,
                                                )
                                            }
                                            className="h-7.5 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-2 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                        >
                                            <option value="all">
                                                All Establishments
                                            </option>
                                            {(establishments || []).map((est) => (
                                                <option
                                                    key={est}
                                                    value={est}
                                                >
                                                    {est.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <select
                                        value={sectionFilter}
                                        onChange={(e) =>
                                            setSectionFilter(e.target.value)
                                        }
                                        className="h-7.5 text-xs bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-2 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                    >
                                        <option value="all">
                                            All Sections
                                        </option>
                                        {(sections || []).map((sec) => (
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

                        {/* Content Area */}
                        <div className="p-2.5 sm:p-3 space-y-2 md:space-y-2.5">
                            {activeTab === 'payments' ? (
                                <>
                                    {/* Financial KPI Summary Cards */}
                                    <PaymentMetrics
                                        totalRevenue={totalRevenue}
                                        totalCompleted={totalCompleted}
                                        totalPending={totalPending}
                                        occupancyRate={occupancyRate}
                                    />

                                    {/* Visual Analytics Charts Grid */}
                                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-2 md:gap-2.5">
                                        <RevenueTrendChart data={chartData} />
                                        <PaymentStatusPieChart
                                            totalCompleted={totalCompleted}
                                            totalPending={totalPending}
                                        />
                                    </div>

                                    {/* Transactions Data Table */}
                                    <div className="border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden bg-white dark:bg-slate-950">
                                        <div className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-3 py-2 flex items-center justify-between">
                                            <h3 className="font-semibold text-xs text-slate-800 dark:text-slate-200 uppercase tracking-wide">
                                                Detailed Payment Log
                                            </h3>
                                            <span className="text-[11px] text-slate-500">
                                                {(paymentHistory || []).length} Record
                                                {(paymentHistory || []).length === 1
                                                    ? ''
                                                    : 's'}
                                            </span>
                                        </div>
                                        <DataTable
                                            columns={paymentColumns}
                                            data={paymentHistory || []}
                                            enableRowSelection={true}
                                            bulkActions={(
                                                selectedRows,
                                                onClearSelection,
                                            ) => (
                                                <BulkActions
                                                    selectedRows={selectedRows}
                                                    onClearSelection={
                                                        onClearSelection
                                                    }
                                                    period={period}
                                                />
                                            )}
                                        />
                                    </div>
                                </>
                            ) : (
                                <>
                                    {/* Stall Occupancy KPI Cards */}
                                    <OccupancyMetrics
                                        totalStalls={totalStalls}
                                        occupiedStallsCount={
                                            occupiedStallsCount
                                        }
                                        vacantStallsCount={vacantStallsCount}
                                        occupancyRate={occupancyRate}
                                    />

                                    {/* Occupancy Distribution Charts */}
                                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-2 md:gap-2.5">
                                        <EstablishmentOccupancyChart
                                            data={establishmentChartData}
                                        />
                                        <div className="bg-slate-50/80 dark:bg-slate-900/80 p-2.5 sm:p-3 rounded-lg border border-slate-200/60 dark:border-slate-800 shadow-xs flex flex-col justify-between">
                                            <div>
                                                <h2 className="font-semibold text-[11px] uppercase tracking-wide text-slate-700 dark:text-slate-200">
                                                    Occupancy Summary
                                                </h2>
                                                <p className="text-[11px] text-slate-500 mt-1">
                                                    Current market stall space
                                                    allocation details.
                                                </p>
                                            </div>
                                            <div className="space-y-1.5 my-2">
                                                <div className="flex justify-between items-center text-xs">
                                                    <span className="text-slate-600 dark:text-slate-400">
                                                        Total System Capacity
                                                    </span>
                                                    <span className="font-bold text-slate-900 dark:text-slate-100">
                                                        {totalStalls} Stalls
                                                    </span>
                                                </div>
                                                <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden flex">
                                                    <div
                                                        style={{
                                                            width: `${occupancyRate}%`,
                                                        }}
                                                        className="bg-blue-600 h-full rounded-full transition-all duration-500"
                                                    />
                                                </div>
                                                <div className="flex justify-between items-center text-[11px] text-slate-500 pt-0.5">
                                                    <span className="text-emerald-600 font-semibold">
                                                        ● {occupiedStallsCount}{' '}
                                                        Occupied
                                                    </span>
                                                    <span className="text-rose-500 font-semibold">
                                                        ● {vacantStallsCount}{' '}
                                                        Vacant
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Stall Directory Table */}
                                    <div className="border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden bg-white dark:bg-slate-950">
                                        <div className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-3 py-2 flex items-center justify-between">
                                            <h3 className="font-semibold text-xs text-slate-800 dark:text-slate-200 uppercase tracking-wide">
                                                Commercial Stall Directory
                                            </h3>
                                            <span className="text-[11px] text-slate-500">
                                                {filteredStalls.length} Stall
                                                {filteredStalls.length === 1
                                                    ? ''
                                                    : 's'}
                                            </span>
                                        </div>
                                        <DataTable
                                            columns={occupancyColumns}
                                            data={filteredStalls}
                                            enableRowSelection={false}
                                        />
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

PaymentReports.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);
