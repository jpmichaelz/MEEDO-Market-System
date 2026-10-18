import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, FileSpreadsheet, LayoutList, Printer } from 'lucide-react';
import { useMemo, useState, type ReactNode } from 'react';

import MarketRentalLedgerSheet from '@/components/Print/MarketRentalLedgerSheet';
import { Button } from '@/components/ui/button';
import {
    getPaymentStatusBannerTheme,
    normalizePaymentStatus,
} from '@/consts/color';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import { printMarketRentalLedgerElement } from '@/utils/printMarketRentalLedger';
import {
    LedgerHeaderCard,
    LedgerStatusBanner,
    LedgerTransactionTable,
    OfficialReceiptModal,
} from './ledger';
import type { RentalLedgerData, StallPaymentDetailed } from './payment_types';

interface PageProps {
    rental: RentalLedgerData;
    [key: string]: unknown;
}

function formatEstablishmentName(rawName?: string | null): string {
    if (!rawName) return 'Municipal Facility';
    return rawName
        .split('_')
        .map(
            (word) =>
                word.charAt(0).toUpperCase() + word.slice(1).toLowerCase(),
        )
        .join(' ');
}

function LedgerPage() {
    const { rental } = usePage<PageProps>().props;
    const [selectedReceiptPayment, setSelectedReceiptPayment] =
        useState<StallPaymentDetailed | null>(null);

    // View mode: interactive modern view vs official physical government ledger
    const [viewMode, setViewMode] = useState<'timeline' | 'ledger'>('timeline');

    const establishmentName = useMemo(() => {
        return formatEstablishmentName(rental.stall.establishment?.name);
    }, [rental.stall.establishment?.name]);

    const isMarket = useMemo(() => {
        return (rental.stall.establishment?.name || '')
            .toLowerCase()
            .includes('market');
    }, [rental.stall.establishment?.name]);

    const unitLabel = isMarket ? 'Stall' : 'Unit / Space';

    const isFullyPaid = useMemo(() => {
        return (
            rental.current_balance <= 0 ||
            normalizePaymentStatus(rental.payment_status) === 'completed'
        );
    }, [rental.current_balance, rental.payment_status]);

    const isOverdue = useMemo(() => {
        return (
            normalizePaymentStatus(rental.payment_status) === 'overdue' ||
            (rental.days_until_due !== undefined &&
                rental.days_until_due !== null &&
                rental.days_until_due < 0)
        );
    }, [rental.payment_status, rental.days_until_due]);

    const isDueSoon = useMemo(() => {
        return (
            !isOverdue &&
            !isFullyPaid &&
            (normalizePaymentStatus(rental.payment_status) === 'due_soon' ||
                rental.is_due_soon ||
                (rental.days_until_due !== undefined &&
                    rental.days_until_due !== null &&
                    rental.days_until_due >= 0 &&
                    rental.days_until_due <= 10))
        );
    }, [
        isOverdue,
        isFullyPaid,
        rental.payment_status,
        rental.is_due_soon,
        rental.days_until_due,
    ]);

    const isUpcoming = useMemo(() => {
        return (
            !isOverdue &&
            !isDueSoon &&
            !isFullyPaid &&
            (normalizePaymentStatus(rental.payment_status) === 'upcoming' ||
                (rental.days_until_due !== undefined &&
                    rental.days_until_due !== null &&
                    rental.days_until_due > 10))
        );
    }, [
        isOverdue,
        isDueSoon,
        isFullyPaid,
        rental.payment_status,
        rental.days_until_due,
    ]);

    const headerBannerTheme = useMemo(() => {
        const effectiveStatus =
            rental.current_balance <= 0 ? 'completed' : rental.payment_status;
        return getPaymentStatusBannerTheme(effectiveStatus);
    }, [rental.current_balance, rental.payment_status]);

    const vendorDisplayName = useMemo(() => {
        return (
            rental.vendor?.full_name ||
            `${rental.vendor?.first_name || ''} ${rental.vendor?.last_name || ''}`.trim() ||
            'Vendor'
        );
    }, [rental.vendor]);

    const handlePrint = () => {
        const ledgerEl = document.getElementById('market-rental-ledger-sheet');
        if (ledgerEl) {
            printMarketRentalLedgerElement(ledgerEl);
        } else {
            window.print();
        }
    };

    const totalPaidCalculated = useMemo(() => {
        return rental.payments
            .filter((p) => p.payment_status !== 'voided')
            .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
    }, [rental.payments]);

    const lastCollector = useMemo(() => {
        const paymentWithCollector = rental.payments.find((p) => p.recorded_by);
        return (
            paymentWithCollector?.recorded_by?.full_name ||
            paymentWithCollector?.recorded_by?.username ||
            'Revenue Clerk / Collector'
        );
    }, [rental.payments]);

    const hasMultipleStalls = (rental.vendor.active_stalls_count ?? 1) > 1;
    const backHref = hasMultipleStalls
        ? `/market-supervisor/manage-payments/vendor/${rental.vendor.id}`
        : '/market-supervisor/manage-payments';
    const backLabel = hasMultipleStalls
        ? `Back to ${rental.vendor.first_name}'s Stalls`
        : 'Back to Payment Ledgers';

    return (
        <>
            <Head
                title={`${unitLabel} ${rental.stall.stall_number} - Payment Ledger`}
            />

            <div className="w-full text-slate-900 dark:text-slate-100 transition-colors duration-300 bg-slate-100/90 dark:bg-[#0b0f19] min-h-screen p-2 sm:p-3 md:p-4 pb-12 sm:pb-16 md:pb-20">
                <div className="mx-auto max-w-[1600px] w-full space-y-2.5 sm:space-y-3 pb-6 sm:pb-8">
                    {/* Navigation and Top Actions */}
                    <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
                        <Link
                            href={backHref}
                            className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700/80 border border-slate-200/90 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold transition-all shadow-sm hover:shadow-md cursor-pointer"
                        >
                            <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                            <span>{backLabel}</span>
                        </Link>

                        <div className="flex items-center gap-2">
                            {/* Layout Switcher (Interactive vs Official Ledger) */}
                            <div className="flex items-center p-0.5 bg-slate-100 dark:bg-slate-800/90 rounded-xl border border-slate-200/80 dark:border-slate-700/80">
                                <button
                                    type="button"
                                    onClick={() => setViewMode('timeline')}
                                    className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                                        viewMode === 'timeline'
                                            ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                                    }`}
                                    title="Switch to interactive modern view"
                                >
                                    <LayoutList className="w-3.5 h-3.5" />
                                    <span className="hidden sm:inline">Interactive View</span>
                                    <span className="sm:hidden">Interactive</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setViewMode('ledger')}
                                    className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                                        viewMode === 'ledger'
                                            ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                                    }`}
                                    title="Switch to manual official government ledger layout"
                                >
                                    <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                    <span className="hidden sm:inline">Manual Ledger Layout</span>
                                    <span className="sm:hidden">Ledger Layout</span>
                                </button>
                            </div>

                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handlePrint}
                                className="h-8 sm:h-9 px-3 rounded-xl border border-slate-200/90 dark:border-slate-700 bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 shadow-sm hover:shadow-md cursor-pointer transition-all"
                            >
                                <Printer className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                                <span className="hidden xs:inline">
                                    Print Ledger
                                </span>
                                <span className="xs:hidden">Print</span>
                            </Button>
                        </div>
                    </div>

                    {viewMode === 'timeline' ? (
                        <>
                            {/* CONTAINER 1: Unit Profile & Summary Header */}
                            <LedgerHeaderCard
                                rental={rental}
                                unitLabel={unitLabel}
                                establishmentName={establishmentName}
                                vendorDisplayName={vendorDisplayName}
                                isFullyPaid={isFullyPaid}
                                headerBannerTheme={headerBannerTheme}
                                totalPaidCalculated={totalPaidCalculated}
                                lastCollector={lastCollector}
                            />

                            {/* Prominent Payment Status Banner with Countdown */}
                            <LedgerStatusBanner
                                isFullyPaid={isFullyPaid}
                                isOverdue={isOverdue}
                                isDueSoon={isDueSoon}
                                isUpcoming={isUpcoming}
                                currentBalance={rental.current_balance}
                                dueDate={rental.next_due_date || rental.end_date}
                                daysUntilDue={rental.days_until_due}
                            />

                            {/* CONTAINER 2: Dedicated Payment Records & Ledger Table */}
                            <LedgerTransactionTable
                                payments={rental.payments}
                                onSelectReceipt={(payment) =>
                                    setSelectedReceiptPayment(payment)
                                }
                            />

                            {/* Hidden printable sheet for interactive mode */}
                            <MarketRentalLedgerSheet
                                rental={rental}
                                isPrintOnly={true}
                                suppressPrint={!!selectedReceiptPayment}
                                id="market-rental-ledger-sheet"
                            />
                        </>
                    ) : (
                        /* OFFICIAL GOVERNMENT PHYSICAL LEDGER VIEW */
                        <div className="space-y-3.5 print:space-y-0">
                            {/* Document Control Header */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 sm:p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm print:hidden">
                                <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/90 dark:border-emerald-800/80 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0 shadow-2xs">
                                        <FileSpreadsheet className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                                            Market Rental Ledger
                                            <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                                                Official Form
                                            </span>
                                        </h3>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            Official landscape municipal accounting document for physical archiving and printing.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <Button
                                        size="sm"
                                        onClick={handlePrint}
                                        className="h-8.5 px-3.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer shadow-xs flex items-center gap-1.5"
                                    >
                                        <Printer className="w-3.5 h-3.5" />
                                        <span>Print Official Ledger</span>
                                    </Button>
                                </div>
                            </div>

                            {/* Physical Paper Desk Stage */}
                            <div className="p-3 sm:p-6 md:p-8 bg-slate-200/70 dark:bg-slate-950 rounded-2xl border border-slate-300/60 dark:border-slate-800 overflow-x-auto print:p-0 print:border-none print:bg-transparent shadow-inner">
                                <div className="shadow-2xl rounded-xs bg-white print:shadow-none mx-auto min-w-[850px] max-w-[1250px] 2xl:max-w-[1450px] w-full print:min-w-0 print:max-w-none print:w-full min-h-[880px] flex flex-col">
                                    <MarketRentalLedgerSheet
                                        rental={rental}
                                        isPrintOnly={false}
                                        suppressPrint={!!selectedReceiptPayment}
                                        id="market-rental-ledger-sheet"
                                        className="flex-1 min-h-[880px]"
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Official Receipt Modal */}
            <OfficialReceiptModal
                selectedReceiptPayment={selectedReceiptPayment}
                onClose={() => setSelectedReceiptPayment(null)}
                rental={rental}
                unitLabel={unitLabel}
                establishmentName={establishmentName}
            />
        </>
    );
}

const breadcrumbs = [
    { title: 'Payment Ledgers', href: '/market-supervisor/manage-payments' },
    { title: 'Payment Ledger', href: '#' },
];

LedgerPage.layout = (page: ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default LedgerPage;
