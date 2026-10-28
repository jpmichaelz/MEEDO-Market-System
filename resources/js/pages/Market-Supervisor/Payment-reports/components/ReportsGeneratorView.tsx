import { router } from '@inertiajs/react';
import {
    AlertTriangle,
    Building2,
    Calendar,
    CheckCircle2,
    Clock,
    Download,
    FileSpreadsheet,
    FileText,
    Filter,
    Landmark,
    Layers,
    Printer,
    Receipt,
    RefreshCw,
    Search,
    ShieldAlert,
    UserCheck,
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import type { GeneratedReport, ReferenceData, ReportFilters, ReportType } from '../type';
import { exportReportCSV, formatPHP } from '../utils';

interface ReportsGeneratorViewProps {
    generatedReport: GeneratedReport;
    filters: ReportFilters;
    referenceData: ReferenceData;
    onTriggerPrint: () => void;
}

export default function ReportsGeneratorView({
    generatedReport,
    filters,
    referenceData,
    onTriggerPrint,
}: ReportsGeneratorViewProps) {
    const [reportType, setReportType] = useState<ReportType>(filters.report_type || 'rcd');
    const [selectedDate, setSelectedDate] = useState(filters.date || new Date().toISOString().slice(0, 10));
    const [selectedMonth, setSelectedMonth] = useState(filters.month || new Date().getMonth() + 1);
    const [selectedYear, setSelectedYear] = useState(filters.year || new Date().getFullYear());
    const [selectedEstablishment, setSelectedEstablishment] = useState(filters.establishment || 'all');
    const [selectedSection, setSelectedSection] = useState(filters.section || 'all');
    const [selectedMethod, setSelectedMethod] = useState(filters.payment_method || 'all');
    const [selectedStallStatus, setSelectedStallStatus] = useState(filters.stall_status || 'all');
    const [selectedCollector, setSelectedCollector] = useState(filters.collector_id || 'all');
    const [selectedFund, setSelectedFund] = useState(filters.fund || 'GENERAL FUND');
    const [selectedReportNo, setSelectedReportNo] = useState(filters.report_no || '');
    const [isApplying, setIsApplying] = useState(false);

    // Apply Filter through Inertia without full page reload
    const handleApplyFilters = (newReportType?: ReportType) => {
        setIsApplying(true);
        const activeType = newReportType || reportType;

        router.get(
            window.location.pathname,
            {
                report_type: activeType,
                date: selectedDate,
                month: selectedMonth,
                year: selectedYear,
                establishment: selectedEstablishment,
                section: selectedSection,
                payment_method: selectedMethod,
                stall_status: selectedStallStatus,
                collector_id: selectedCollector,
                fund: selectedFund,
                report_no: selectedReportNo,
            },
            {
                only: ['generatedReport', 'filters'],
                preserveState: true,
                preserveScroll: true,
                replace: true,
                onFinish: () => {
                    setIsApplying(false);
                    if (typeof window !== 'undefined') {
                        window.history.replaceState(
                            {},
                            '',
                            window.location.pathname,
                        );
                    }
                },
            }
        );
    };

    const handleReportTypeChange = (type: ReportType) => {
        setReportType(type);
        handleApplyFilters(type);
    };

    const months = [
        { val: 1, name: 'January' },
        { val: 2, name: 'February' },
        { val: 3, name: 'March' },
        { val: 4, name: 'April' },
        { val: 5, name: 'May' },
        { val: 6, name: 'June' },
        { val: 7, name: 'July' },
        { val: 8, name: 'August' },
        { val: 9, name: 'September' },
        { val: 10, name: 'October' },
        { val: 11, name: 'November' },
        { val: 12, name: 'December' },
    ];

    const currentYear = new Date().getFullYear();
    const years = [currentYear, currentYear - 1, currentYear - 2, currentYear - 3];

    return (
        <div className="space-y-4 pb-8 sm:pb-12">
            {/* ─── 1. REPORT TYPE SELECTOR CARDS ───────────────────────────── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 sm:gap-3">
                {/* 1. Report of Collections and Deposits (RCD) */}
                <button
                    type="button"
                    onClick={() => handleReportTypeChange('rcd')}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer relative overflow-hidden ${
                        reportType === 'rcd'
                            ? 'border-indigo-600 bg-indigo-50/70 dark:border-indigo-500 dark:bg-indigo-950/40 ring-1 ring-indigo-500/40 shadow-xs'
                            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                >
                    <div className="flex items-center gap-2.5">
                        <div
                            className={`p-2 rounded-lg ${
                                reportType === 'rcd'
                                    ? 'bg-indigo-600 text-white'
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                            }`}
                        >
                            <Landmark className="w-4 h-4" />
                        </div>
                        <div>
                            <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                                RCD (A.F. # 51)
                            </h4>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                Official statutory report
                            </p>
                        </div>
                    </div>
                </button>

                {/* 2. Daily Collection Report */}
                <button
                    type="button"
                    onClick={() => handleReportTypeChange('daily_collection')}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer relative overflow-hidden ${
                        reportType === 'daily_collection'
                            ? 'border-blue-600 bg-blue-50/70 dark:border-blue-500 dark:bg-blue-950/40 ring-1 ring-blue-500/40 shadow-xs'
                            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                >
                    <div className="flex items-center gap-2.5">
                        <div
                            className={`p-2 rounded-lg ${
                                reportType === 'daily_collection'
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                            }`}
                        >
                            <Receipt className="w-4 h-4" />
                        </div>
                        <div>
                            <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                                Daily Collection (DCR)
                            </h4>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                Official receipts & remittance
                            </p>
                        </div>
                    </div>
                </button>

                {/* 3. Monthly Revenue Report */}
                <button
                    type="button"
                    onClick={() => handleReportTypeChange('monthly_revenue')}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer relative overflow-hidden ${
                        reportType === 'monthly_revenue'
                            ? 'border-blue-600 bg-blue-50/70 dark:border-blue-500 dark:bg-blue-950/40 ring-1 ring-blue-500/40 shadow-xs'
                            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                >
                    <div className="flex items-center gap-2.5">
                        <div
                            className={`p-2 rounded-lg ${
                                reportType === 'monthly_revenue'
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                            }`}
                        >
                            <FileText className="w-4 h-4" />
                        </div>
                        <div>
                            <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                                Monthly Revenue Summary
                            </h4>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                Collections vs monthly billing
                            </p>
                        </div>
                    </div>
                </button>

                {/* 4. Vendor Delinquency Report */}
                <button
                    type="button"
                    onClick={() => handleReportTypeChange('vendor_delinquency')}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer relative overflow-hidden ${
                        reportType === 'vendor_delinquency'
                            ? 'border-amber-600 bg-amber-50/70 dark:border-amber-500 dark:bg-amber-950/40 ring-1 ring-amber-500/40 shadow-xs'
                            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                >
                    <div className="flex items-center gap-2.5">
                        <div
                            className={`p-2 rounded-lg ${
                                reportType === 'vendor_delinquency'
                                    ? 'bg-amber-600 text-white'
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                            }`}
                        >
                            <ShieldAlert className="w-4 h-4" />
                        </div>
                        <div>
                            <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                                Delinquency & Aging
                            </h4>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                Overdue accounts & arrears
                            </p>
                        </div>
                    </div>
                </button>

                {/* 5. Stall Inventory Report */}
                <button
                    type="button"
                    onClick={() => handleReportTypeChange('stall_inventory')}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer relative overflow-hidden ${
                        reportType === 'stall_inventory'
                            ? 'border-emerald-600 bg-emerald-50/70 dark:border-emerald-500 dark:bg-emerald-950/40 ring-1 ring-emerald-500/40 shadow-xs'
                            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                >
                    <div className="flex items-center gap-2.5">
                        <div
                            className={`p-2 rounded-lg ${
                                reportType === 'stall_inventory'
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                            }`}
                        >
                            <Building2 className="w-4 h-4" />
                        </div>
                        <div>
                            <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                                Stall Inventory Masterlist
                            </h4>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                Space occupancy & yields
                            </p>
                        </div>
                    </div>
                </button>
            </div>

            {/* ─── 2. PARAMETER FILTER TOOLBAR ─────────────────────────────── */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-4 shadow-xs">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                        {/* Date Filter for RCD and Daily Collection */}
                        {(reportType === 'rcd' || reportType === 'daily_collection') && (
                            <div className="flex items-center gap-1.5">
                                <label htmlFor="report_date_input" className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                                    Date:
                                </label>
                                <input
                                    id="report_date_input"
                                    aria-label="Report Date"
                                    type="date"
                                    value={selectedDate}
                                    onChange={(e) => setSelectedDate(e.target.value)}
                                    className="h-8 text-xs px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                />
                            </div>
                        )}

                        {/* RCD Specific Filters: Collector, Fund, Report No */}
                        {reportType === 'rcd' && (
                            <>
                                <div className="flex items-center gap-1.5">
                                    <label htmlFor="rcd_collector_select" className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                                        Collector:
                                    </label>
                                    <select
                                        id="rcd_collector_select"
                                        aria-label="Collector"
                                        value={selectedCollector}
                                        onChange={(e) => setSelectedCollector(e.target.value)}
                                        className="h-8 text-xs px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500 max-w-[170px]"
                                    >
                                        <option value="all">All Collectors</option>
                                        {referenceData.collectors.map((c) => (
                                            <option key={c.staff_id} value={c.staff_id}>
                                                {c.first_name} {c.last_name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="flex items-center gap-1.5">
                                    <label htmlFor="rcd_fund_select" className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                                        Fund:
                                    </label>
                                    <select
                                        id="rcd_fund_select"
                                        aria-label="Fund"
                                        value={selectedFund}
                                        onChange={(e) => setSelectedFund(e.target.value)}
                                        className="h-8 text-xs px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500 max-w-[150px]"
                                    >
                                        <option value="GENERAL FUND">GENERAL FUND</option>
                                        <option value="SPECIAL EDUCATION FUND">SPECIAL EDUCATION FUND</option>
                                        <option value="TRUST FUND">TRUST FUND</option>
                                    </select>
                                </div>

                                <div className="flex items-center gap-1.5">
                                    <label htmlFor="rcd_report_no_input" className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                                        Report No:
                                    </label>
                                    <input
                                        id="rcd_report_no_input"
                                        aria-label="Report Number"
                                        type="text"
                                        placeholder="e.g. 032"
                                        value={selectedReportNo}
                                        onChange={(e) => setSelectedReportNo(e.target.value)}
                                        className="h-8 text-xs px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500 w-20"
                                    />
                                </div>
                            </>
                        )}

                        {reportType === 'monthly_revenue' && (
                            <>
                                <div className="flex items-center gap-1.5">
                                    <label htmlFor="report_month_select" className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                                        Month:
                                    </label>
                                    <select
                                        id="report_month_select"
                                        aria-label="Month"
                                        value={selectedMonth}
                                        onChange={(e) => setSelectedMonth(Number(e.target.value))}
                                        className="h-8 text-xs px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                    >
                                        {months.map((m) => (
                                            <option key={m.val} value={m.val}>
                                                {m.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="flex items-center gap-1.5">
                                    <label htmlFor="report_year_select" className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                                        Year:
                                    </label>
                                    <select
                                        id="report_year_select"
                                        aria-label="Year"
                                        value={selectedYear}
                                        onChange={(e) => setSelectedYear(Number(e.target.value))}
                                        className="h-8 text-xs px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                    >
                                        {years.map((y) => (
                                            <option key={y} value={y}>
                                                {y}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </>
                        )}

                        {/* Section Filter */}
                        {(reportType === 'monthly_revenue' ||
                            reportType === 'vendor_delinquency' ||
                            reportType === 'stall_inventory') && (
                            <div className="flex items-center gap-1.5">
                                <label htmlFor="report_section_select" className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                                    Section:
                                </label>
                                <select
                                    id="report_section_select"
                                    aria-label="Section"
                                    value={selectedSection}
                                    onChange={(e) => setSelectedSection(e.target.value)}
                                    className="h-8 text-xs px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500 max-w-[150px]"
                                >
                                    <option value="all">All Sections</option>
                                    {referenceData.sections.map((s) => (
                                        <option key={s.section_id} value={s.section_name}>
                                            {s.section_name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        {/* Payment Method Filter */}
                        {reportType === 'daily_collection' && (
                            <div className="flex items-center gap-1.5">
                                <label htmlFor="report_method_select" className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                                    Method:
                                </label>
                                <select
                                    id="report_method_select"
                                    aria-label="Payment Method"
                                    value={selectedMethod}
                                    onChange={(e) => setSelectedMethod(e.target.value)}
                                    className="h-8 text-xs px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                >
                                    <option value="all">All Methods</option>
                                    <option value="cash">Cash</option>
                                    <option value="gcash">GCash</option>
                                    <option value="bank_transfer">Bank Transfer</option>
                                </select>
                            </div>
                        )}

                        {/* Stall Status Filter */}
                        {reportType === 'stall_inventory' && (
                            <div className="flex items-center gap-1.5">
                                <label htmlFor="report_stall_status_select" className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                                    Status:
                                </label>
                                <select
                                    id="report_stall_status_select"
                                    aria-label="Stall Status"
                                    value={selectedStallStatus}
                                    onChange={(e) => setSelectedStallStatus(e.target.value)}
                                    className="h-8 text-xs px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                >
                                    <option value="all">All Statuses</option>
                                    <option value="occupied">Occupied</option>
                                    <option value="available">Available / Vacant</option>
                                    <option value="maintenance">Under Maintenance</option>
                                    <option value="reserved">Reserved</option>
                                </select>
                            </div>
                        )}

                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => handleApplyFilters()}
                            disabled={isApplying}
                            className="h-8 text-xs font-semibold gap-1.5 cursor-pointer shadow-xs"
                        >
                            <RefreshCw className={`w-3.5 h-3.5 ${isApplying ? 'animate-spin' : ''}`} />
                            Apply Filter
                        </Button>
                    </div>

                    {/* Export & Print CTAs */}
                    <div className="flex items-center gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => exportReportCSV(generatedReport)}
                            className="h-8 text-xs font-semibold gap-1.5 cursor-pointer shadow-xs"
                        >
                            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                            Export CSV
                        </Button>

                        <Button
                            type="button"
                            onClick={onTriggerPrint}
                            className="h-8 text-xs font-semibold gap-1.5 bg-blue-600 hover:bg-blue-700 text-white cursor-pointer shadow-xs"
                        >
                            <Printer className="w-3.5 h-3.5" />
                            Print Official A4
                        </Button>
                    </div>
                </div>
            </div>

            {/* ─── 3. ACTIVE REPORT SUMMARY STATS STRIP ─────────────────────── */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-linear-to-r from-slate-50 via-white to-slate-50 dark:from-slate-900/90 dark:via-slate-900 dark:to-slate-900/90 p-4 shadow-xs">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div>
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 text-[11px] font-bold uppercase tracking-wide">
                            {generatedReport.report_title}
                        </span>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                            Period: <strong className="text-slate-800 dark:text-slate-200">{generatedReport.reporting_period}</strong> • {generatedReport.filter_summary}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs">
                        {reportType === 'rcd' && (
                            <>
                                <div className="space-y-0.5">
                                    <span className="text-slate-500 dark:text-slate-400 text-[11px]">Officer:</span>
                                    <p className="font-bold text-slate-900 dark:text-slate-100">
                                        {generatedReport.accountable_officer?.name || 'Collector'}
                                    </p>
                                </div>
                                <div className="space-y-0.5">
                                    <span className="text-slate-500 dark:text-slate-400 text-[11px]">A.F. # 51 Range:</span>
                                    <p className="font-bold text-indigo-600 dark:text-indigo-400">
                                        {generatedReport.collections_section?.af51.serial_from ? `${generatedReport.collections_section.af51.serial_from} - ${generatedReport.collections_section.af51.serial_to}` : 'None'}
                                    </p>
                                </div>
                                <div className="space-y-0.5">
                                    <span className="text-slate-500 dark:text-slate-400 text-[11px]">Total Collections:</span>
                                    <p className="font-bold text-emerald-600 dark:text-emerald-400">
                                        {formatPHP(generatedReport.summary_collections?.cash ?? generatedReport.summary.total_amount)}
                                    </p>
                                </div>
                                <div className="space-y-0.5">
                                    <span className="text-slate-500 dark:text-slate-400 text-[11px]">Remitted / Deposited:</span>
                                    <p className="font-bold text-blue-600 dark:text-blue-400 text-sm">
                                        {formatPHP(generatedReport.summary_collections?.remittance ?? generatedReport.summary.total_amount)}
                                    </p>
                                </div>
                            </>
                        )}

                        {reportType === 'daily_collection' && (
                            <>
                                <div className="space-y-0.5">
                                    <span className="text-slate-500 dark:text-slate-400 text-[11px]">Total ORs:</span>
                                    <p className="font-bold text-slate-900 dark:text-slate-100">
                                        {generatedReport.summary.total_transactions}
                                    </p>
                                </div>
                                <div className="space-y-0.5">
                                    <span className="text-slate-500 dark:text-slate-400 text-[11px]">Cash Collections:</span>
                                    <p className="font-bold text-emerald-600 dark:text-emerald-400">
                                        {formatPHP(generatedReport.summary.cash_total)}
                                    </p>
                                </div>
                                <div className="space-y-0.5">
                                    <span className="text-slate-500 dark:text-slate-400 text-[11px]">Total Remittance:</span>
                                    <p className="font-bold text-blue-600 dark:text-blue-400 text-sm">
                                        {formatPHP(generatedReport.summary.total_amount)}
                                    </p>
                                </div>
                            </>
                        )}

                        {reportType === 'monthly_revenue' && (
                            <>
                                <div className="space-y-0.5">
                                    <span className="text-slate-500 dark:text-slate-400 text-[11px]">Billed:</span>
                                    <p className="font-bold text-slate-900 dark:text-slate-100">
                                        {formatPHP(generatedReport.summary.total_billed)}
                                    </p>
                                </div>
                                <div className="space-y-0.5">
                                    <span className="text-slate-500 dark:text-slate-400 text-[11px]">Collected:</span>
                                    <p className="font-bold text-emerald-600 dark:text-emerald-400">
                                        {formatPHP(generatedReport.summary.total_collected)}
                                    </p>
                                </div>
                                <div className="space-y-0.5">
                                    <span className="text-slate-500 dark:text-slate-400 text-[11px]">Efficiency:</span>
                                    <p className="font-bold text-blue-600 dark:text-blue-400 text-sm">
                                        {generatedReport.summary.collection_efficiency_rate}%
                                    </p>
                                </div>
                            </>
                        )}

                        {reportType === 'vendor_delinquency' && (
                            <>
                                <div className="space-y-0.5">
                                    <span className="text-slate-500 dark:text-slate-400 text-[11px]">Delinquent Vendors:</span>
                                    <p className="font-bold text-amber-600 dark:text-amber-400">
                                        {generatedReport.summary.delinquent_vendors_count}
                                    </p>
                                </div>
                                <div className="space-y-0.5">
                                    <span className="text-slate-500 dark:text-slate-400 text-[11px]">90+ Days Critical:</span>
                                    <p className="font-bold text-rose-600 dark:text-rose-400">
                                        {generatedReport.summary.critical_accounts_count}
                                    </p>
                                </div>
                                <div className="space-y-0.5">
                                    <span className="text-slate-500 dark:text-slate-400 text-[11px]">Total Arrears:</span>
                                    <p className="font-bold text-rose-600 dark:text-rose-400 text-sm">
                                        {formatPHP(generatedReport.summary.total_overdue_amount)}
                                    </p>
                                </div>
                            </>
                        )}

                        {reportType === 'stall_inventory' && (
                            <>
                                <div className="space-y-0.5">
                                    <span className="text-slate-500 dark:text-slate-400 text-[11px]">Total Stalls:</span>
                                    <p className="font-bold text-slate-900 dark:text-slate-100">
                                        {generatedReport.summary.total_stalls}
                                    </p>
                                </div>
                                <div className="space-y-0.5">
                                    <span className="text-slate-500 dark:text-slate-400 text-[11px]">Occupancy:</span>
                                    <p className="font-bold text-emerald-600 dark:text-emerald-400">
                                        {generatedReport.summary.occupancy_rate}%
                                    </p>
                                </div>
                                <div className="space-y-0.5">
                                    <span className="text-slate-500 dark:text-slate-400 text-[11px]">Monthly Potential:</span>
                                    <p className="font-bold text-blue-600 dark:text-blue-400 text-sm">
                                        {formatPHP(generatedReport.summary.monthly_revenue_potential)}
                                    </p>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* ─── 4. RCD LIVE FORM PREVIEW OR INTERACTIVE DATA TABLE ──────── */}
            {reportType === 'rcd' ? (
                <div className="space-y-4">
                    {/* Live Preview Header Card */}
                    <div className="rounded-2xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/50 dark:bg-blue-950/20 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="p-1.5 rounded-lg bg-blue-600 text-white shadow-xs">
                                    <FileText className="w-4 h-4" />
                                </span>
                                <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                                    Official RCD Form Live Preview (A.F. # 51)
                                </h4>
                            </div>
                            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                                Physical government standard template for Collections & Deposits. Click Print below to print on official A4.
                            </p>
                        </div>

                        <div className="flex items-center gap-2.5">
                            <Button
                                type="button"
                                onClick={onTriggerPrint}
                                className="h-9 px-4 text-xs font-bold gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-md shadow-blue-500/25 cursor-pointer"
                            >
                                <Printer className="w-4 h-4" />
                                <span>Print Official RCD (A4)</span>
                            </Button>
                        </div>
                    </div>

                    {/* Authentic On-Screen Document Paper Preview */}
                    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-950/40 p-4 sm:p-8 flex justify-center shadow-inner overflow-x-auto">
                        <div className="w-full max-w-[850px] bg-white text-black border-2 border-black p-4 sm:p-6 shadow-xl font-sans text-xs">
                            {/* Header */}
                            <div className="text-center pb-2 mb-2 border-b border-black">
                                <h2 className="text-sm sm:text-base font-black tracking-wide uppercase">
                                    REPORT OF COLLECTIONS AND DEPOSITS
                                </h2>
                                <p className="text-[11px] font-medium text-black">Balingasag, Misamis Oriental</p>
                                <p className="text-[11px] font-medium text-black">(LGU)</p>
                            </div>

                            {/* Meta */}
                            <div className="grid grid-cols-12 gap-2 border-b border-black pb-2 mb-2 text-[11px]">
                                <div className="col-span-8">
                                    <div className="flex items-baseline gap-1">
                                        <span className="font-bold">FUND :</span>
                                        <span className="font-bold uppercase underline">{generatedReport.fund || 'GENERAL FUND'}</span>
                                    </div>
                                    <div className="flex items-baseline gap-1 mt-1">
                                        <span className="font-bold">Name of Accountable Officer :</span>
                                        <span className="font-bold uppercase underline">
                                            {generatedReport.accountable_officer?.name || 'Collector'}
                                        </span>
                                    </div>
                                    <div className="pl-44 text-[10px] font-bold">
                                        {generatedReport.accountable_officer?.position || 'RCC - III'}
                                    </div>
                                </div>
                                <div className="col-span-4 text-right space-y-1">
                                    <div>
                                        <span className="font-bold">Date : </span>
                                        <span className="underline">{generatedReport.date_formatted || 'Today'}</span>
                                    </div>
                                    <div>
                                        <span className="font-bold">Report No. </span>
                                        <span className="underline">{generatedReport.report_no || '032'}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Section A */}
                            <div className="font-bold text-[10px] uppercase mb-1">A. COLLECTIONS</div>
                            <div className="font-bold text-[10px] mb-1">1. For Collectors</div>

                            <table className="w-full border-collapse border border-black mb-2 text-[10px]">
                                <thead>
                                    <tr className="border-b border-black text-center font-bold bg-slate-50">
                                        <th scope="col" rowSpan={2} className="border-r border-black p-1 w-[38%]">Type (Form No.)</th>
                                        <th scope="col" colSpan={2} className="border-r border-black p-0.5 w-[42%]">Official Receipt / Serial No.</th>
                                        <th scope="col" rowSpan={2} className="p-1 w-[20%] text-right">Amount</th>
                                    </tr>
                                    <tr className="border-b border-black text-center font-bold bg-slate-50">
                                        <th scope="col" className="border-r border-black py-0.5">From</th>
                                        <th scope="col" className="border-r border-black py-0.5">To</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr className="border-b border-black">
                                        <td className="border-r border-black p-1 text-center font-bold">
                                            {generatedReport.collections_section?.af51.type || 'A.F. # 51'}
                                        </td>
                                        <td className="border-r border-black p-1 text-center font-mono">
                                            {generatedReport.collections_section?.af51.serial_from || '—'}
                                        </td>
                                        <td className="border-r border-black p-1 text-center font-mono">
                                            {generatedReport.collections_section?.af51.serial_to || '—'}
                                        </td>
                                        <td className="p-1 text-right font-mono font-bold">
                                            {formatPHP(generatedReport.collections_section?.total_amount ?? generatedReport.summary.total_amount)}
                                        </td>
                                    </tr>
                                    <tr className="border-b border-black h-4">
                                        <td className="border-r border-black"></td>
                                        <td className="border-r border-black"></td>
                                        <td className="border-r border-black"></td>
                                        <td></td>
                                    </tr>
                                    <tr className="border-b border-black h-4">
                                        <td className="border-r border-black"></td>
                                        <td className="border-r border-black"></td>
                                        <td className="border-r border-black"></td>
                                        <td></td>
                                    </tr>
                                    <tr className="border-b border-black h-4">
                                        <td className="border-r border-black"></td>
                                        <td className="border-r border-black"></td>
                                        <td className="border-r border-black"></td>
                                        <td></td>
                                    </tr>
                                    <tr className="border-t-2 border-black font-bold bg-slate-50">
                                        <td colSpan={3} className="border-r border-black p-1 text-center uppercase">
                                            TOTAL AMOUNT
                                        </td>
                                        <td className="p-1 text-right font-mono">
                                            {formatPHP(generatedReport.collections_section?.total_amount ?? generatedReport.summary.total_amount)}
                                        </td>
                                    </tr>
                                </tbody>
                            </table>

                            {/* Accountability Table */}
                            <div className="font-bold text-[10px] uppercase my-1">ACCOUNTABILITY OF ACCOUNTABLE FORMS</div>
                            <table className="w-full border-collapse border border-black mb-2 text-[9px]">
                                <thead>
                                    <tr className="border-b border-black text-center font-bold bg-slate-50">
                                        <th scope="col" rowSpan={2} className="border-r border-black p-1 w-[16%]">Name of Form</th>
                                        <th scope="col" colSpan={3} className="border-r border-black p-0.5 w-[21%]">Beginning Balance</th>
                                        <th scope="col" colSpan={3} className="border-r border-black p-0.5 w-[21%]">Receipts</th>
                                        <th scope="col" colSpan={3} className="border-r border-black p-0.5 w-[21%]">Issued</th>
                                        <th scope="col" colSpan={3} className="p-0.5 w-[21%]">Ending Balance</th>
                                    </tr>
                                    <tr className="border-b border-black text-center font-bold bg-slate-50">
                                        <th scope="col" className="border-r border-black p-0.5">QTY</th>
                                        <th scope="col" className="border-r border-black p-0.5">From</th>
                                        <th scope="col" className="border-r border-black p-0.5">To</th>
                                        <th scope="col" className="border-r border-black p-0.5">QTY</th>
                                        <th scope="col" className="border-r border-black p-0.5">From</th>
                                        <th scope="col" className="border-r border-black p-0.5">To</th>
                                        <th scope="col" className="border-r border-black p-0.5">QTY</th>
                                        <th scope="col" className="border-r border-black p-0.5">From</th>
                                        <th scope="col" className="border-r border-black p-0.5">To</th>
                                        <th scope="col" className="border-r border-black p-0.5">QTY</th>
                                        <th scope="col" className="border-r border-black p-0.5">From</th>
                                        <th scope="col" className="p-0.5">To</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr className="text-center font-mono">
                                        <td className="border-r border-black p-1 text-left font-sans font-bold">
                                            {generatedReport.accountability_forms?.af51.name || 'A. F. # 51'}
                                        </td>
                                        <td className="border-r border-black p-0.5">{generatedReport.accountability_forms?.af51.beginning.qty || ''}</td>
                                        <td className="border-r border-black p-0.5">{generatedReport.accountability_forms?.af51.beginning.from || ''}</td>
                                        <td className="border-r border-black p-0.5">{generatedReport.accountability_forms?.af51.beginning.to || ''}</td>
                                        <td className="border-r border-black p-0.5 font-bold">{generatedReport.accountability_forms?.af51.receipts.qty || ''}</td>
                                        <td className="border-r border-black p-0.5">{generatedReport.accountability_forms?.af51.receipts.from || ''}</td>
                                        <td className="border-r border-black p-0.5">{generatedReport.accountability_forms?.af51.receipts.to || ''}</td>
                                        <td className="border-r border-black p-0.5 font-bold">{generatedReport.accountability_forms?.af51.issued.qty || ''}</td>
                                        <td className="border-r border-black p-0.5">{generatedReport.accountability_forms?.af51.issued.from || ''}</td>
                                        <td className="border-r border-black p-0.5">{generatedReport.accountability_forms?.af51.issued.to || ''}</td>
                                        <td className="border-r border-black p-0.5 font-bold">{generatedReport.accountability_forms?.af51.ending.qty || ''}</td>
                                        <td className="border-r border-black p-0.5">{generatedReport.accountability_forms?.af51.ending.from || ''}</td>
                                        <td className="p-0.5">{generatedReport.accountability_forms?.af51.ending.to || ''}</td>
                                    </tr>
                                </tbody>
                            </table>

                            {/* Summary & Dual Signatures */}
                            <div className="grid grid-cols-2 gap-3 border border-black p-2 mt-2 text-[10px]">
                                <div className="border-r border-black pr-2 space-y-1">
                                    <div className="font-bold uppercase">CERTIFICATION</div>
                                    <p className="text-[9px] text-slate-700">
                                        I hereby certify that the foregoing collections and deposits and accountability for accountable forms is true and correct.
                                    </p>
                                    <div className="text-center pt-4">
                                        <div className="font-bold uppercase">{generatedReport.accountable_officer?.name || 'Collector'}</div>
                                        <div className="text-[8px]">{generatedReport.accountable_officer?.position || 'RCC - III'}</div>
                                        <div className="border-t border-black text-[8px] mt-0.5">Name & Signature of Accountable Officer</div>
                                    </div>
                                </div>
                                <div className="pl-2 space-y-1">
                                    <div className="font-bold uppercase">VERIFICATION AND ACKNOWLEDGEMENT</div>
                                    <p className="text-[9px] text-slate-700">
                                        Verified and acknowledge receipt of <span className="font-bold uppercase underline">{generatedReport.amount_in_words}</span>.
                                    </p>
                                    <div className="text-center pt-4">
                                        <div className="font-bold uppercase">{generatedReport.liquidating_officer?.name || 'YOLANDO S. MENIANO'}</div>
                                        <div className="text-[8px]">{generatedReport.liquidating_officer?.position || 'Liquidating Officer'}</div>
                                        <div className="border-t border-black text-[8px] mt-0.5">Name & Signature of Accountable Officer</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                /* Interactive Data Table for other reports */
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
                    <div className="p-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                        <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100">
                            Detailed Records ({generatedReport.records.length} items)
                        </h4>
                    </div>

                    {generatedReport.records.length === 0 ? (
                        <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                            No records match the selected report parameters.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead className="bg-slate-50/80 dark:bg-slate-800/50 text-slate-600 dark:text-slate-300 font-semibold border-b border-slate-200 dark:border-slate-800">
                                    <tr>
                                        {Object.keys(generatedReport.records[0]).map((key) => (
                                            <th scope="col"
                                                key={key}
                                                className={`py-2.5 px-3 uppercase tracking-wider text-[11px] ${
                                                    key.includes('amount') || key.includes('rate') || key.includes('total')
                                                        ? 'text-right'
                                                        : 'text-left'
                                                }`}
                                            >
                                                {key.replace(/_/g, ' ')}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {generatedReport.records.map((row, idx) => (
                                        <tr key={idx} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                                            {Object.entries(row).map(([key, val], cellIdx) => (
                                                <td
                                                    key={cellIdx}
                                                    className={`py-2.5 px-3 text-slate-700 dark:text-slate-300 ${
                                                        key.includes('amount') || key.includes('rate') || key.includes('total')
                                                            ? 'text-right font-mono font-semibold'
                                                            : ''
                                                    } ${
                                                        key === 'or_number'
                                                            ? 'font-mono font-semibold text-blue-600 dark:text-blue-400'
                                                            : ''
                                                    }`}
                                                >
                                                    {key === 'days_overdue'
                                                        ? typeof val === 'number'
                                                            ? `${val} ${val === 1 ? 'day' : 'days'}`
                                                            : String(val ?? '—')
                                                        : typeof val === 'number' && (key.includes('amount') || key.includes('rate') || (key.includes('overdue') && key !== 'days_overdue'))
                                                        ? formatPHP(val)
                                                        : String(val ?? '—')}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
