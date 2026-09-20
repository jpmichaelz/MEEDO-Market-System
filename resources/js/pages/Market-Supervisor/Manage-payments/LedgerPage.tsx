import { Head, Link, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    Building2,
    Calendar,
    CheckCircle2,
    ChevronDown,
    ChevronRight,
    Clock,
    CreditCard,
    Download,
    Eye,
    FileText,
    MapPin,
    PhilippinePeso,
    Printer,
    Receipt,
    ShieldCheck,
    User,
    Wallet,
    X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    getPaymentStatusBannerTheme,
    getPaymentStatusColor,
    normalizePaymentStatus,
} from '@/consts/color';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import OfficialReceipt, {
    type CollectionItem,
} from '@/pages/Revenue-clerk-collector/payment-transaction/receipt/OfficialReceipt';
import { downloadReceiptAsImage } from '@/utils/downloadReceiptImage';
import { printOfficialReceiptElement } from '@/utils/printOfficialReceipt';
import { getStallStatusSvg } from '@/utils/stallStatus';
import type { RentalLedgerData, StallPaymentDetailed } from './payment_types';
import { formatCurrency, formatFilipinoDate } from './utils';

interface PageProps {
    rental: RentalLedgerData;
    [key: string]: unknown;
}

function StatusBadge({
    status,
    daysUntilDue,
}: {
    status?: string;
    daysUntilDue?: number | null;
}) {
    const normalized = normalizePaymentStatus(status);
    const color = getPaymentStatusColor(status);

    const labelMap: Record<string, string> = {
        advance: 'Paid in Advance',
        completed: 'Fully Paid',
        partial: 'Partial Pay',
        overdue: 'Overdue',
        pending: 'Pending',
        upcoming: 'Upcoming Cycle',
        due_soon:
            daysUntilDue !== undefined && daysUntilDue !== null && daysUntilDue >= 0
                ? `Due in ${daysUntilDue === 1 ? '1 Day' : `${daysUntilDue} Days`}`
                : 'Due Soon',
        voided: 'Voided',
    };
    const label = labelMap[normalized] || 'Pending';

    return (
        <span
            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] sm:text-xs font-semibold ${color.bg} ${color.text} ${color.border} shadow-2xs leading-tight`}
        >
            <span
                className="h-1.5 w-1.5 rounded-full animate-pulse shrink-0"
                style={{ backgroundColor: color.hex }}
            />
            {label}
        </span>
    );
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
    }, [isOverdue, isFullyPaid, rental.payment_status, rental.is_due_soon, rental.days_until_due]);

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
    }, [isOverdue, isDueSoon, isFullyPaid, rental.payment_status, rental.days_until_due]);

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

    const [isPrintingOR, setIsPrintingOR] = useState(false);
    const [isDownloadingImage, setIsDownloadingImage] = useState(false);

    const handlePrint = () => {
        window.print();
    };

    const handlePrintOR = () => {
        const receiptEl = document.getElementById('official-receipt-print-area');
        if (!receiptEl) {
            window.print();
            return;
        }
        setIsPrintingOR(true);
        printOfficialReceiptElement(receiptEl);
        setTimeout(() => setIsPrintingOR(false), 700);
    };

    const handleDownloadReceiptImage = async (format: 'png' | 'jpeg' = 'png') => {
        const receiptEl = document.getElementById('official-receipt-print-area');
        if (!receiptEl || !selectedReceiptPayment) return;
        setIsDownloadingImage(true);
        const toastId = toast.loading('Preparing Official Receipt image...');
        try {
            const orNum =
                selectedReceiptPayment.or_number ||
                selectedReceiptPayment.payment_tracking_number ||
                `OR_${selectedReceiptPayment.id}`;
            const ext = format === 'jpeg' ? 'jpg' : 'png';
            await downloadReceiptAsImage(receiptEl, {
                filename: `Official_Receipt_${String(orNum).replace(/\s+/g, '_')}.${ext}`,
                format,
            });
            toast.success('Official Receipt image ready!', { id: toastId });
        } catch (err) {
            console.error('Failed to download receipt image:', err);
            toast.error('Failed to generate receipt image. Please try again.', { id: toastId });
        } finally {
            setIsDownloadingImage(false);
        }
    };

    const totalPaidCalculated = useMemo(() => {
        return rental.payments
            .filter((p) => p.payment_status !== 'voided')
            .reduce(
                (sum, p) => sum + (Number(p.amount) || 0),
                0,
            );
    }, [rental.payments]);

    const lastCollector = useMemo(() => {
        const paymentWithCollector = rental.payments.find((p) => p.recorded_by);
        return (
            paymentWithCollector?.recorded_by?.full_name ||
            paymentWithCollector?.recorded_by?.username ||
            'Revenue Clerk / Collector'
        );
    }, [rental.payments]);

    // Prepare Official Receipt data for the selected payment
    const receiptCollections: CollectionItem[] = selectedReceiptPayment
        ? selectedReceiptPayment.allocations &&
          selectedReceiptPayment.allocations.length > 0
            ? selectedReceiptPayment.allocations.map((alloc) => ({
                  natureOfCollection:
                      alloc.charge_type === 'security_deposit'
                          ? 'Security Deposit (1-Month)'
                          : `Monthly Stall Rental - ${alloc.billing_period_label || 'Rental Bill'}`,
                  accountCode:
                      alloc.charge_type === 'security_deposit'
                          ? '652-01'
                          : '642-01',
                  amount: Number(alloc.amount_applied),
              }))
            : [
                  {
                      natureOfCollection:
                          selectedReceiptPayment.payment_type ===
                          'security_deposit'
                              ? 'Security Deposit'
                              : `Monthly Rental (${unitLabel} ${rental.stall.stall_number})`,
                      accountCode:
                          selectedReceiptPayment.payment_type ===
                          'security_deposit'
                              ? '652-01'
                              : '642-01',
                      amount: selectedReceiptPayment.amount,
                  },
              ]
        : [];

    const receiptStallInfo = `${unitLabel} ${rental.stall.stall_number} (${establishmentName})`;

    const receiptCollectorName = selectedReceiptPayment?.recorded_by
        ? selectedReceiptPayment.recorded_by.full_name ||
          selectedReceiptPayment.recorded_by.username
        : 'REVENUE CLERK';

    return (
        <>
            <Head
                title={`${unitLabel} ${rental.stall.stall_number} - Payment Ledger`}
            />

            <div className="p-2.5 sm:p-5 md:p-6 bg-slate-100/80 dark:bg-[#0b0f19] transition-colors duration-300 min-h-screen">
                <div className="mx-auto max-w-5xl space-y-3.5 sm:space-y-5">
                    {/* Navigation and Top Actions */}
                    <div className="flex items-center justify-between gap-2 print:hidden">
                        <Link
                            href={`/market-supervisor/manage-payments/vendor/${rental.vendor.id}`}
                            className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-200/70 hover:bg-slate-200 dark:bg-slate-800/80 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold transition-all shadow-2xs hover:shadow-xs"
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
                            className="h-7 sm:h-9 px-2.5 sm:px-3 rounded-xl border-slate-300/80 dark:border-slate-700 bg-slate-50/90 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 shadow-2xs hover:bg-slate-200/60 dark:hover:bg-slate-700 cursor-pointer transition-colors"
                        >
                            <Printer className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                            <span className="hidden xs:inline">
                                Print Summary
                            </span>
                            <span className="xs:hidden">Print</span>
                        </Button>
                    </div>

                    {/* CONTAINER 1: Unit Profile & Summary Header */}
                    <div className="bg-slate-50/90 dark:bg-slate-900/90 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden print:border-none print:shadow-none">
                        {/* Whole Top Header Banner (Fully Status Themed) */}
                        <div
                            className={`p-3.5 sm:p-6 border-b ${headerBannerTheme.border} ${headerBannerTheme.bg} transition-colors duration-300`}
                        >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                                <div className="flex items-start gap-3 sm:gap-4.5">
                                    {isFullyPaid ? (
                                        <div className="h-11 w-11 sm:h-14 sm:w-14 rounded-xl sm:rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-700/80 p-2 flex items-center justify-center shadow-xs shrink-0 ring-2 ring-emerald-200/60 dark:ring-emerald-800/60">
                                            <CheckCircle2 className="w-6 h-6 sm:w-8 sm:h-8 text-emerald-600 dark:text-emerald-400" />
                                        </div>
                                    ) : (
                                        <div className="h-11 w-11 sm:h-14 sm:w-14 rounded-xl sm:rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 flex items-center justify-center shadow-xs shrink-0 overflow-hidden ring-2 ring-black/5 dark:ring-white/10">
                                            <img
                                                src={getStallStatusSvg(
                                                    rental.stall.status ||
                                                        'occupied',
                                                    true,
                                                )}
                                                alt={`${unitLabel} Status`}
                                                className="w-full h-full object-contain drop-shadow-2xs"
                                            />
                                        </div>
                                    )}
                                    <div className="space-y-0.5 sm:space-y-1 min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h1 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                                                {unitLabel}{' '}
                                                {rental.stall.stall_number}
                                            </h1>
                                            <StatusBadge
                                                status={
                                                    rental.current_balance <= 0
                                                        ? 'completed'
                                                        : rental.payment_status
                                                }
                                                daysUntilDue={rental.days_until_due}
                                            />
                                        </div>

                                        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 font-medium">
                                            <span className="inline-flex items-center gap-1">
                                                <Building2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                                                <span className="truncate">
                                                    {establishmentName}
                                                </span>
                                            </span>
                                            {rental.stall.section
                                                ?.section_name && (
                                                <span className="inline-flex items-center gap-1">
                                                    <MapPin className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                                                    Section:{' '}
                                                    {
                                                        rental.stall.section
                                                            .section_name
                                                    }
                                                </span>
                                            )}
                                            <span className="inline-flex items-center gap-1">
                                                <User className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-500 shrink-0" />
                                                <span className="truncate">
                                                    {vendorDisplayName}
                                                </span>
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Financial Rate Pill */}
                                <div className="flex items-center sm:flex-col sm:items-end justify-between border-t sm:border-t-0 pt-2.5 sm:pt-0 border-slate-200/70 dark:border-slate-800">
                                    <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Monthly Rental Rate
                                    </span>
                                    <span className="text-base sm:text-2xl font-black text-emerald-600 dark:text-emerald-400">
                                        {formatCurrency(
                                            rental.monthly_rent,
                                            'PHP',
                                        )}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Quick Stats Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-y sm:divide-y-0 divide-slate-200/70 dark:divide-slate-800 bg-slate-100/50 dark:bg-slate-900/60 text-xs">
                            <div className="p-2.5 sm:p-4.5 space-y-0.5 sm:space-y-1">
                                <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                                    <Calendar className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-400 shrink-0" />
                                    <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider truncate">
                                        Contract Duration
                                    </span>
                                </div>
                                <div className="font-semibold text-[11px] sm:text-xs text-slate-800 dark:text-slate-200 leading-snug">
                                    {formatFilipinoDate(rental.start_date)} –{' '}
                                    {formatFilipinoDate(rental.end_date)}
                                </div>
                            </div>

                            <div className="p-2.5 sm:p-4.5 space-y-0.5 sm:space-y-1">
                                <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                                    <CheckCircle2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-500 shrink-0" />
                                    <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider truncate">
                                        Total Paid
                                    </span>
                                </div>
                                <div className="font-bold text-emerald-700 dark:text-emerald-400 text-xs sm:text-base leading-snug">
                                    {formatCurrency(totalPaidCalculated, 'PHP')}
                                </div>
                            </div>

                            <div className="p-2.5 sm:p-4.5 space-y-0.5 sm:space-y-1">
                                <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                                    <Wallet className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-500 shrink-0" />
                                    <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider truncate">
                                        Current Balance
                                    </span>
                                </div>
                                <div
                                    className={`font-bold text-xs sm:text-base leading-snug ${
                                        rental.current_balance > 0
                                            ? 'text-amber-700 dark:text-amber-400'
                                            : 'text-slate-800 dark:text-slate-200'
                                    }`}
                                >
                                    {formatCurrency(
                                        rental.current_balance,
                                        'PHP',
                                    )}
                                </div>
                            </div>

                            <div className="p-2.5 sm:p-4.5 space-y-0.5 sm:space-y-1">
                                <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                                    <ShieldCheck className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-blue-500 shrink-0" />
                                    <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider truncate">
                                        Assigned Collector
                                    </span>
                                </div>
                                <div className="font-semibold text-[11px] sm:text-xs text-slate-800 dark:text-slate-200 truncate leading-snug">
                                    {lastCollector}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Prominent Payment Status Banner with 10-day Countdown */}
                    {isFullyPaid ? (
                        <div className="flex items-center gap-3 p-3 sm:p-4 rounded-2xl bg-emerald-50/90 dark:bg-emerald-950/40 border border-emerald-200/90 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-200 shadow-2xs print:hidden">
                            <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 shrink-0 border border-emerald-300/60 dark:border-emerald-700/60">
                                <CheckCircle2 className="w-5 h-5" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-xs sm:text-sm font-bold text-emerald-900 dark:text-emerald-100">
                                    Rent is Fully Paid for this Month
                                </p>
                                <p className="text-[11px] sm:text-xs text-emerald-700 dark:text-emerald-400 mt-0.5">
                                    All dues for this billing period are settled
                                    with ₱0.00 outstanding balance. The next
                                    monthly rental bill will be generated in the
                                    upcoming billing cycle.
                                </p>
                            </div>
                        </div>
                    ) : isOverdue ? (
                        <div className="flex items-center gap-3 p-3 sm:p-4 rounded-2xl bg-rose-50/90 dark:bg-rose-950/40 border border-rose-200/90 dark:border-rose-800/60 text-rose-900 dark:text-rose-200 shadow-2xs print:hidden">
                            <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-rose-100 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300 shrink-0 border border-rose-300/60 dark:border-rose-700/60">
                                <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-xs sm:text-sm font-bold text-rose-900 dark:text-rose-100">
                                    Overdue Rent: {formatCurrency(rental.current_balance, 'PHP')}
                                </p>
                                <p className="text-[11px] sm:text-xs text-rose-700 dark:text-rose-400 mt-0.5">
                                    Payment was due on {formatFilipinoDate(rental.next_due_date || rental.end_date)}. Please settle payment immediately.
                                </p>
                            </div>
                        </div>
                    ) : isDueSoon ? (
                        <div className="flex items-center justify-between gap-3 p-3 sm:p-4 rounded-2xl bg-amber-50/90 dark:bg-amber-950/40 border border-amber-200/90 dark:border-amber-800/60 text-amber-900 dark:text-amber-200 shadow-2xs print:hidden">
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300 shrink-0 border border-amber-300/60 dark:border-amber-700/60">
                                    <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400 animate-pulse" />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-xs sm:text-sm font-bold text-amber-900 dark:text-amber-100 flex items-center gap-2">
                                        <span>Rent Due Soon: {formatCurrency(rental.current_balance, 'PHP')}</span>
                                    </p>
                                    <p className="text-[11px] sm:text-xs text-amber-700 dark:text-amber-400 mt-0.5">
                                        Due date is on {formatFilipinoDate(rental.next_due_date || rental.end_date)}. Approaching deadline countdown is active.
                                    </p>
                                </div>
                            </div>
                            <div className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-100/90 dark:bg-amber-900/50 border border-amber-300/70 dark:border-amber-700/70 text-amber-900 dark:text-amber-200">
                                <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                                <span className="text-xs font-black tracking-tight">
                                    {rental.days_until_due === 0 ? 'Due Today' : `${rental.days_until_due} ${rental.days_until_due === 1 ? 'Day' : 'Days'} Left`}
                                </span>
                            </div>
                        </div>
                    ) : isUpcoming ? (
                        <div className="flex items-center justify-between gap-3 p-3 sm:p-4 rounded-2xl bg-sky-50/90 dark:bg-sky-950/40 border border-sky-200/90 dark:border-sky-800/60 text-sky-900 dark:text-sky-200 shadow-2xs print:hidden">
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-sky-100 dark:bg-sky-900/60 text-sky-700 dark:text-sky-300 shrink-0 border border-sky-300/60 dark:border-sky-700/60">
                                    <Calendar className="w-5 h-5 text-sky-600 dark:text-sky-400" />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-xs sm:text-sm font-bold text-sky-900 dark:text-sky-100 flex items-center gap-2">
                                        <span>Upcoming Rental Bill: {formatCurrency(rental.current_balance, 'PHP')}</span>
                                    </p>
                                    <p className="text-[11px] sm:text-xs text-sky-700 dark:text-sky-400 mt-0.5">
                                        Next billing cycle payment is due on {formatFilipinoDate(rental.next_due_date || rental.end_date)}. Account is current and in good standing.
                                    </p>
                                </div>
                            </div>
                            {rental.days_until_due !== undefined && rental.days_until_due !== null && (
                                <div className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-100/80 dark:bg-sky-900/50 border border-sky-300/60 dark:border-sky-700/60 text-sky-900 dark:text-sky-200">
                                    <Calendar className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                                    <span className="text-xs font-semibold">
                                        In {rental.days_until_due} Days
                                    </span>
                                </div>
                            )}
                        </div>
                    ) : (
                        rental.current_balance > 0 && (
                            <div className="flex items-center gap-3 p-3 sm:p-4 rounded-2xl bg-amber-50/90 dark:bg-amber-950/40 border border-amber-200/90 dark:border-amber-800/60 text-amber-900 dark:text-amber-200 shadow-2xs print:hidden">
                                <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300 shrink-0 border border-amber-300/60 dark:border-amber-700/60">
                                    <Wallet className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs sm:text-sm font-bold text-amber-900 dark:text-amber-100">
                                        Outstanding Rent Due:{' '}
                                        {formatCurrency(
                                            rental.current_balance,
                                            'PHP',
                                        )}
                                    </p>
                                    <p className="text-[11px] sm:text-xs text-amber-700 dark:text-amber-400 mt-0.5">
                                        Remaining balance is pending collection.
                                    </p>
                                </div>
                            </div>
                        )
                    )}

                    {/* CONTAINER 2: Dedicated Payment Records & Ledger Table */}
                    <div className="bg-slate-50/90 dark:bg-slate-900/90 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden p-3.5 sm:p-6 space-y-3 sm:space-y-4 print:border-none print:shadow-none print:p-0">
                        {/* Table Header Section */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 pb-2.5 sm:pb-3 border-b border-slate-200/70 dark:border-slate-800">
                            <div className="space-y-0.5">
                                <h2 className="text-sm sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                    <div className="p-1 sm:p-1.5 rounded-lg bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800/60">
                                        <Receipt className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                    </div>
                                    Payment Records & Ledger
                                </h2>
                                <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400">
                                    Official receipts and breakdown of all
                                    payments collected for this rental
                                </p>
                            </div>

                            <div className="flex items-center gap-2">
                                <span className="text-[10px] sm:text-xs font-semibold px-2.5 sm:px-3 py-1 rounded-xl bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300/60 dark:border-slate-700">
                                    {rental.payments.length} Transaction
                                    {rental.payments.length === 1 ? '' : 's'}
                                </span>
                            </div>
                        </div>

                        {/* 1. Mobile & Tablet Card View (Visible on screens < lg) */}
                        <div className="block lg:hidden space-y-3 print:hidden">
                            {rental.payments.length === 0 ? (
                                <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 p-8 text-center">
                                    <Receipt className="mx-auto mb-2.5 h-8 w-8 text-slate-400 dark:text-slate-600" />
                                    <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                                        No Payment Records Found
                                    </h3>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                        No payment transactions have been recorded
                                        for this stall rental yet.
                                    </p>
                                </div>
                            ) : (
                                rental.payments.map((payment) => {
                                    const formattedMethod =
                                        payment.payment_method || 'cash';
                                    const formattedType = payment.payment_type
                                        ? payment.payment_type.replace('_', ' ')
                                        : 'Rental Payment';

                                    return (
                                        <div
                                            key={payment.id}
                                            onClick={() =>
                                                setSelectedReceiptPayment(
                                                    payment,
                                                )
                                            }
                                            className="group relative rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-4 shadow-xs hover:shadow-md transition-all duration-200 cursor-pointer flex flex-col justify-between gap-3 hover:border-blue-300 dark:hover:border-blue-700/60"
                                        >
                                            <div>
                                                {/* Top Row: Receipt Icon, OR #, Date & Payment Status */}
                                                <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-slate-100 dark:border-slate-800">
                                                    <div className="flex items-center gap-2.5 min-w-0">
                                                        <div className="h-9 w-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/60 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0 shadow-2xs">
                                                            <Receipt className="w-4 h-4" />
                                                        </div>
                                                        <div className="min-w-0">
                                                            <h3 className="text-xs font-bold text-slate-900 dark:text-white font-mono break-all">
                                                                {payment.or_number ||
                                                                    payment.payment_tracking_number ||
                                                                    `#${payment.id}`}
                                                            </h3>
                                                            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                                                                <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
                                                                <span>
                                                                    {formatFilipinoDate(
                                                                        payment.payment_date ??
                                                                            payment.created_at,
                                                                    )}
                                                                </span>
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <StatusBadge
                                                        status={
                                                            payment.payment_status ||
                                                            'completed'
                                                        }
                                                    />
                                                </div>

                                                {/* Middle Details Grid */}
                                                <div className="grid grid-cols-2 gap-2 py-2.5 text-xs">
                                                    <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                                                        <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                                        <span className="truncate">
                                                            Type:{' '}
                                                            <span className="font-semibold text-slate-800 dark:text-slate-200 capitalize">
                                                                {formattedType}
                                                            </span>
                                                        </span>
                                                    </div>

                                                    <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                                                        <CreditCard className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                                        <span className="truncate">
                                                            Method:{' '}
                                                            <span className="font-semibold text-slate-800 dark:text-slate-200 capitalize">
                                                                {formattedMethod}
                                                            </span>
                                                        </span>
                                                    </div>

                                                    <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 col-span-2">
                                                        <PhilippinePeso className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                                                        <span>
                                                            Amount Paid:{' '}
                                                            <span className="font-bold text-emerald-700 dark:text-emerald-400 text-sm">
                                                                {formatCurrency(
                                                                    payment.amount,
                                                                    'PHP',
                                                                )}
                                                            </span>
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Bottom Action Footer */}
                                            <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs">
                                                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1 font-medium text-[10px] sm:text-[11px]">
                                                    <ShieldCheck className="w-3.5 h-3.5 text-blue-500" />
                                                    Official Receipt (AF 51)
                                                </span>

                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() =>
                                                        setSelectedReceiptPayment(
                                                            payment,
                                                        )
                                                    }
                                                    className="h-7 px-3 text-xs font-bold text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800 hover:bg-blue-50 dark:hover:bg-blue-950 bg-blue-50/50 dark:bg-blue-950/40 rounded-lg shadow-2xs inline-flex items-center gap-1 cursor-pointer"
                                                >
                                                    <Eye className="w-3.5 h-3.5" />
                                                    <span>View OR</span>
                                                </Button>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>

                        {/* 2. Desktop Structured Table (Visible on lg+ & Print) */}
                        <div className="hidden lg:block print:block rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/40 dark:bg-slate-950/40 overflow-x-auto">
                            <table className="w-full text-left text-xs sm:text-sm min-w-[750px]">
                                <thead className="bg-slate-200/70 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800 font-bold text-[10px] sm:text-[11px] uppercase tracking-wider">
                                    <tr>
                                        <th className="py-2.5 px-3 w-[15%]">
                                            Date
                                        </th>
                                        <th className="py-2.5 px-3 w-[18%]">
                                            Ref / OR No.
                                        </th>
                                        <th className="py-2.5 px-3 w-[22%]">
                                            Payment Type
                                        </th>
                                        <th className="py-2.5 px-3 w-[14%]">
                                            Method
                                        </th>
                                        <th className="py-2.5 px-3 w-[13%] text-right">
                                            Amount Paid
                                        </th>
                                        <th className="py-2.5 px-3 w-[10%] text-center">
                                            Status
                                        </th>
                                        <th className="py-2.5 px-3 w-[8%] text-center print:hidden">
                                            Receipt
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80 text-slate-800 dark:text-slate-200">
                                    {rental.payments.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={7}
                                                className="py-12 text-center text-slate-500 dark:text-slate-400"
                                            >
                                                <div className="flex flex-col items-center justify-center gap-2">
                                                    <div className="p-3 rounded-2xl bg-slate-200/50 dark:bg-slate-800/50 text-slate-400">
                                                        <FileText className="w-6 h-6" />
                                                    </div>
                                                    <span className="text-xs font-medium">
                                                        No payment transactions
                                                        recorded for this rental
                                                        yet.
                                                    </span>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (
                                        rental.payments.map((payment) => (
                                            <tr
                                                key={payment.id}
                                                className="hover:bg-slate-200/40 dark:hover:bg-slate-800/50 transition-colors"
                                            >
                                                <td className="py-2.5 px-3 font-medium text-slate-900 dark:text-slate-100 text-xs whitespace-nowrap">
                                                    {formatFilipinoDate(
                                                        payment.payment_date ??
                                                            payment.created_at,
                                                    )}
                                                </td>
                                                <td className="py-2.5 px-3">
                                                    <span className="font-mono text-[10px] sm:text-[11px] px-1.5 py-0.5 rounded-md bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold border border-slate-300/60 dark:border-slate-700 break-all inline-block">
                                                        {payment.or_number ||
                                                            payment.payment_tracking_number ||
                                                            `#${payment.id}`}
                                                    </span>
                                                </td>
                                                <td className="py-2.5 px-3 capitalize font-medium text-slate-800 dark:text-slate-200 whitespace-normal break-words text-xs leading-tight">
                                                    {payment.payment_type ===
                                                    'security_deposit'
                                                        ? '1-Month Security Deposit (Required)'
                                                        : payment.payment_type
                                                          ? payment.payment_type.replace(
                                                                '_',
                                                                ' ',
                                                            )
                                                          : 'Rental'}
                                                </td>
                                                <td className="py-2.5 px-3 capitalize text-slate-600 dark:text-slate-400 text-xs whitespace-nowrap">
                                                    <span className="inline-flex items-center gap-1">
                                                        <CreditCard className="w-3 h-3 text-slate-400 shrink-0" />
                                                        <span>
                                                            {payment.payment_method ||
                                                                'Cash'}
                                                        </span>
                                                    </span>
                                                </td>
                                                <td className="py-2.5 px-3 text-right font-bold text-slate-900 dark:text-white whitespace-nowrap text-xs sm:text-sm">
                                                    {formatCurrency(
                                                        payment.amount,
                                                        'PHP',
                                                    )}
                                                </td>
                                                <td className="py-2.5 px-3 text-center whitespace-nowrap">
                                                    <StatusBadge
                                                        status={
                                                            payment.payment_status ||
                                                            'completed'
                                                        }
                                                    />
                                                </td>
                                                <td className="py-2.5 px-3 text-center print:hidden whitespace-nowrap">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() =>
                                                            setSelectedReceiptPayment(
                                                                payment,
                                                            )
                                                        }
                                                        className="h-6 sm:h-7 px-2 text-[11px] sm:text-xs text-blue-700 dark:text-blue-400 border-blue-300 dark:border-blue-800 hover:bg-blue-100/60 dark:hover:bg-blue-950/60 bg-blue-50/50 dark:bg-blue-950/30 inline-flex items-center gap-1 cursor-pointer font-semibold rounded-lg shadow-2xs transition-colors"
                                                    >
                                                        <Eye className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                                                        <span>View OR</span>
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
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
            <Dialog
                open={!!selectedReceiptPayment}
                onOpenChange={(open) =>
                    !open && setSelectedReceiptPayment(null)
                }
            >
                <DialogContent
                    showCloseButton={false}
                    className="max-w-2xl w-[calc(100vw-1.5rem)] max-h-[94vh] overflow-hidden bg-white text-gray-900 p-0 flex flex-col border border-emerald-300 shadow-2xl rounded-2xl"
                >
                    <DialogHeader className="sr-only">
                        <DialogTitle>Official Receipt Preview</DialogTitle>
                        <DialogDescription>
                            Official receipt preview, print, and image download actions
                        </DialogDescription>
                    </DialogHeader>

                    {/* Header Banner */}
                    <div className="relative px-4 sm:px-6 py-3.5 bg-gradient-to-r from-emerald-600 via-emerald-700 to-teal-700 text-white shadow-xs shrink-0">
                        <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-white shrink-0 shadow-sm">
                                    <Receipt className="w-5 h-5 text-emerald-100" />
                                </div>
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2">
                                        <h3 className="text-sm sm:text-base font-bold text-white tracking-tight leading-tight truncate">
                                            Official Receipt
                                        </h3>
                                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/20 text-white border border-white/25 shrink-0">
                                            Accountable Form 51
                                        </span>
                                    </div>
                                    <p className="text-xs text-emerald-100 mt-0.5 truncate font-medium">
                                        {rental.vendor?.full_name || 'Tenant'}
                                        {receiptStallInfo
                                            ? ` · ${receiptStallInfo}`
                                            : ''}
                                    </p>
                                </div>
                            </div>

                            {/* Header Close Button */}
                            <button
                                type="button"
                                onClick={() => setSelectedReceiptPayment(null)}
                                className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/20 transition-colors shrink-0 cursor-pointer"
                                title="Close receipt preview"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                    </div>

                    {/* Document Viewer Stage (Professional Document Desk) */}
                    <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex justify-center items-start bg-gradient-to-b from-slate-100/90 via-emerald-50/40 to-slate-100/90 dark:from-slate-900/40 select-none">
                        {selectedReceiptPayment && (
                            <div className="relative shadow-2xl rounded-sm border border-slate-300/80 bg-white transition-all my-auto max-w-full">
                                <div className="p-1 sm:p-2 bg-white rounded-xs">
                                    <OfficialReceipt
                                        receiptNumber={
                                            selectedReceiptPayment.or_number ||
                                            selectedReceiptPayment.payment_tracking_number ||
                                            String(
                                                selectedReceiptPayment.id,
                                            ).padStart(7, '0')
                                        }
                                        paymentDate={formatFilipinoDate(
                                            selectedReceiptPayment.payment_date ??
                                                selectedReceiptPayment.created_at,
                                        )}
                                        payorName={
                                            rental.vendor?.full_name ||
                                            `${rental.vendor?.first_name || ''} ${rental.vendor?.last_name || ''}`.trim() ||
                                            'Tenant'
                                        }
                                        stallInfo={receiptStallInfo}
                                        collections={receiptCollections}
                                        totalAmount={
                                            selectedReceiptPayment.amount
                                        }
                                        paymentMethod={
                                            selectedReceiptPayment.payment_method ||
                                            'cash'
                                        }
                                        collectionOfficer={receiptCollectorName}
                                        locationName="Municipality of Balingasag, Misamis Oriental"
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Modal Footer */}
                    <div className="px-4 sm:px-6 py-3 bg-white border-t border-slate-200 flex items-center justify-between gap-3 shrink-0">
                        <div className="text-xs text-slate-600 hidden sm:flex items-center gap-1.5 font-medium">
                            <Receipt className="w-4 h-4 text-emerald-600" />
                            <span>Republic of the Philippines · Accountable Form No. 51</span>
                        </div>
                        <div className="flex items-center gap-2 ml-auto">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setSelectedReceiptPayment(null)}
                                className="h-9 px-4 text-xs font-semibold border-slate-300 text-slate-700 hover:bg-slate-100"
                            >
                                Close
                            </Button>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button
                                        type="button"
                                        disabled={isDownloadingImage}
                                        className="h-9 px-4 text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white shadow-xs flex items-center gap-1.5 cursor-pointer"
                                        title="Download official receipt image (PNG or JPG)"
                                    >
                                        <Download className="w-3.5 h-3.5 text-white" />
                                        <span>{isDownloadingImage ? 'Saving...' : 'Download Image'}</span>
                                        <ChevronDown className="w-3 h-3 text-white opacity-80" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-48 z-50 bg-white text-slate-800 shadow-md">
                                    <DropdownMenuItem
                                        onClick={() => handleDownloadReceiptImage('png')}
                                        className="cursor-pointer text-xs flex items-center gap-2.5 px-3 py-2 hover:bg-emerald-50 hover:text-emerald-800"
                                    >
                                        <span className="font-bold text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded">PNG</span>
                                        <div className="flex flex-col">
                                            <span className="font-medium">Download as PNG</span>
                                            <span className="text-[10px] text-slate-500">Crisp high-resolution</span>
                                        </div>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                        onClick={() => handleDownloadReceiptImage('jpeg')}
                                        className="cursor-pointer text-xs flex items-center gap-2.5 px-3 py-2 hover:bg-emerald-50 hover:text-emerald-800"
                                    >
                                        <span className="font-bold text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded">JPG</span>
                                        <div className="flex flex-col">
                                            <span className="font-medium">Download as JPG</span>
                                            <span className="text-[10px] text-slate-500">Standard image format</span>
                                        </div>
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                            <Button
                                type="button"
                                onClick={handlePrintOR}
                                disabled={isPrintingOR}
                                className="h-9 px-4 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs flex items-center gap-1.5"
                            >
                                <Printer className="w-3.5 h-3.5 text-white" />
                                <span>{isPrintingOR ? 'Printing...' : 'Print OR'}</span>
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}

const breadcrumbs = [
    { title: 'Manage Payments', href: '/market-supervisor/manage-payments' },
    { title: 'Payment Ledger', href: '#' },
];

LedgerPage.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default LedgerPage;
