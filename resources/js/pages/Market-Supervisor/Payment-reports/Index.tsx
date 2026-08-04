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
            <div className="screen-container min-h-screen p-2 md:p-3 lg:p-4 bg-slate-100/80 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 transition-colors duration-300">
                <div className="max-w-[1600px] mx-auto space-y-3">
                    <div className="rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-sm dark:shadow-xl overflow-hidden transition-colors duration-300">
                        {/* Header Section */}
                        <div className="relative border-b border-blue-500/20 dark:border-blue-400/30 bg-blue-50/40 dark:bg-blue-900/10 px-4 py-3.5 backdrop-blur-xl transition-colors duration-300">
                            <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h1 className="text-xl font-bold tracking-tight text-blue-900 dark:text-blue-100 transition-colors duration-300 flex items-center gap-2">
                                            <LayoutDashboard className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                                            Reports & Analytics
                                        </h1>
                                        <span className="rounded-md border border-blue-600/30 bg-blue-600/15 px-2.5 py-0.5 text-xs font-semibold text-blue-800 dark:border-blue-400/40 dark:bg-blue-400/20 dark:text-blue-300">
                                            Executive Financial Report
                                        </span>
                                    </div>
                                    <p className="mt-0.5 text-xs sm:text-sm font-medium text-blue-700/80 dark:text-blue-300/80">
                                        System-wide market revenue, stall
                                        occupancy performance, and collection
                                        analytics.
                                    </p>
                                </div>

                                {/* Report Action Buttons */}
                                <div className="flex items-center gap-2">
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
                                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm transition-all hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                                    >
                                        <Download className="w-3.5 h-3.5 text-slate-500" />
                                        <span>Export CSV</span>
                                    </button>
                                    <button
                                        onClick={() => window.print()}
                                        className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-white px-3.5 py-1.5 text-xs font-medium text-blue-700 shadow-sm transition-all hover:bg-blue-50 dark:border-blue-800 dark:bg-slate-900 dark:text-blue-300 dark:hover:bg-slate-800 cursor-pointer"
                                    >
                                        <Printer className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                                        <span>Print Official Report</span>
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Executive Toolbar Controls */}
                        <div className="bg-slate-50/80 dark:bg-slate-900/60 border-b border-slate-200/80 dark:border-slate-800 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
                            {/* Segmented Tab Switcher */}
                            <div className="flex items-center bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-0.5 shadow-sm">
                                <button
                                    onClick={() => setActiveTab('payments')}
                                    className={`px-3.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                                        activeTab === 'payments'
                                            ? 'bg-blue-600 text-white shadow-xs'
                                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                                    }`}
                                >
                                    Payments Overview
                                </button>
                                <button
                                    onClick={() => setActiveTab('occupancy')}
                                    className={`px-3.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                                        activeTab === 'occupancy'
                                            ? 'bg-blue-600 text-white shadow-xs'
                                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                                    }`}
                                >
                                    Stall Occupancy
                                </button>
                            </div>

                            {/* Filters / Time Period Selectors */}
                            <div className="flex flex-wrap items-center gap-3">
                                {activeTab === 'payments' ? (
                                    <div className="flex items-center bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-0.5 shadow-sm">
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
                                                className={`px-3 py-1 rounded-md text-xs font-medium capitalize transition-colors cursor-pointer ${
                                                    period === p
                                                        ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs'
                                                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                                                }`}
                                            >
                                                {p}
                                            </button>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="flex flex-wrap items-center gap-2">
                                        <div className="flex items-center gap-1.5">
                                            <SlidersHorizontal className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                                            <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                                                Establishment:
                                            </span>
                                            <select
                                                value={establishmentFilter}
                                                onChange={(e) => {
                                                    setEstablishmentFilter(
                                                        e.target.value,
                                                    );
                                                    setSectionFilter('all');
                                                }}
                                                className="h-8 text-xs px-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
                                            >
                                                <option value="all">
                                                    All Establishments
                                                </option>
                                                {establishments.map((est) => (
                                                    <option
                                                        key={est}
                                                        value={est}
                                                    >
                                                        {est
                                                            .replace(/_/g, ' ')
                                                            .replace(
                                                                /\b\w/g,
                                                                (c) =>
                                                                    c.toUpperCase(),
                                                            )}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        {establishmentFilter ===
                                            'public_market' && (
                                            <div className="flex items-center gap-1.5">
                                                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                                                    Section:
                                                </span>
                                                <select
                                                    value={sectionFilter}
                                                    onChange={(e) =>
                                                        setSectionFilter(
                                                            e.target.value,
                                                        )
                                                    }
                                                    className="h-8 text-xs px-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
                                                >
                                                    <option value="all">
                                                        All Sections
                                                    </option>
                                                    {sections.map((sec) => (
                                                        <option
                                                            key={sec.section_id}
                                                            value={
                                                                sec.section_name
                                                            }
                                                        >
                                                            {sec.section_name}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Report Content Body */}
                        <div className="p-4 space-y-4">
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
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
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
                            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 overflow-hidden shadow-xs">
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
                                                onClearSelection={
                                                    onClearSelection
                                                }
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
                </div>
            </div>
        </>
    );
}

PaymentReports.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);
