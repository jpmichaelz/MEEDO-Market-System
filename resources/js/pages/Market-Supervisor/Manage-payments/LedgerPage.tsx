import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, Printer } from 'lucide-react';
import { useMemo, useState, type ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import {
    getPaymentStatusBannerTheme,
    normalizePaymentStatus,
} from '@/consts/color';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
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
        window.print();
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

    return (
        <>
            <Head
                title={`${unitLabel} ${rental.stall.stall_number} - Payment Ledger`}
            />

            <div className="p-3 sm:p-5 md:p-6 bg-slate-100/90 dark:bg-[#0b0f19] transition-colors duration-300 min-h-screen">
                <div className="mx-auto max-w-5xl space-y-4 sm:space-y-5">
                    {/* Navigation and Top Actions */}
                    <div className="flex items-center justify-between gap-2 print:hidden">
                        <Link
                            href={`/market-supervisor/manage-payments/vendor/${rental.vendor.id}`}
                            className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700/80 border border-slate-200/90 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold transition-all shadow-sm hover:shadow-md cursor-pointer"
                        >
                            <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                            <span>
                                Back to {rental.vendor.first_name}&apos;s Stalls
                            </span>
                        </Link>

                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handlePrint}
                            className="h-8 sm:h-9 px-3 rounded-xl border border-slate-200/90 dark:border-slate-700 bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 shadow-sm hover:shadow-md cursor-pointer transition-all"
                        >
                            <Printer className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                            <span className="hidden xs:inline">
                                Print Summary
                            </span>
                            <span className="xs:hidden">Print</span>
                        </Button>
                    </div>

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
                </div>
            </div>

            {/* Global & Print Isolation Styles */}
            <style>{`
                @media print {
                    /* Clean up ledger summary printout */
                    body {
                        background: #ffffff !important;
                        color: #000000 !important;
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }
                    @page {
                        margin: 10mm 12mm;
                        size: auto;
                    }
                    /* Suppress navigation, buttons, and sidebars on ledger print */
                    .print\\:hidden, nav, header, aside, button {
                        display: none !important;
                    }
                }
            `}</style>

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
    { title: 'Manage Payments', href: '/market-supervisor/manage-payments' },
    { title: 'Payment Ledger', href: '#' },
];

LedgerPage.layout = (page: ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default LedgerPage;
