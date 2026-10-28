import { Head, usePage } from '@inertiajs/react';
import { BarChart3, FileSpreadsheet, Printer } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import AnalyticsView from './components/AnalyticsView';
import type { PageProps, Period } from './type';
import { exportReportCSV, printReportViaIframe } from './utils';

export default function PaymentReportsIndex() {
    const { analytics, generatedReport, filters, referenceData, auth } =
        usePage<PageProps>().props;

    const [activeFilters, setActiveFilters] = useState<{
        period: Period;
        month: number;
        year: number;
        establishment: string;
        section: string;
    }>({
        period: 'all',
        month: filters.month || new Date().getMonth() + 1,
        year: filters.year || new Date().getFullYear(),
        establishment: filters.establishment || 'all',
        section: filters.section || 'all',
    });

    const handleFilterChange = useCallback(
        (next: {
            period: Period;
            month: number;
            year: number;
            establishment: string;
            section: string;
        }) => {
            setActiveFilters(next);
        },
        [],
    );

    useEffect(() => {
        if (typeof window !== 'undefined' && window.location.search) {
            window.history.replaceState({}, '', window.location.pathname);
        }
    }, []);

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
            period: activeFilters.period,
            month: String(activeFilters.month),
            year: String(activeFilters.year),
            establishment: activeFilters.establishment,
            section: activeFilters.section,
            auto_print: '1',
        });

        printReportViaIframe(`${printPath}?${params.toString()}`);
    };

    return (
        <>
            <Head title="Reports & Analytics - MEEDO Balingasag" />

            <div className="min-h-screen bg-slate-100/90 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 p-1 sm:p-1.5 md:p-2 pb-20 sm:pb-28 transition-colors duration-300">
                <div className="mx-auto max-w-[1600px] space-y-2 sm:space-y-2.5 pb-16 sm:pb-24">
                    {/* ─── 1. TOP HEADER BAR ─────────────────────────────────── */}
                    <div className="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#161B26] shadow-2xs overflow-hidden">
                        <div className="px-3.5 sm:px-4 py-2.5 sm:py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
                            {/* Title + Subtext */}
                            <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                    <BarChart3 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                                    <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white truncate">
                                        Reports & Analytics
                                    </h1>
                                    <span className="hidden sm:inline-flex rounded border border-blue-200 bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-800 dark:border-blue-800 dark:bg-blue-950/70 dark:text-blue-300 whitespace-nowrap">
                                        MEEDO Balingasag
                                    </span>
                                </div>
                                <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                                    Market collections, unpaid rent summary, and
                                    official printable reports.
                                </p>
                            </div>

                            {/* Direct Print & Export Actions */}
                            <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() =>
                                        exportReportCSV(generatedReport)
                                    }
                                    className="h-8 px-2.5 text-xs font-semibold gap-1.5 rounded-lg shadow-2xs cursor-pointer"
                                >
                                    <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                    <span>Export CSV</span>
                                </Button>

                                <Button
                                    type="button"
                                    onClick={handleTriggerPrint}
                                    className="h-8 px-3 text-xs font-bold gap-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-2xs cursor-pointer"
                                >
                                    <Printer className="w-3.5 h-3.5 shrink-0" />
                                    <span>Print Official Reports</span>
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* ─── 2. ANALYTICS VIEW ─────────────────────────────────── */}
                    <AnalyticsView
                        analytics={analytics}
                        filters={filters}
                        referenceData={referenceData}
                        onSelectReport={() => handleTriggerPrint()}
                        onFilterChange={handleFilterChange}
                    />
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
            href: isHead
                ? '/head/reports'
                : '/market-supervisor/payment-reports',
        },
    ];

    return (
        <AppSidebarLayout breadcrumbs={dynamicBreadcrumbs}>
            {page}
        </AppSidebarLayout>
    );
};
