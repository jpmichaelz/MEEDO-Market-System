import { Head, Link, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    BadgeCheck,
    Building2,
    Calendar,
    Clock,
    CreditCard,
    Eye,
    FileSpreadsheet,
    FileText,
    LayoutList,
    MapPin,
    Printer,
    Receipt,
    Search,
    ShieldCheck,
    Sparkles,
    User,
    Wallet,
    X,
    XCircle,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';

import type { StatusOption } from '@/components/Filters/StatusFilter';
import StatusFilter from '@/components/Filters/StatusFilter';
import MarketRentalLedgerSheet from '@/components/Print/MarketRentalLedgerSheet';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { getPaymentStatusColor, normalizePaymentStatus } from '@/consts/color';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import OfficialReceipt, {
    type CollectionItem,
} from '@/pages/Revenue-clerk-collector/payment-transaction/receipt/OfficialReceipt';
import { printMarketRentalLedgerElement } from '@/utils/printMarketRentalLedger';
import { printOfficialReceiptElement } from '@/utils/printOfficialReceipt';
import { getStallStatusSvg } from '@/utils/stallStatus';
import type { RentalLedgerData, StallPaymentDetailed } from './types';
import { formatCurrency, formatFilipinoDate } from './utils';

interface PageProps {
    rental: RentalLedgerData;
    [key: string]: unknown;
}

interface CentralizedLedgerItem {
    id: string;
    type: 'payment' | 'bill';
    date: string;
    ref_no: string;
    title: string;
    category: string;
    methodOrDue: string;
    amount: number;
    amountPaid?: number;
    status: string;
    isAdvance: boolean;
    notes?: string | null;
    rawPayment?: StallPaymentDetailed;
}

function StatusBadge({
    status,
    isAdvance,
}: {
    status?: string;
    isAdvance?: boolean;
}) {
    const isAdv = isAdvance || status === 'advance';
    const normalized = isAdv ? 'advance' : normalizePaymentStatus(status);
    const color = getPaymentStatusColor(isAdv ? 'advance' : status);

    const labelMap: Record<string, string> = {
        advance: 'Paid in Advance',
        completed: 'Fully Paid',
        partial: 'Partial Pay',
        overdue: 'Overdue',
        pending: 'Pending',
        upcoming: 'Upcoming Cycle',
        voided: 'Voided',
    };
    const label = labelMap[normalized] || 'Pending';

    return (
        <span
            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] sm:text-xs font-semibold ${color.bg} ${color.text} ${color.border} shadow-2xs leading-tight`}
        >
            {isAdv ? (
                <Sparkles className="h-3 w-3 text-indigo-600 dark:text-indigo-400 shrink-0" />
            ) : (
                <span
                    className="h-1.5 w-1.5 rounded-full animate-pulse shrink-0"
                    style={{ backgroundColor: color.hex }}
                />
            )}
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

    // View mode state: interactive timeline vs official government physical ledger
    const [viewMode, setViewMode] = useState<'timeline' | 'ledger'>('timeline');

    // In-memory filter states
    const [searchQuery, setSearchQuery] = useState('');
    const [typeFilter, setTypeFilter] = useState<'all' | 'payment' | 'bill'>(
        'all',
    );
    const [statusFilter, setStatusFilter] = useState('');

    const statusOptions: StatusOption[] = [
        {
            value: 'advance',
            label: 'Paid in Advance',
            icon: <Sparkles className="w-4 h-4 text-indigo-500" />,
            color: 'indigo',
        },
        {
            value: 'completed',
            label: 'Fully Paid',
            icon: <BadgeCheck className="w-4 h-4 text-emerald-600" />,
            color: 'green',
        },
        {
            value: 'upcoming',
            label: 'Upcoming Cycle',
            icon: <Calendar className="w-4 h-4 text-sky-500" />,
            color: 'blue',
        },
        {
            value: 'partial',
            label: 'Partial Pay',
            icon: <Clock className="w-4 h-4" />,
            color: 'yellow',
        },
        {
            value: 'overdue',
            label: 'Overdue',
            icon: <XCircle className="w-4 h-4" />,
            color: 'red',
        },
        {
            value: 'pending',
            label: 'Pending',
            icon: <AlertCircle className="w-4 h-4" />,
            color: 'yellow',
        },
    ];

    const centralizedEntries = useMemo<CentralizedLedgerItem[]>(() => {
        const paymentItems: CentralizedLedgerItem[] = (
            rental.payments || []
        ).map((p) => {
            const isVoided = p.payment_status === 'voided';
            const isDeposit = p.payment_type === 'security_deposit';
            const isAdvance = !isVoided && !isDeposit && Boolean(
                p.payment_type === 'advance_payment' ||
                p.payment_status === 'advance' ||
                p.allocations?.some((a) => a.allocation_status === 'advance' || (a.billing_period_label && a.billing_period_label.toLowerCase().includes('advance')))
            );
            const isPartial = !isVoided && !isDeposit && !isAdvance && Boolean(
                p.payment_status === 'partial' ||
                p.allocations?.some((a) => a.allocation_status === 'partial')
            );
            const orLabel = p.or_number
                ? `OR #${p.or_number}`
                : p.payment_tracking_number || `#${p.id}`;

            return {
                id: `payment-${p.id}`,
                type: 'payment',
                date: p.payment_date ?? p.created_at,
                ref_no: orLabel,
                title: isDeposit
                    ? '1-Month Security Deposit (Required)'
                    : p.payment_type
                      ? p.payment_type.replace('_', ' ')
                      : 'Rental Payment',
                category: isDeposit
                    ? 'Security Deposit (Held)'
                    : 'Payment (OR)',
                methodOrDue: p.payment_method
                    ? p.payment_method.toUpperCase()
                    : 'CASH',
                amount: p.amount,
                status: isVoided
                    ? 'voided'
                    : isAdvance
                      ? 'advance'
                      : isPartial
                        ? 'partial'
                        : p.payment_status || 'completed',
                isAdvance,
                notes:
                    p.notes ||
                    (isDeposit
                        ? '1-month advance security deposit held for stall occupancy'
                        : null),
                rawPayment: p,
            };
        });

        const billItems: CentralizedLedgerItem[] = (rental.bills || []).map(
            (b) => {
                const isBillAdv = Boolean(
                    b.is_advance || b.status === 'advance',
                );
                const isBillUpcoming = Boolean(
                    b.is_upcoming || b.status === 'upcoming',
                );

                const billPayment: StallPaymentDetailed | undefined = b.payment
                    ? b.payment
                    : (b.status === 'paid' || isBillAdv || b.amount_paid > 0) &&
                        (rental.payments || []).length > 0
                      ? {
                            id: rental.payments[0].id,
                            or_number: rental.payments[0].or_number,
                            payment_tracking_number:
                                rental.payments[0].payment_tracking_number,
                            payment_type: rental.payments[0].payment_type,
                            amount:
                                b.amount_paid > 0
                                    ? b.amount_paid
                                    : b.amount_due,
                            payment_date:
                                rental.payments[0].payment_date ??
                                b.billing_month ??
                                b.due_date,
                            payment_method:
                                rental.payments[0].payment_method || 'Cash',
                            payment_status: isBillAdv
                                ? 'advance'
                                : rental.payments[0].payment_status ||
                                  'completed',
                            created_at: rental.payments[0].created_at,
                            notes:
                                rental.payments[0].notes ||
                                (isBillAdv
                                    ? `Advance payment for ${formatFilipinoDate(b.billing_month || '')}`
                                    : null),
                            recorded_by: rental.payments[0].recorded_by,
                        }
                      : undefined;

                const billOrDisplay = billPayment?.or_number
                    ? billPayment.or_number.startsWith('OR')
                        ? billPayment.or_number
                        : `OR #${billPayment.or_number}`
                    : billPayment?.payment_tracking_number;

                const billRefNo =
                    billOrDisplay ||
                    (isBillUpcoming
                        ? 'Scheduled Cycle'
                        : b.bill_number || `#${b.id}`);

                return {
                    id: `bill-${b.id}`,
                    type: 'bill',
                    date: b.billing_month ?? b.due_date ?? '',
                    ref_no: billRefNo,
                    title: isBillUpcoming
                        ? `Upcoming Rent Cycle - ${b.billing_month ? formatFilipinoDate(b.billing_month) : 'Next Month'}`
                        : b.billing_month
                          ? `Rent Bill - ${formatFilipinoDate(b.billing_month)}`
                          : 'Monthly Rent Bill',
                    category: isBillUpcoming
                        ? 'Next Billing Cycle'
                        : 'Monthly Bill',
                    methodOrDue: b.due_date
                        ? `${isBillUpcoming ? 'Scheduled Due' : 'Due'}: ${formatFilipinoDate(b.due_date)}`
                        : 'Monthly Cycle',
                    amount: b.amount_due,
                    amountPaid: b.amount_paid,
                    status: isBillUpcoming ? 'upcoming' : b.status,
                    isAdvance: isBillAdv,
                    notes: isBillAdv
                        ? billOrDisplay
                            ? `Paid in Advance (Covered by ${billOrDisplay})`
                            : 'Paid Ahead of Schedule (Advance Covered)'
                        : isBillUpcoming
                          ? b.due_date
                              ? `Scheduled for next billing cycle (Due ${formatFilipinoDate(b.due_date)})`
                              : 'Upcoming billing cycle'
                          : billOrDisplay
                            ? `Settled via ${billOrDisplay}`
                            : null,
                    rawPayment: billPayment,
                };
            },
        );

        return [...paymentItems, ...billItems].sort((a, b) => {
            const timeA = new Date(a.date).getTime() || 0;
            const timeB = new Date(b.date).getTime() || 0;
            return timeB - timeA;
        });
    }, [rental.payments, rental.bills]);

    const filteredEntries = useMemo(() => {
        return centralizedEntries.filter((item) => {
            // Option A: In "All" view, show all payments and only actionable unpaid/overdue bills
            if (typeFilter === 'all') {
                if (
                    item.type === 'bill' &&
                    (item.status === 'upcoming' ||
                        item.status === 'advance' ||
                        item.status === 'completed' ||
                        item.status === 'paid')
                ) {
                    return false;
                }
            } else if (typeFilter !== item.type) {
                return false;
            }

            if (statusFilter) {
                const normStatus = item.isAdvance
                    ? 'advance'
                    : normalizePaymentStatus(item.status);
                if (normStatus !== statusFilter) {
                    return false;
                }
            }

            if (searchQuery.trim()) {
                const q = searchQuery.toLowerCase();
                const matchesRef = item.ref_no.toLowerCase().includes(q);
                const matchesTitle = item.title.toLowerCase().includes(q);
                const matchesNotes = (item.notes || '')
                    .toLowerCase()
                    .includes(q);
                const matchesCategory = item.category.toLowerCase().includes(q);
                const matchesMethod = item.methodOrDue
                    .toLowerCase()
                    .includes(q);
                if (
                    !matchesRef &&
                    !matchesTitle &&
                    !matchesNotes &&
                    !matchesCategory &&
                    !matchesMethod
                ) {
                    return false;
                }
            }

            return true;
        });
    }, [centralizedEntries, typeFilter, statusFilter, searchQuery]);

    const establishmentName = useMemo(() => {
        return formatEstablishmentName(rental.stall.establishment?.name);
    }, [rental.stall.establishment?.name]);

    const isMarket = useMemo(() => {
        return (rental.stall.establishment?.name || '')
            .toLowerCase()
            .includes('market');
    }, [rental.stall.establishment?.name]);

    const unitLabel = isMarket ? 'Stall' : 'Unit / Space';

    const isAdv = useMemo(() => {
        return Boolean(
            rental.is_advance ||
            rental.isAdvance ||
            rental.payment_status === 'advance' ||
            rental.status === 'advance',
        );
    }, [
        rental.is_advance,
        rental.isAdvance,
        rental.payment_status,
        rental.status,
    ]);

    const isFullyPaid = useMemo(() => {
        return (
            isAdv ||
            rental.current_balance <= 0 ||
            normalizePaymentStatus(rental.payment_status) === 'completed'
        );
    }, [isAdv, rental.current_balance, rental.payment_status]);

    const effectiveStatus = useMemo(() => {
        if (isAdv) return 'advance';
        if (rental.current_balance <= 0) return 'completed';
        return rental.payment_status;
    }, [isAdv, rental.current_balance, rental.payment_status]);

    const heroTheme = useMemo(() => {
        if (isAdv) {
            return {
                cardBorder: 'border-indigo-200/90 dark:border-indigo-800/80',
                glowRing: 'ring-1 ring-indigo-500/20 dark:ring-indigo-400/20',
                shadow: 'shadow-md shadow-indigo-500/5 dark:shadow-indigo-950/40',
                topGradient: 'from-indigo-500 via-indigo-600 to-purple-600',
                headerBg:
                    'bg-gradient-to-b from-indigo-50/40 via-white to-white dark:from-indigo-950/20 dark:via-slate-900 dark:to-slate-900',
                rateAccent: 'text-indigo-950 dark:text-indigo-100',
                divider: 'border-slate-200/70 dark:border-slate-800/80',
            };
        }
        if (isFullyPaid) {
            return {
                cardBorder: 'border-emerald-200/90 dark:border-emerald-800/80',
                glowRing: 'ring-1 ring-emerald-500/20 dark:ring-emerald-400/20',
                shadow: 'shadow-md shadow-emerald-500/5 dark:shadow-emerald-950/40',
                topGradient: 'from-emerald-500 via-teal-500 to-emerald-600',
                headerBg:
                    'bg-gradient-to-b from-emerald-50/40 via-white to-white dark:from-emerald-950/20 dark:via-slate-900 dark:to-slate-900',
                rateAccent: 'text-emerald-950 dark:text-emerald-100',
                divider: 'border-slate-200/70 dark:border-slate-800/80',
            };
        }
        const norm = normalizePaymentStatus(effectiveStatus);
        if (norm === 'overdue' || norm === 'voided') {
            return {
                cardBorder: 'border-rose-300/90 dark:border-rose-800/80',
                glowRing: 'ring-1 ring-rose-500/25 dark:ring-rose-400/25',
                shadow: 'shadow-md shadow-rose-500/5 dark:shadow-rose-950/40',
                topGradient: 'from-rose-500 via-rose-600 to-red-600',
                headerBg:
                    'bg-gradient-to-b from-rose-50/40 via-white to-white dark:from-rose-950/20 dark:via-slate-900 dark:to-slate-900',
                rateAccent: 'text-rose-950 dark:text-rose-100',
                divider: 'border-slate-200/70 dark:border-slate-800/80',
            };
        }
        return {
            cardBorder: 'border-amber-200/90 dark:border-amber-800/80',
            glowRing: 'ring-1 ring-amber-500/20 dark:ring-amber-400/20',
            shadow: 'shadow-md shadow-amber-500/5 dark:shadow-amber-950/40',
            topGradient: 'from-amber-500 via-amber-400 to-orange-500',
            headerBg:
                'bg-gradient-to-b from-amber-50/40 via-white to-white dark:from-amber-950/20 dark:via-slate-900 dark:to-slate-900',
            rateAccent: 'text-slate-900 dark:text-white',
            divider: 'border-slate-200/70 dark:border-slate-800/80',
        };
    }, [isAdv, isFullyPaid, effectiveStatus]);

    const vendorDisplayName = useMemo(() => {
        return (
            rental.vendor?.full_name ||
            `${rental.vendor?.first_name || ''} ${rental.vendor?.last_name || ''}`.trim() ||
            'Rented Vendor'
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

    const handlePrintOR = () => {
        const receiptEl = document.getElementById('official-receipt-print-area');
        if (receiptEl) {
            printOfficialReceiptElement(receiptEl);
        } else {
            window.print();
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
            'Municipal Collector'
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

    // Check if security deposit has been paid
    const securityDepositPayment = useMemo(() => {
        return (rental.payments || []).find(
            (p) => p.payment_type === 'security_deposit',
        );
    }, [rental.payments]);

    const securityDepositAmount = securityDepositPayment
        ? securityDepositPayment.amount
        : 0;

    // True outstanding rent due: if fully paid/advance, balance is 0
    const displayBalance = useMemo(() => {
        if (isAdv || isFullyPaid) return 0;
        return Math.max(0, rental.current_balance || 0);
    }, [isAdv, isFullyPaid, rental.current_balance]);

    return (
        <>
            <Head
                title={`${unitLabel} ${rental.stall.stall_number} - Payment Ledger`}
            />

            <div className="w-full text-slate-900 dark:text-slate-100 transition-colors duration-300">
                <div className="mx-auto max-w-[1600px] w-full space-y-2.5 sm:space-y-3">
                    {/* Navigation and Top Actions Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
                        <Link
                            href="/vendor/payment-history"
                            className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold border border-slate-200/80 dark:border-slate-800 transition-all shadow-sm sm:shadow-[0_2px_8px_rgba(0,0,0,0.08)] hover:shadow-md"
                        >
                            <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                            <span>Back to All Rentals</span>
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
                                    title="Switch to official physical government ledger view"
                                >
                                    <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                    <span className="hidden sm:inline">Official Ledger</span>
                                    <span className="sm:hidden">Ledger</span>
                                </button>
                            </div>

                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handlePrint}
                                className="h-8 sm:h-9 px-3 rounded-xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 shadow-sm sm:shadow-[0_2px_8px_rgba(0,0,0,0.08)] hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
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
                            {/* HERO CARD: Property Info + Integrated Real-time Status Callout + KPI Strip */}
                            <div
                                className={`bg-slate-50 dark:bg-slate-900 rounded-2xl border ${heroTheme.cardBorder} ${heroTheme.glowRing} ${heroTheme.shadow} shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.10)] overflow-hidden print:border-none print:shadow-none print:ring-0 transition-all duration-300`}
                            >
                        {/* Elegant Top Status Gradient Beam */}
                        <div
                            className={`h-1.5 w-full bg-gradient-to-r ${heroTheme.topGradient} print:hidden`}
                        />

                        {/* Unit Profile Header */}
                        <div
                            className={`p-4 sm:p-6 border-b ${heroTheme.divider} ${heroTheme.headerBg} transition-colors`}
                        >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div className="flex items-start gap-3.5 sm:gap-4">
                                    {isAdv ? (
                                        <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/90 dark:border-indigo-800/80 p-2.5 flex items-center justify-center shadow-xs shrink-0 text-indigo-600 dark:text-indigo-400 ring-4 ring-indigo-50/60 dark:ring-indigo-950/40">
                                            <Sparkles className="w-6 h-6 sm:w-7 sm:h-7" />
                                        </div>
                                    ) : isFullyPaid ? (
                                        <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/90 dark:border-emerald-800/80 p-2.5 flex items-center justify-center shadow-xs shrink-0 text-emerald-600 dark:text-emerald-400 ring-4 ring-emerald-50/60 dark:ring-emerald-950/40">
                                            <BadgeCheck className="w-6 h-6 sm:w-7 sm:h-7" />
                                        </div>
                                    ) : (
                                        <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2.5 flex items-center justify-center shadow-xs shrink-0 overflow-hidden ring-4 ring-slate-100 dark:ring-slate-800/40">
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

                                    <div className="space-y-1.5 min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                                                {unitLabel}{' '}
                                                {rental.stall.stall_number}
                                            </h1>
                                            <StatusBadge
                                                status={effectiveStatus}
                                                isAdvance={isAdv}
                                            />
                                        </div>

                                        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs text-slate-500 dark:text-slate-400 font-medium">
                                            <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                                                <Building2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                                                <span className="truncate">
                                                    {establishmentName}
                                                </span>
                                            </span>
                                            {rental.stall.section
                                                ?.section_name && (
                                                <span className="inline-flex items-center gap-1.5">
                                                    <MapPin className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                                                    <span>
                                                        Sec:{' '}
                                                        {
                                                            rental.stall.section
                                                                .section_name
                                                        }
                                                    </span>
                                                </span>
                                            )}
                                            <span className="inline-flex items-center gap-1.5">
                                                <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                                <span className="truncate">
                                                    {vendorDisplayName}
                                                </span>
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Financial Rate Callout */}
                                <div className="flex items-center sm:flex-col sm:items-end justify-between border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-200/70 dark:border-slate-800">
                                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Monthly Rental Rate
                                    </span>
                                    <span
                                        className={`text-lg sm:text-2xl font-black font-mono tabular-nums tracking-tight ${heroTheme.rateAccent}`}
                                    >
                                        {formatCurrency(
                                            rental.monthly_rent,
                                            'PHP',
                                        )}
                                    </span>
                                </div>
                            </div>

                            {/* Integrated Sleek Status Callout (Replaces heavy redundant banner) */}
                            <div className="mt-4 pt-3.5 border-t border-slate-200/70 dark:border-slate-800/80">
                                {isAdv ? (
                                    <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-800/60 text-indigo-900 dark:text-indigo-200 text-xs shadow-2xs">
                                        <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                                        <div className="flex flex-wrap items-center gap-x-1.5">
                                            <span className="font-bold text-indigo-950 dark:text-indigo-100">
                                                Paid in Advance:
                                            </span>
                                            <span className="text-indigo-800 dark:text-indigo-300">
                                                Covered ahead until{' '}
                                                <span className="font-bold underline decoration-indigo-400 dark:decoration-indigo-600">
                                                    {rental.advance_covered_until ||
                                                        rental.advanceCoveredUntil ||
                                                        'Next Billing Cycle'}
                                                </span>
                                                . No dues are pending.
                                            </span>
                                        </div>
                                    </div>
                                ) : isFullyPaid ? (
                                    <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-200 text-xs shadow-2xs">
                                        <BadgeCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                        <div className="flex flex-wrap items-center gap-x-1.5">
                                            <span className="font-bold text-emerald-950 dark:text-emerald-100">
                                                Current Month Settled:
                                            </span>
                                            <span className="text-emerald-800 dark:text-emerald-300">
                                                All dues for this cycle are
                                                fully paid with ₱0.00
                                                outstanding balance.
                                            </span>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/60 text-amber-900 dark:text-amber-200 text-xs shadow-2xs">
                                        <Wallet className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                                        <div className="flex flex-wrap items-center gap-x-1.5">
                                            <span className="font-bold text-amber-950 dark:text-amber-100">
                                                Rent Payment Due:
                                            </span>
                                            <span className="text-amber-800 dark:text-amber-300">
                                                Outstanding rental balance of{' '}
                                                <span className="font-bold font-mono text-amber-950 dark:text-amber-200">
                                                    {formatCurrency(
                                                        displayBalance,
                                                        'PHP',
                                                    )}
                                                </span>
                                                . Please settle before the
                                                scheduled due date.
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* SEPARATE KPI METRICS: 4 Distinct Standalone Cards */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 print:grid-cols-4 print:gap-2">
                        {/* KPI 1: Contract Duration */}
                        <div className="relative bg-purple-100/60 dark:bg-purple-950/40 p-3 sm:p-4 rounded-xl border border-purple-300/90 dark:border-purple-800/80 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)] hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 overflow-hidden group flex flex-col justify-between space-y-2">
                            <div className="absolute top-0 left-0 right-0 h-1 bg-purple-600 rounded-t-xl" />
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-purple-950 dark:text-purple-200 truncate">
                                    Contract Duration
                                </span>
                                <div className="p-1 sm:p-1.5 rounded-lg bg-purple-200/80 dark:bg-purple-900/60 text-purple-700 dark:text-purple-300 border border-purple-300/70 dark:border-purple-800/50 shadow-2xs shrink-0">
                                    <Calendar className="w-3.5 h-3.5" />
                                </div>
                            </div>
                            <div className="font-semibold text-xs sm:text-sm text-purple-950 dark:text-purple-100 leading-snug">
                                {formatFilipinoDate(rental.start_date)} –{' '}
                                {formatFilipinoDate(rental.end_date)}
                            </div>
                        </div>

                        {/* KPI 2: Total Paid (Collections) */}
                        <div className="relative bg-emerald-100/60 dark:bg-emerald-950/40 p-3 sm:p-4 rounded-xl border border-emerald-300/90 dark:border-emerald-800/80 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)] hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 overflow-hidden group flex flex-col justify-between space-y-2">
                            <div className="absolute top-0 left-0 right-0 h-1 bg-emerald-500 rounded-t-xl" />
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-emerald-950 dark:text-emerald-200 truncate">
                                    Total Paid (Collections)
                                </span>
                                <div className="p-1 sm:p-1.5 rounded-lg bg-emerald-200/80 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300/70 dark:border-emerald-800/60 shadow-2xs shrink-0">
                                    <BadgeCheck className="w-3.5 h-3.5" />
                                </div>
                            </div>
                            <div className="font-bold text-emerald-950 dark:text-white font-mono tabular-nums text-base sm:text-lg leading-tight">
                                {formatCurrency(totalPaidCalculated, 'PHP')}
                            </div>
                        </div>

                        {/* KPI 3: Outstanding Rent Due */}
                        <div
                            className={`relative ${
                                displayBalance > 0
                                    ? 'bg-amber-100/60 dark:bg-amber-950/40 border-amber-300/90 dark:border-amber-800/80'
                                    : 'bg-emerald-100/60 dark:bg-emerald-950/40 border-emerald-300/90 dark:border-emerald-800/80'
                            } p-3 sm:p-4 rounded-xl border shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)] hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 overflow-hidden group flex flex-col justify-between space-y-2`}
                        >
                            <div className={`absolute top-0 left-0 right-0 h-1 ${
                                displayBalance > 0 ? 'bg-amber-500' : 'bg-emerald-500'
                            } rounded-t-xl`} />
                            <div className="flex items-center justify-between gap-2">
                                <span className={`text-[10px] sm:text-[11px] font-bold uppercase tracking-wider ${
                                    displayBalance > 0
                                        ? 'text-amber-950 dark:text-amber-200'
                                        : 'text-emerald-950 dark:text-emerald-200'
                                } truncate`}>
                                    Outstanding Rent Due
                                </span>
                                <div
                                    className={`p-1 sm:p-1.5 rounded-lg shadow-2xs shrink-0 ${
                                        displayBalance > 0
                                            ? 'bg-amber-200/80 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300 border border-amber-300/70 dark:border-amber-800/50'
                                            : 'bg-emerald-200/80 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300/70 dark:border-emerald-800/60'
                                    }`}
                                >
                                    <Wallet className="w-3.5 h-3.5" />
                                </div>
                            </div>
                            <div
                                className={`font-bold font-mono tabular-nums text-base sm:text-lg leading-tight ${
                                    displayBalance > 0
                                        ? 'text-amber-950 dark:text-amber-300'
                                        : 'text-emerald-950 dark:text-emerald-300'
                                }`}
                            >
                                {isAdv
                                    ? '₱0.00 (Advance)'
                                    : formatCurrency(displayBalance, 'PHP')}
                            </div>
                        </div>

                        {/* KPI 4: Security Deposit Held / Assigned Collector */}
                        <div className="relative bg-blue-100/60 dark:bg-blue-950/40 p-3 sm:p-4 rounded-xl border border-blue-300/90 dark:border-blue-800/80 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.08)] hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 overflow-hidden group flex flex-col justify-between space-y-2">
                            <div className="absolute top-0 left-0 right-0 h-1 bg-blue-600 rounded-t-xl" />
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-blue-950 dark:text-blue-200 truncate">
                                    {securityDepositAmount > 0
                                        ? 'Security Deposit'
                                        : 'Assigned Collector'}
                                </span>
                                <div className="p-1 sm:p-1.5 rounded-lg bg-blue-200/80 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 border border-blue-300/70 dark:border-blue-800/50 shadow-2xs shrink-0">
                                    <ShieldCheck className="w-3.5 h-3.5" />
                                </div>
                            </div>
                            <div className="font-semibold text-xs sm:text-sm text-blue-950 dark:text-blue-100 truncate leading-snug">
                                {securityDepositAmount > 0 ? (
                                    <span className="font-bold font-mono tabular-nums text-blue-950 dark:text-white text-base sm:text-lg">
                                        {formatCurrency(
                                            securityDepositAmount,
                                            'PHP',
                                        )}{' '}
                                        <span className="text-[10px] font-normal text-blue-800/80 dark:text-blue-300/80">
                                            (1-Mo Deposit)
                                        </span>
                                    </span>
                                ) : (
                                    <span className="truncate">
                                        {lastCollector}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* CONTAINER 2: Centralized Rental & Payment Ledger with Filters */}
                    <div className="bg-slate-50 dark:bg-slate-900 rounded-2xl border border-blue-200/90 dark:border-blue-900/60 ring-1 ring-blue-500/15 dark:ring-blue-400/20 shadow-md sm:shadow-[0_4px_16px_rgba(0,0,0,0.10)] overflow-hidden print:border-none print:shadow-none print:ring-0 transition-all duration-300">
                        {/* Elegant Top Ledger Gradient Beam */}
                        <div className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-500 print:hidden" />

                        <div className="p-4 sm:p-6 space-y-4 bg-gradient-to-b from-blue-50/20 via-slate-50 to-slate-50 dark:from-blue-950/10 dark:via-slate-900 dark:to-slate-900">
                            {/* Header Section */}
                            <div className="flex flex-col gap-1 pb-3 border-b border-slate-200/70 dark:border-slate-800">
                                <div className="flex items-center gap-2">
                                    <div className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200/80 dark:border-blue-900/60 shrink-0">
                                        <Receipt className="w-4 h-4" />
                                    </div>
                                    <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                                        Rental & Payment Ledger
                                    </h2>
                                </div>
                                <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 leading-snug">
                                    Complete chronological audit trail of all official receipts, collections, and billing records.
                                </p>
                                <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                    Showing {filteredEntries.length} of {centralizedEntries.length} Record{centralizedEntries.length === 1 ? '' : 's'}
                                </p>
                            </div>

                            {/* Search Input - Full width directly below header */}
                            <div className="relative w-full print:hidden">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search by OR / Bill #, description..."
                                    className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-2xs"
                                />
                                {searchQuery && (
                                    <button
                                        type="button"
                                        onClick={() => setSearchQuery('')}
                                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer p-0.5"
                                    >
                                        <X className="w-3.5 h-3.5" />
                                    </button>
                                )}
                            </div>

                            {/* Category Tabs + Filter - Horizontal row, single line, no nested containers */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 print:hidden">
                                {/* All, Receipts, and Bills in one horizontal row */}
                                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
                                    <button
                                        type="button"
                                        onClick={() => setTypeFilter('all')}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
                                            typeFilter === 'all'
                                                ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                                                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-700'
                                        }`}
                                    >
                                        All ({centralizedEntries.length})
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setTypeFilter('payment')}
                                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
                                            typeFilter === 'payment'
                                                ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                                                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-700'
                                        }`}
                                    >
                                        <Receipt className="w-3.5 h-3.5" />
                                        <span>Receipts ({rental.payments.length})</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setTypeFilter('bill')}
                                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
                                            typeFilter === 'bill'
                                                ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                                                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-700'
                                        }`}
                                    >
                                        <Calendar className="w-3.5 h-3.5" />
                                        <span>Bills ({rental.bills?.length || 0})</span>
                                    </button>
                                </div>

                                {/* Status Filter beside/below */}
                                <div className="flex items-center gap-1.5 self-start sm:self-auto shrink-0">
                                    <StatusFilter
                                        value={statusFilter}
                                        onChange={setStatusFilter}
                                        options={statusOptions}
                                        emptyLabel="All Statuses"
                                    />

                                    {(searchQuery || typeFilter !== 'all' || statusFilter) && (
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => {
                                                setSearchQuery('');
                                                setTypeFilter('all');
                                                setStatusFilter('');
                                            }}
                                            className="h-8 px-2 text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                                        >
                                            Reset
                                        </Button>
                                    )}
                                </div>
                            </div>

                            {/* 1. Mobile & Tablet Card View (Visible on screens < lg) */}
                            <div className="block lg:hidden space-y-2.5 print:hidden">
                                {filteredEntries.length === 0 ? (
                                    <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 p-6 text-center">
                                        <Receipt className="mx-auto mb-2 h-7 w-7 text-slate-400 dark:text-slate-600" />
                                        <h3 className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200">
                                            No Records Found
                                        </h3>
                                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                            No ledger records match the selected filter criteria.
                                        </p>
                                    </div>
                                ) : (
                                    filteredEntries.map((item) => (
                                        <div
                                            key={item.id}
                                            className={`rounded-xl border p-3.5 shadow-2xs transition-all ${
                                                item.isAdvance
                                                    ? 'border-indigo-200/90 dark:border-indigo-900/60 bg-gradient-to-r from-indigo-50/25 via-white to-white dark:from-indigo-950/15 dark:via-slate-900 dark:to-slate-900'
                                                    : 'border-slate-200/80 dark:border-slate-800/90 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                                            }`}
                                        >
                                            {/* Main Row: Icon + Title/Details on Left, Amount + Status on Right */}
                                            <div className="flex items-start justify-between gap-3">
                                                {/* Left: Transaction Icon + Full Title & Date/Ref */}
                                                <div className="flex items-start gap-2.5 min-w-0 flex-1">
                                                    <div
                                                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border mt-0.5 ${
                                                            item.isAdvance
                                                                ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200/80 dark:border-indigo-800/60 text-indigo-600 dark:text-indigo-400 shadow-2xs'
                                                                : item.type === 'payment'
                                                                  ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200/80 dark:border-emerald-800/60 text-emerald-600 dark:text-emerald-400 shadow-2xs'
                                                                  : 'bg-blue-50 dark:bg-blue-950/60 border-blue-200/80 dark:border-blue-800/60 text-blue-600 dark:text-blue-400 shadow-2xs'
                                                        }`}
                                                    >
                                                        {item.isAdvance ? (
                                                            <Sparkles className="w-4 h-4" />
                                                        ) : item.type === 'payment' ? (
                                                            <Receipt className="w-4 h-4" />
                                                        ) : (
                                                            <Calendar className="w-4 h-4" />
                                                        )}
                                                    </div>

                                                    <div className="min-w-0 flex-1">
                                                        {/* Full Transaction Title - Most important */}
                                                        <h4 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm leading-snug break-words">
                                                            {item.title}
                                                        </h4>
                                                        {/* Date and OR/Bill number underneath */}
                                                        <div className="flex items-center flex-wrap gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                                            <span>{formatFilipinoDate(item.date)}</span>
                                                            <span className="text-slate-300 dark:text-slate-600">·</span>
                                                            <span className="font-mono font-medium text-slate-700 dark:text-slate-300">
                                                                {item.ref_no}
                                                            </span>
                                                            {item.methodOrDue && (
                                                                <>
                                                                    <span className="text-slate-300 dark:text-slate-600">·</span>
                                                                    <span className="uppercase text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                                                                        {item.methodOrDue}
                                                                    </span>
                                                                </>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Right: Payment Amount Prominent + Status Badge below */}
                                                <div className="text-right shrink-0 flex flex-col items-end">
                                                    <span
                                                        className={`font-bold font-mono tabular-nums text-sm sm:text-base ${
                                                            item.type === 'payment'
                                                                ? 'text-emerald-600 dark:text-emerald-400'
                                                                : 'text-slate-900 dark:text-white'
                                                        }`}
                                                    >
                                                        {formatCurrency(item.amount, 'PHP')}
                                                    </span>
                                                    <div className="mt-1">
                                                        <StatusBadge
                                                            status={item.status}
                                                            isAdvance={item.isAdvance}
                                                        />
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Description / Note below main transaction info */}
                                            {item.notes && (
                                                <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800/70 text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                                                    <span className="font-semibold text-slate-700 dark:text-slate-300 mr-1">
                                                        Note:
                                                    </span>
                                                    <span>{item.notes}</span>
                                                </div>
                                            )}

                                            {/* View OR action at bottom-right */}
                                            {item.rawPayment && (
                                                <div className={`flex items-center justify-end pt-2 ${item.notes ? 'mt-1' : 'mt-2.5 border-t border-slate-100 dark:border-slate-800/70'}`}>
                                                    <button
                                                        type="button"
                                                        onClick={() => setSelectedReceiptPayment(item.rawPayment!)}
                                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50/70 dark:bg-blue-950/50 border border-blue-200/80 dark:border-blue-900/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 active:scale-95 transition-all cursor-pointer shadow-2xs"
                                                    >
                                                        <Eye className="w-3.5 h-3.5" />
                                                        <span>View OR</span>
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    ))
                                )}
                            </div>

                            {/* 2. Desktop Structured Table (Visible on lg+ screens & Print) */}
                            <div className="hidden lg:block print:block rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/40 dark:bg-slate-950/40 overflow-x-auto">
                                <table className="w-full text-left text-xs sm:text-sm min-w-[750px]">
                                    <thead className="bg-slate-200/70 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800 font-bold text-[10px] sm:text-[11px] uppercase tracking-wider">
                                        <tr>
                                            <th className="py-2.5 px-3 w-[13%]">
                                                Date
                                            </th>
                                            <th className="py-2.5 px-3 w-[16%]">
                                                OR # / Ref
                                            </th>
                                            <th className="py-2.5 px-3 w-[32%]">
                                                Activity & Coverage Details
                                            </th>
                                            <th className="py-2.5 px-3 w-[14%]">
                                                Method
                                            </th>
                                            <th className="py-2.5 px-3 w-[12%] text-right">
                                                Amount
                                            </th>
                                            <th className="py-2.5 px-3 w-[13%] text-center">
                                                Status
                                            </th>
                                            <th className="py-2.5 px-3 w-[10%] text-center print:hidden">
                                                Action
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80 text-slate-800 dark:text-slate-200">
                                        {filteredEntries.length === 0 ? (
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
                                                            No ledger records
                                                            match the selected
                                                            filter criteria.
                                                        </span>
                                                    </div>
                                                </td>
                                            </tr>
                                        ) : (
                                            filteredEntries.map((item) => (
                                                <tr
                                                    key={item.id}
                                                    className={`transition-colors ${
                                                        item.isAdvance
                                                            ? 'bg-indigo-50/40 dark:bg-indigo-950/20 hover:bg-indigo-50/70 dark:hover:bg-indigo-950/40'
                                                            : 'hover:bg-slate-200/40 dark:hover:bg-slate-800/50'
                                                    }`}
                                                >
                                                    <td className="py-2.5 px-3 font-medium text-slate-900 dark:text-slate-100 text-xs whitespace-nowrap">
                                                        {formatFilipinoDate(
                                                            item.date,
                                                        )}
                                                    </td>
                                                    <td className="py-2.5 px-3">
                                                        <span className="font-mono text-[10px] sm:text-[11px] px-1.5 py-0.5 rounded-md bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold border border-slate-300/60 dark:border-slate-700 break-all inline-block">
                                                            {item.ref_no}
                                                        </span>
                                                    </td>
                                                    <td className="py-2.5 px-3">
                                                        <div className="flex flex-col gap-0.5 min-w-0">
                                                            <span className="capitalize font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 whitespace-normal break-words leading-tight">
                                                                {item.isAdvance && (
                                                                    <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                                                                )}
                                                                {item.title}
                                                            </span>
                                                            {item.notes && (
                                                                <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium whitespace-normal break-words leading-snug">
                                                                    {item.notes}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400 text-xs capitalize whitespace-nowrap">
                                                        <span className="inline-flex items-center gap-1">
                                                            {item.type ===
                                                            'payment' ? (
                                                                <CreditCard className="w-3 h-3 text-slate-400 shrink-0" />
                                                            ) : (
                                                                <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                                                            )}
                                                            <span>
                                                                {
                                                                    item.methodOrDue
                                                                }
                                                            </span>
                                                        </span>
                                                    </td>
                                                    <td className="py-2.5 px-3 text-right font-bold text-slate-900 dark:text-white whitespace-nowrap text-xs sm:text-sm font-mono tabular-nums">
                                                        {formatCurrency(
                                                            item.amount,
                                                            'PHP',
                                                        )}
                                                    </td>
                                                    <td className="py-2.5 px-3 text-center whitespace-nowrap">
                                                        <StatusBadge
                                                            status={item.status}
                                                            isAdvance={
                                                                item.isAdvance
                                                            }
                                                        />
                                                    </td>
                                                    <td className="py-2.5 px-3 text-center print:hidden whitespace-nowrap">
                                                        {item.rawPayment ? (
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() =>
                                                                    setSelectedReceiptPayment(
                                                                        item.rawPayment!,
                                                                    )
                                                                }
                                                                className="h-6 sm:h-7 px-2.5 text-[11px] sm:text-xs text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800 hover:bg-blue-50 dark:hover:bg-blue-950/60 bg-blue-50/40 dark:bg-blue-950/20 inline-flex items-center gap-1 cursor-pointer font-semibold rounded-lg shadow-2xs transition-colors"
                                                            >
                                                                <Eye className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                                                                <span>
                                                                    View OR
                                                                </span>
                                                            </Button>
                                                        ) : (
                                                            <span className="text-slate-400 text-xs">
                                                                —
                                                            </span>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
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
            <Dialog
                open={!!selectedReceiptPayment}
                onOpenChange={(open) =>
                    !open && setSelectedReceiptPayment(null)
                }
            >
                <DialogContent
                    showCloseButton={false}
                    className="max-w-2xl w-[calc(100vw-1rem)] sm:w-full max-h-[92vh] sm:max-h-[88vh] overflow-hidden bg-white text-gray-900 p-0 flex flex-col border border-emerald-300 dark:border-emerald-700/80 shadow-2xl rounded-2xl"
                >
                    <DialogHeader className="sr-only">
                        <DialogTitle>Official Receipt Preview</DialogTitle>
                    </DialogHeader>

                    {/* Print Isolation Style */}
                    <style>{`
                        @media print {
                            body * {
                                visibility: hidden !important;
                            }
                            #official-receipt-print-area, #official-receipt-print-area * {
                                visibility: visible !important;
                            }
                            #official-receipt-print-area {
                                position: fixed !important;
                                left: 0 !important;
                                top: 0 !important;
                                width: 365px !important;
                                margin: 0 !important;
                                padding: 0 !important;
                                background: white !important;
                            }
                        }
                    `}</style>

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
                                            Form 51
                                        </span>
                                    </div>
                                    <p className="text-xs text-emerald-100 mt-0.5 truncate font-medium">
                                        {rental.vendor?.full_name || 'Tenant'}
                                        {receiptStallInfo ? ` · ${receiptStallInfo}` : ''}
                                    </p>
                                </div>
                            </div>

                            <Button
                                size="sm"
                                onClick={handlePrintOR}
                                className="h-8 px-3 text-xs font-bold bg-white text-emerald-800 hover:bg-emerald-50 shadow-xs transition-all cursor-pointer"
                            >
                                <Printer className="w-3.5 h-3.5 mr-1 text-emerald-700" />
                                <span>Print OR</span>
                            </Button>
                        </div>
                    </div>

                    {/* Document Viewer Stage (Professional Document Desk) */}
                    <div className="flex-1 overflow-y-auto overflow-x-auto p-3 sm:p-6 flex justify-center items-center sm:items-start bg-gradient-to-b from-slate-100/90 via-emerald-50/40 to-slate-100/90 dark:from-slate-900/40 select-none w-full min-h-0">
                        {selectedReceiptPayment && (
                            <div className="relative shadow-xl sm:shadow-2xl rounded-sm border border-slate-300/80 bg-white transition-all my-auto max-w-full shrink-0">
                                <div className="p-1 sm:p-2 bg-white rounded-xs overflow-x-auto">
                                    <OfficialReceipt
                                        receiptNumber={
                                            selectedReceiptPayment.or_number ||
                                            selectedReceiptPayment.payment_tracking_number ||
                                            String(selectedReceiptPayment.id).padStart(7, '0')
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
                                        totalAmount={selectedReceiptPayment.amount}
                                        paymentMethod={
                                            selectedReceiptPayment.payment_method || 'cash'
                                        }
                                        collectionOfficer={receiptCollectorName}
                                        locationName="Municipality of Balingasag, Misamis Oriental"
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Modal Footer */}
                    <div className="px-4 sm:px-6 py-3 bg-white border-t border-emerald-100 flex items-center justify-between gap-3 shrink-0">
                        <div className="text-xs text-emerald-900 hidden sm:flex items-center gap-1.5 font-medium">
                            <Receipt className="w-4 h-4 text-emerald-600" />
                            <span>Accountable Form No. 51</span>
                        </div>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setSelectedReceiptPayment(null)}
                            className="h-9 px-5 text-xs font-semibold border-emerald-200 text-emerald-900 hover:bg-emerald-50 ml-auto cursor-pointer"
                        >
                            Close
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}

const breadcrumbs = [
    { title: 'Payment History', href: '/vendor/payment-history' },
    { title: 'Ledger', href: '#' },
];

LedgerPage.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default LedgerPage;
