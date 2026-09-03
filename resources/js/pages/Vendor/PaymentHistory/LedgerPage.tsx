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
    FileText,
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

import StatusFilter, { StatusOption } from '@/components/Filters/StatusFilter';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    getPaymentStatusBannerTheme,
    getPaymentStatusColor,
    normalizePaymentStatus,
} from '@/consts/color';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import OfficialReceipt, {
    type CollectionItem,
} from '@/pages/Revenue-clerk-collector/payment-transaction/receipt/OfficialReceipt';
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
            const hasAdvanceNotes = Boolean(
                p.notes?.toLowerCase().includes('covers:') ||
                p.notes?.toLowerCase().includes('advance'),
            );
            const isDeposit = p.payment_type === 'security_deposit';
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
                status: hasAdvanceNotes
                    ? 'advance'
                    : p.payment_status || 'completed',
                isAdvance: hasAdvanceNotes,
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

    const headerBannerTheme = useMemo(() => {
        return getPaymentStatusBannerTheme(effectiveStatus);
    }, [effectiveStatus]);

    const vendorDisplayName = useMemo(() => {
        return (
            rental.vendor?.full_name ||
            `${rental.vendor?.first_name || ''} ${rental.vendor?.last_name || ''}`.trim() ||
            'Rented Vendor'
        );
    }, [rental.vendor]);

    const handlePrint = () => {
        window.print();
    };

    const handlePrintOR = () => {
        window.print();
    };

    const totalPaidCalculated = useMemo(() => {
        return rental.payments.reduce(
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

            <div className="p-2.5 sm:p-5 md:p-6 bg-slate-100/70 dark:bg-[#0b0f19] transition-colors duration-300 min-h-screen">
                <div className="mx-auto max-w-5xl space-y-4">
                    {/* Navigation and Top Actions Bar */}
                    <div className="flex items-center justify-between gap-3 print:hidden">
                        <Link
                            href="/vendor/payment-history"
                            className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold border border-slate-200/80 dark:border-slate-800 transition-all shadow-2xs hover:shadow-xs"
                        >
                            <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                            <span>Back to All Rentals</span>
                        </Link>

                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handlePrint}
                                className="h-8 sm:h-9 px-3 rounded-xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 shadow-2xs hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
                            >
                                <Printer className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                                <span className="hidden xs:inline">
                                    Print Summary
                                </span>
                                <span className="xs:hidden">Print</span>
                            </Button>
                        </div>
                    </div>

                    {/* HERO CARD: Property Info + Integrated Real-time Status Callout + KPI Strip */}
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden print:border-none print:shadow-none">
                        {/* Unit Profile Header */}
                        <div className="p-4 sm:p-6 border-b border-slate-100 dark:border-slate-800/80">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div className="flex items-start gap-3.5 sm:gap-4">
                                    {isAdv ? (
                                        <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200/80 dark:border-indigo-800/60 p-2.5 flex items-center justify-center shadow-2xs shrink-0 text-indigo-600 dark:text-indigo-400 ring-4 ring-indigo-50/50 dark:ring-indigo-950/30">
                                            <Sparkles className="w-6 h-6 sm:w-7 sm:h-7" />
                                        </div>
                                    ) : isFullyPaid ? (
                                        <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800/60 p-2.5 flex items-center justify-center shadow-2xs shrink-0 text-emerald-600 dark:text-emerald-400 ring-4 ring-emerald-50/50 dark:ring-emerald-950/30">
                                            <BadgeCheck className="w-6 h-6 sm:w-7 sm:h-7" />
                                        </div>
                                    ) : (
                                        <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2.5 flex items-center justify-center shadow-2xs shrink-0 overflow-hidden ring-4 ring-slate-100 dark:ring-slate-800/40">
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

                                    <div className="space-y-1 min-w-0">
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
                                <div className="flex items-center sm:flex-col sm:items-end justify-between border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100 dark:border-slate-800">
                                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        Monthly Rental Rate
                                    </span>
                                    <span className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white font-mono tabular-nums tracking-tight">
                                        {formatCurrency(
                                            rental.monthly_rent,
                                            'PHP',
                                        )}
                                    </span>
                                </div>
                            </div>

                            {/* Integrated Sleek Status Callout (Replaces heavy redundant banner) */}
                            <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800/80">
                                {isAdv ? (
                                    <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200/60 dark:border-indigo-900/40 text-indigo-900 dark:text-indigo-200 text-xs">
                                        <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                                        <span className="font-semibold">
                                            Paid in Advance:
                                        </span>
                                        <span className="text-indigo-800 dark:text-indigo-300">
                                            Covered ahead until{' '}
                                            <span className="font-bold underline decoration-indigo-300 dark:decoration-indigo-700">
                                                {rental.advance_covered_until ||
                                                    rental.advanceCoveredUntil ||
                                                    'Next Billing Cycle'}
                                            </span>
                                            . No dues are pending.
                                        </span>
                                    </div>
                                ) : isFullyPaid ? (
                                    <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-900/40 text-emerald-900 dark:text-emerald-200 text-xs">
                                        <BadgeCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                        <span className="font-semibold">
                                            Current Month Settled:
                                        </span>
                                        <span className="text-emerald-800 dark:text-emerald-300">
                                            All dues for this cycle are fully
                                            paid with ₱0.00 outstanding balance.
                                        </span>
                                    </div>
                                ) : (
                                    <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-900/40 text-amber-900 dark:text-amber-200 text-xs">
                                        <Wallet className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                                        <span className="font-semibold">
                                            Rent Payment Due:
                                        </span>
                                        <span className="text-amber-800 dark:text-amber-300">
                                            Outstanding rental balance of{' '}
                                            <span className="font-bold font-mono">
                                                {formatCurrency(
                                                    displayBalance,
                                                    'PHP',
                                                )}
                                            </span>
                                            . Please settle before the scheduled
                                            due date.
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Quick Metrics Strip */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0 divide-slate-100 dark:divide-slate-800/80 bg-slate-50/60 dark:bg-slate-900/40 text-xs">
                            {/* Contract Duration */}
                            <div className="p-3.5 sm:p-4 space-y-1">
                                <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                                    <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                    <span className="text-[10px] font-bold uppercase tracking-wider truncate">
                                        Contract Duration
                                    </span>
                                </div>
                                <div className="font-semibold text-xs text-slate-800 dark:text-slate-200 leading-snug">
                                    {formatFilipinoDate(rental.start_date)} –{' '}
                                    {formatFilipinoDate(rental.end_date)}
                                </div>
                            </div>

                            {/* Total Paid */}
                            <div className="p-3.5 sm:p-4 space-y-1">
                                <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                                    <BadgeCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                                    <span className="text-[10px] font-bold uppercase tracking-wider truncate">
                                        Total Paid (Collections)
                                    </span>
                                </div>
                                <div className="font-bold text-slate-900 dark:text-white font-mono tabular-nums text-sm sm:text-base leading-snug">
                                    {formatCurrency(totalPaidCalculated, 'PHP')}
                                </div>
                            </div>

                            {/* Outstanding Rent Due */}
                            <div className="p-3.5 sm:p-4 space-y-1">
                                <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                                    <Wallet className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                                    <span className="text-[10px] font-bold uppercase tracking-wider truncate">
                                        Outstanding Rent Due
                                    </span>
                                </div>
                                <div
                                    className={`font-bold font-mono tabular-nums text-sm sm:text-base leading-snug ${
                                        displayBalance > 0
                                            ? 'text-amber-600 dark:text-amber-400'
                                            : 'text-emerald-600 dark:text-emerald-400'
                                    }`}
                                >
                                    {isAdv
                                        ? '₱0.00 (Advance)'
                                        : formatCurrency(displayBalance, 'PHP')}
                                </div>
                            </div>

                            {/* Security Deposit or Collector */}
                            <div className="p-3.5 sm:p-4 space-y-1">
                                <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                                    <ShieldCheck className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                                    <span className="text-[10px] font-bold uppercase tracking-wider truncate">
                                        {securityDepositAmount > 0
                                            ? 'Security Deposit Held'
                                            : 'Assigned Collector'}
                                    </span>
                                </div>
                                <div className="font-semibold text-xs text-slate-800 dark:text-slate-200 truncate leading-snug">
                                    {securityDepositAmount > 0 ? (
                                        <span className="font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                                            {formatCurrency(
                                                securityDepositAmount,
                                                'PHP',
                                            )}{' '}
                                            <span className="text-[10px] font-normal text-slate-500">
                                                (1-Mo Deposit)
                                            </span>
                                        </span>
                                    ) : (
                                        lastCollector
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* CONTAINER 2: Centralized Rental & Payment Ledger with Filters */}
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden p-4 sm:p-6 space-y-4 print:border-none print:shadow-none print:p-0">
                        {/* Table Header Section */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                            <div className="space-y-0.5">
                                <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                    <div className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200/80 dark:border-blue-900/60">
                                        <Receipt className="w-4 h-4" />
                                    </div>
                                    Centralized Rental & Payment Ledger
                                </h2>
                                <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400">
                                    Complete chronological audit trail of all
                                    official receipts, collections, and monthly
                                    rental billing records
                                </p>
                            </div>

                            <div className="flex items-center gap-2">
                                <span className="text-[10px] sm:text-xs font-semibold px-2.5 sm:px-3 py-1 rounded-xl bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300/60 dark:border-slate-700">
                                    {filteredEntries.length} of{' '}
                                    {centralizedEntries.length} Record
                                    {centralizedEntries.length === 1 ? '' : 's'}
                                </span>
                            </div>
                        </div>

                        {/* Instant In-Memory Filter Controls Bar (Mobile & Desktop Optimized) */}
                        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2.5 sm:gap-3 pt-1 print:hidden">
                            {/* Search Input */}
                            <div className="relative flex-1">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) =>
                                        setSearchQuery(e.target.value)
                                    }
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

                            {/* Type Filter & Status Filter Controls */}
                            <div className="flex items-center justify-between sm:justify-end gap-2 flex-wrap sm:flex-nowrap">
                                {/* Segmented Type Toggle (Full width on tiny screens, inline on sm+) */}
                                <div className="grid grid-cols-3 sm:flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/60 text-xs font-semibold w-full sm:w-auto">
                                    <button
                                        type="button"
                                        onClick={() => setTypeFilter('all')}
                                        className={`px-3 py-1.5 sm:py-1 rounded-lg transition-all text-center cursor-pointer ${
                                            typeFilter === 'all'
                                                ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs font-bold'
                                                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                                        }`}
                                    >
                                        All
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setTypeFilter('payment')}
                                        className={`px-2.5 sm:px-3 py-1.5 sm:py-1 rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1 ${
                                            typeFilter === 'payment'
                                                ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs font-bold'
                                                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                                        }`}
                                    >
                                        <Receipt className="w-3.5 h-3.5 shrink-0" />
                                        <span>
                                            Receipts ({rental.payments.length})
                                        </span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setTypeFilter('bill')}
                                        className={`px-2.5 sm:px-3 py-1.5 sm:py-1 rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1 ${
                                            typeFilter === 'bill'
                                                ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs font-bold'
                                                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                                        }`}
                                    >
                                        <Calendar className="w-3.5 h-3.5 shrink-0" />
                                        <span>
                                            Bills ({rental.bills?.length || 0})
                                        </span>
                                    </button>
                                </div>

                                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                                    {/* Status Filter Dropdown / Pill */}
                                    <StatusFilter
                                        value={statusFilter}
                                        onChange={setStatusFilter}
                                        options={statusOptions}
                                        emptyLabel="All Statuses"
                                    />

                                    {/* Reset Filter Button */}
                                    {(searchQuery ||
                                        typeFilter !== 'all' ||
                                        statusFilter) && (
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
                        </div>

                        {/* 1. Mobile & Tablet Card View (Visible on screens < lg) */}
                        <div className="block lg:hidden space-y-2.5 print:hidden">
                            {filteredEntries.length === 0 ? (
                                <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 p-8 text-center">
                                    <Receipt className="mx-auto mb-2 h-7 w-7 text-slate-400 dark:text-slate-600" />
                                    <h3 className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200">
                                        No Records Found
                                    </h3>
                                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                        No ledger records match the selected
                                        filter criteria.
                                    </p>
                                </div>
                            ) : (
                                filteredEntries.map((item) => (
                                    <div
                                        key={item.id}
                                        className={`group rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 shadow-2xs hover:border-slate-300 dark:hover:border-slate-700 transition-all ${
                                            item.isAdvance
                                                ? 'ring-1 ring-indigo-200 dark:ring-indigo-900/60 bg-gradient-to-b from-indigo-50/20 to-white dark:from-indigo-950/10 dark:to-slate-900'
                                                : ''
                                        }`}
                                    >
                                        {/* Card Header: Category Chip + Ref # on left, Status on right */}
                                        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100 dark:border-slate-800/80">
                                            <div className="flex items-center gap-2 min-w-0">
                                                <div
                                                    className={`h-7 w-7 rounded-lg border flex items-center justify-center shrink-0 ${
                                                        item.type === 'payment'
                                                            ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-900 text-blue-600 dark:text-blue-400'
                                                            : 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200 dark:border-indigo-900 text-indigo-600 dark:text-indigo-400'
                                                    }`}
                                                >
                                                    {item.type === 'payment' ? (
                                                        <Receipt className="w-3.5 h-3.5" />
                                                    ) : (
                                                        <Calendar className="w-3.5 h-3.5" />
                                                    )}
                                                </div>
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-1.5">
                                                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                                                            {item.category}
                                                        </span>
                                                        <span className="text-xs font-bold text-slate-900 dark:text-white font-mono truncate">
                                                            {item.ref_no}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            <StatusBadge
                                                status={item.status}
                                                isAdvance={item.isAdvance}
                                            />
                                        </div>

                                        {/* Card Body: Title, Date, Amount (Clear scannable row) */}
                                        <div className="py-2.5 space-y-1.5 text-xs">
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="min-w-0">
                                                    <p className="font-semibold text-slate-900 dark:text-white text-xs leading-snug">
                                                        {item.title}
                                                    </p>
                                                    <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                                                        <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
                                                        <span>
                                                            {formatFilipinoDate(
                                                                item.date,
                                                            )}
                                                        </span>
                                                        <span className="text-slate-300 dark:text-slate-700">
                                                            ·
                                                        </span>
                                                        <span className="capitalize">
                                                            {item.methodOrDue}
                                                        </span>
                                                    </p>
                                                </div>
                                                <div className="text-right shrink-0">
                                                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
                                                        Amount
                                                    </span>
                                                    <span className="font-bold text-slate-900 dark:text-white font-mono tabular-nums text-sm">
                                                        {formatCurrency(
                                                            item.amount,
                                                            'PHP',
                                                        )}
                                                    </span>
                                                </div>
                                            </div>

                                            {item.notes && (
                                                <div className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-300 leading-snug break-words">
                                                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                                                        Note:{' '}
                                                    </span>
                                                    {item.notes}
                                                </div>
                                            )}
                                        </div>

                                        {/* Card Footer: View OR Touch Target Button */}
                                        {item.rawPayment && (
                                            <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2">
                                                <span className="text-slate-500 dark:text-slate-400 text-[10px] font-medium flex items-center gap-1">
                                                    <ShieldCheck className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                                                    Official Receipt (AF 51)
                                                </span>

                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() =>
                                                        setSelectedReceiptPayment(
                                                            item.rawPayment!,
                                                        )
                                                    }
                                                    className="h-7 px-3 text-xs font-bold text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-900 hover:bg-blue-50 dark:hover:bg-blue-950/60 bg-blue-50/50 dark:bg-blue-950/30 rounded-lg inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
                                                >
                                                    <Eye className="w-3.5 h-3.5" />
                                                    <span>View OR</span>
                                                </Button>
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
                                                        No ledger records match
                                                        the selected filter
                                                        criteria.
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
                                                            {item.methodOrDue}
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
                                                            <span>View OR</span>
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
                    className="max-w-xl w-[calc(100vw-1.5rem)] max-h-[94vh] overflow-hidden bg-white text-gray-900 p-0 flex flex-col border border-emerald-300 shadow-2xl rounded-2xl"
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
                                        {receiptStallInfo
                                            ? ` · ${receiptStallInfo}`
                                            : ''}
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

                    {/* Document Viewer Stage (Green Theme) */}
                    <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex justify-center items-start bg-gradient-to-b from-emerald-50/80 via-teal-50/40 to-emerald-100/30 select-none">
                        {selectedReceiptPayment && (
                            <div className="relative shadow-xl rounded-sm border border-emerald-200 bg-white transition-all">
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
                    <div className="px-4 sm:px-6 py-3 bg-white border-t border-emerald-100 flex items-center justify-between gap-3 shrink-0">
                        <div className="text-xs text-emerald-900 hidden sm:flex items-center gap-1.5 font-medium">
                            <Receipt className="w-4 h-4 text-emerald-600" />
                            <span>Accountable Form No. 51</span>
                        </div>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setSelectedReceiptPayment(null)}
                            className="h-9 px-5 text-xs font-semibold border-emerald-200 text-emerald-900 hover:bg-emerald-50 ml-auto"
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
