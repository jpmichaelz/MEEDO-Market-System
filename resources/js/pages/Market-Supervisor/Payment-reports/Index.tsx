import { Head, usePage } from '@inertiajs/react';
import {
    BarChart3,
    FileSpreadsheet,
    FileText,
    LayoutDashboard,
    Printer,
} from 'lucide-react';
import { lazy, Suspense, useState } from 'react';
import { Button } from '@/components/ui/button';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import AnalyticsView from './components/AnalyticsView';
import type { PageProps } from './type';
import { breadcrumbs, exportReportCSV, printReportViaIframe } from './utils';

const ReportsGeneratorView = lazy(
    () => import('./components/ReportsGeneratorView'),
);

export default function PaymentReportsIndex() {
    const { analytics, generatedReport, filters, referenceData, auth } =
        usePage<PageProps>().props;

    const [activeTab, setActiveTab] = useState<'analytics' | 'reports'>(
        'analytics',
    );

    const handleTriggerPrint = () => {
        const isHeadRole =
            typeof window !== 'undefined' &&
            (window.location.pathname.startsWith('/head') ||
                (typeof auth?.user?.role === 'string'
                    ? auth.user.role === 'head'
                    : auth?.user?.role?.value === 'head'));

        const printPath = isHeadRole
            ? '/head/reports/print-rcd'
            : '/market-supervisor/payment-reports/print-rcd';

        const params = new URLSearchParams({
            date: filters.date || new Date().toISOString().slice(0, 10),
            collector_id: filters.collector_id || 'all',
            fund: filters.fund || 'GENERAL FUND',
            report_no: filters.report_no || '032',
            auto_print: '1',
        });

        printReportViaIframe(`${printPath}?${params.toString()}`);
    };

    const handleSelectReportFromAnalytics = (reportType: string) => {
        setActiveTab('reports');
    };

    return (
        <>
            <Head title="Reports & Analytics — MEEDO Market System" />

            <div className="min-h-screen bg-slate-100/80 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 p-1 sm:p-1.5 md:p-2 pb-20 sm:pb-28 transition-colors duration-300">
                <div className="mx-auto max-w-[1600px] space-y-2 sm:space-y-2.5 pb-16 sm:pb-24">
                    {/* ─── 1. TOP UNIFIED CONTAINER – HEADER & TAB SWITCHER ─── */}
                    <div className="rounded-xl border border-slate-200/80 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-2xs dark:shadow-xl overflow-hidden transition-colors duration-300">
                        {/* Header Section */}
                        <div className="relative border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/40 px-3.5 sm:px-4 py-2.5 sm:py-3 transition-colors duration-300">
                            <div className="relative flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                {/* Title + Subtext */}
                                <div className="flex flex-col">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 transition-colors duration-300 flex items-center gap-2">
                                            <BarChart3 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                                            Reports & Analytics
                                        </h1>

                                        <span className="rounded-md border border-blue-200/80 bg-blue-50/90 px-2 py-0.5 text-[11px] font-semibold text-blue-700 dark:border-blue-800/60 dark:bg-blue-950/50 dark:text-blue-300 transition-colors duration-300">
                                            Decision Support
                                        </span>
                                    </div>

                                    <p className="mt-0.5 text-[11px] sm:text-xs font-normal text-slate-500 dark:text-slate-400 transition-colors duration-300">
                                        Municipal market collections, space
                                        occupancy performance, and official
                                        statutory LGU report generation (RCD
                                        A.F. # 51).
                                    </p>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex items-center gap-1.5 sm:gap-2">
                                    <Button
                                        onClick={() =>
                                            exportReportCSV(generatedReport)
                                        }
                                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 sm:px-3 py-1 text-xs font-medium text-slate-700 shadow-2xs transition-all duration-200 hover:bg-slate-50 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 h-7.5 sm:h-8 cursor-pointer"
                                    >
                                        <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                                        <span>Export CSV</span>
                                    </Button>

                                    <Button
                                        onClick={handleTriggerPrint}
                                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-3 py-1 text-xs font-semibold text-white shadow-2xs transition-all duration-200 h-7.5 sm:h-8 cursor-pointer"
                                    >
                                        <Printer className="h-3.5 w-3.5" />
                                        <span>Print Official RCD</span>
                                    </Button>
                                </div>
                            </div>
                        </div>

                        {/* Navigation Tab Bar */}
                        <div className="px-3.5 sm:px-4 py-2 bg-white dark:bg-[#161B26] border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                            <div className="inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800">
                                <button
                                    type="button"
                                    onClick={() => setActiveTab('analytics')}
                                    className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer flex items-center gap-1.5 ${
                                        activeTab === 'analytics'
                                            ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-2xs font-bold'
                                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                                    }`}
                                >
                                    <LayoutDashboard className="w-3.5 h-3.5" />
                                    <span>Analytics & Performance</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setActiveTab('reports')}
                                    className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer flex items-center gap-1.5 ${
                                        activeTab === 'reports'
                                            ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-2xs font-bold'
                                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                                    }`}
                                >
                                    <FileText className="w-3.5 h-3.5" />
                                    <span>Generate Official Reports</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* ─── 2. ACTIVE VIEW CONTAINER ──────────────────────────── */}
                    <div className="transition-all duration-300">
                        {activeTab === 'analytics' ? (
                            <AnalyticsView
                                analytics={analytics}
                                onSelectReport={handleSelectReportFromAnalytics}
                            />
                        ) : (
                            <Suspense
                                fallback={
                                    <div className="space-y-4 animate-pulse">
                                        <div className="h-40 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6" />
                                        <div className="h-96 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6" />
                                    </div>
                                }
                            >
                                <ReportsGeneratorView
                                    generatedReport={generatedReport}
                                    filters={filters}
                                    referenceData={referenceData}
                                    onTriggerPrint={handleTriggerPrint}
                                />
                            </Suspense>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}

PaymentReportsIndex.layout = (page: React.ReactElement) => {
    const isHead =
        typeof window !== 'undefined'
            ? window.location.pathname.startsWith('/head')
            : false;

    const dynamicBreadcrumbs = [
        {
            title: 'Reports & Analytics',
            href: isHead ? '/head/reports' : '/market-supervisor/payment-reports',
        },
    ];

    return <AppSidebarLayout breadcrumbs={dynamicBreadcrumbs}>{page}</AppSidebarLayout>;
};
