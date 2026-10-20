import { Head, router, usePage } from '@inertiajs/react';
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
            report_no: generatedReport.report_no || filters.report_no || '032',
            auto_print: '1',
        });

        printReportViaIframe(`${printPath}?${params.toString()}`);
    };

    const handleSelectReportFromAnalytics = (reportType: string) => {
        setActiveTab('reports');
        if (filters.report_type !== reportType) {
            router.get(
                window.location.pathname,
                {
                    ...filters,
                    report_type: reportType,
                },
                {
                    preserveState: true,
                    preserveScroll: true,
                },
            );
        }
    };

    return (
        <>
            <Head title="Reports & Analytics - MEEDO Balingasag" />

            <div className="min-h-screen bg-slate-100/90 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 p-1 sm:p-1.5 md:p-2 pb-20 sm:pb-28 transition-colors duration-300">
                <div className="mx-auto max-w-[1600px] space-y-2 sm:space-y-2.5 pb-16 sm:pb-24">
                    {/* ─── 1. TOP UNIFIED CONTAINER – HEADER & TAB SWITCHER ─── */}
                    <div className="rounded-xl border border-slate-300 dark:border-slate-700/80 bg-white dark:bg-[#161B26] shadow-xs dark:shadow-xl overflow-hidden transition-colors duration-300">
                        {/* Header Section */}
                        <div className="relative border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/60 px-3.5 sm:px-4 py-2.5 sm:py-3 transition-colors duration-300">
                            <div className="relative flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                {/* Title + Subtext */}
                                <div className="flex flex-col">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h1 className="text-base sm:text-lg font-black tracking-tight text-slate-900 dark:text-slate-50 transition-colors duration-300 flex items-center gap-2">
                                            <BarChart3 className="w-5 h-5 text-blue-700 dark:text-blue-400" />
                                            Reports & Analytics
                                        </h1>

                                        <span className="rounded-md border border-blue-300 bg-blue-100/80 px-2 py-0.5 text-[11px] font-bold text-blue-900 dark:border-blue-800 dark:bg-blue-950/70 dark:text-blue-200 transition-colors duration-300">
                                            MEEDO Balingasag
                                        </span>

                                        <span className="rounded-md border border-emerald-300 bg-emerald-100/80 px-2 py-0.5 text-[11px] font-bold text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200 transition-colors duration-300">
                                            COA & LGU Auditable
                                        </span>
                                    </div>

                                    <p className="mt-0.5 text-xs font-medium text-slate-700 dark:text-slate-300 transition-colors duration-300">
                                        Municipal economic enterprise collections, space occupancy performance, and official statutory LGU report generation (RCD A.F. # 51).
                                    </p>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex items-center gap-1.5 sm:gap-2">
                                    <Button
                                        onClick={() =>
                                            exportReportCSV(generatedReport)
                                        }
                                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 sm:px-3 py-1 text-xs font-semibold text-slate-800 shadow-2xs transition-all duration-200 hover:bg-slate-100 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 h-7.5 sm:h-8 cursor-pointer"
                                    >
                                        <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
                                        <span>Export CSV</span>
                                    </Button>

                                    <Button
                                        onClick={handleTriggerPrint}
                                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 px-3 py-1 text-xs font-bold text-white shadow-2xs transition-all duration-200 h-7.5 sm:h-8 cursor-pointer"
                                    >
                                        <Printer className="h-3.5 w-3.5" />
                                        <span>Print Official RCD</span>
                                    </Button>
                                </div>
                            </div>
                        </div>

                        {/* Navigation Tab Bar */}
                        <div className="px-3.5 sm:px-4 py-2 bg-white dark:bg-[#161B26] border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                            <div role="tablist" aria-label="Payment Reports Navigation" className="inline-flex p-0.5 rounded-lg bg-slate-200/70 dark:bg-slate-900 border border-slate-300 dark:border-slate-700">
                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={activeTab === 'analytics'}
                                    onClick={() => setActiveTab('analytics')}
                                    className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer flex items-center gap-1.5 ${
                                        activeTab === 'analytics'
                                            ? 'bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-300 shadow-xs font-bold'
                                            : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white font-medium'
                                    }`}
                                >
                                    <LayoutDashboard className="w-3.5 h-3.5" />
                                    <span>Analytics & Performance</span>
                                </button>

                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={activeTab === 'reports'}
                                    onClick={() => setActiveTab('reports')}
                                    className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer flex items-center gap-1.5 ${
                                        activeTab === 'reports'
                                            ? 'bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-300 shadow-xs font-bold'
                                            : 'text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white font-medium'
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
