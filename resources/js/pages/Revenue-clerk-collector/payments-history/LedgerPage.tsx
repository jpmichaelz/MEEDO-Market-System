import { Head, Link, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    Building2,
    Calendar,
    CheckCircle,
    CheckCircle2,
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
            icon: <CheckCircle className="w-4 h-4" />,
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
            'Vendor'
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
                            href={`/rcc/payments-history/vendor/${rental.vendor.id}`}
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
                                <div className="space-y-0.5 sm:space-y-1 min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h1 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                                            {unitLabel}{' '}
                                            {rental.stall.stall_number}
                                        </h1>
                                        <StatusBadge
                                            status={effectiveStatus}
                                            isAdvance={isAdv}
                                        />
                                    </div>

                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 font-medium">
                                        <span className="inline-flex items-center gap-1">
                                            <Building2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                                            <span className="truncate">
                                                {establishmentName}
                                            </span>
                                        </span>
                                        {rental.stall.section?.section_name && (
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
                                        isAdv
                                            ? 'text-indigo-700 dark:text-indigo-400'
                                            : rental.current_balance > 0
                                              ? 'text-amber-700 dark:text-amber-400'
                                              : 'text-slate-800 dark:text-slate-200'
                                    }`}
                                >
                                    {isAdv
                                        ? '₱0.00 (Advance)'
                                        : formatCurrency(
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

                    {/* Prominent Payment Status Banner */}
                    {isAdv ? (
                        <div className="flex items-center gap-3 p-3 sm:p-4 rounded-2xl bg-indigo-50/90 dark:bg-indigo-950/40 border border-indigo-200/90 dark:border-indigo-800/60 text-indigo-900 dark:text-indigo-200 shadow-2xs print:hidden">
                            <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 shrink-0 border border-indigo-300/60 dark:border-indigo-700/60">
                                <Sparkles className="w-5 h-5" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-xs sm:text-sm font-bold text-indigo-900 dark:text-indigo-100">
                                    Rent is Paid in Advance
                                </p>
                                <p className="text-[11px] sm:text-xs text-indigo-700 dark:text-indigo-300 mt-0.5">
                                    Rental fees are paid ahead of schedule and
                                    covered until{' '}
                                    <span className="font-semibold">
                                        {rental.advance_covered_until ||
                                            rental.advanceCoveredUntil ||
                                            'Next Cycle'}
                                    </span>
                                    . No outstanding dues are currently pending.
                                </p>
                            </div>
                        </div>
                    ) : isFullyPaid ? (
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
                                        Please record payments to settle the
                                        remaining balance for this stall rental.
                                    </p>
                                </div>
                            </div>
                        )
                    )}

                    {/* CONTAINER 2: Centralized Rental & Payment Ledger with Filters */}
                    <div className="bg-slate-50/90 dark:bg-slate-900/90 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden p-3 sm:p-5 md:p-6 space-y-4 print:border-none print:shadow-none print:p-0">
                        {/* Table Header Section */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200/70 dark:border-slate-800">
                            <div className="space-y-0.5">
                                <h2 className="text-sm sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                    <div className="p-1 sm:p-1.5 rounded-lg bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800/60 shrink-0">
                                        <Receipt className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                    </div>
                                    <span>
                                        Centralized Rental & Payment Ledger
                                    </span>
                                </h2>
                                <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400">
                                    Chronological audit trail of official
                                    receipts, payments, and monthly rental bills
                                </p>
                            </div>

                            <div className="flex items-center gap-2 self-start sm:self-auto">
                                <span className="text-[10px] sm:text-xs font-semibold px-2.5 sm:px-3 py-1 rounded-xl bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300/60 dark:border-slate-700">
                                    {filteredEntries.length} of{' '}
                                    {centralizedEntries.length} Record
                                    {centralizedEntries.length === 1 ? '' : 's'}
                                </span>
                            </div>
                        </div>

                        {/* Instant In-Memory Filter Controls Bar */}
                        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-2.5 sm:gap-3 pt-1 print:hidden">
                            {/* Search Input */}
                            <div className="relative flex-1 w-full">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) =>
                                        setSearchQuery(e.target.value)
                                    }
                                    placeholder="Search by OR / Bill #, description, notes..."
                                    className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all shadow-2xs"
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
                            <div className="flex flex-wrap items-center gap-2">
                                {/* Type Filter Pills */}
                                <div className="inline-flex items-center p-1 rounded-xl bg-slate-200/60 dark:bg-slate-800/60 border border-slate-300/60 dark:border-slate-700/60 text-xs font-semibold">
                                    <button
                                        type="button"
                                        onClick={() => setTypeFilter('all')}
                                        className={`px-2.5 sm:px-3 py-1 rounded-lg transition-all cursor-pointer text-xs ${
                                            typeFilter === 'all'
                                                ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-xs font-bold'
                                                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                                        }`}
                                    >
                                        All
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setTypeFilter('payment')}
                                        className={`px-2.5 sm:px-3 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1 text-xs ${
                                            typeFilter === 'payment'
                                                ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-xs font-bold'
                                                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                                        }`}
                                    >
                                        <Receipt className="w-3 h-3" />
                                        <span>
                                            Receipts (
                                            {(rental.payments || []).length})
                                        </span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setTypeFilter('bill')}
                                        className={`px-2.5 sm:px-3 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1 text-xs ${
                                            typeFilter === 'bill'
                                                ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-400 shadow-xs font-bold'
                                                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                                        }`}
                                    >
                                        <Calendar className="w-3 h-3" />
                                        <span>
                                            Bills ({(rental.bills || []).length}
                                            )
                                        </span>
                                    </button>
                                </div>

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
                                        className="h-8 px-2.5 text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                                    >
                                        Reset
                                    </Button>
                                )}
                            </div>
                        </div>

                        {/* 1. Mobile & Tablet Enhanced Card View (Visible on screens < lg) */}
                        <div className="block lg:hidden space-y-3 print:hidden">
                            {filteredEntries.length === 0 ? (
                                <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 p-8 text-center">
                                    <Receipt className="mx-auto mb-2.5 h-8 w-8 text-slate-400 dark:text-slate-600" />
                                    <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                                        No Records Found
                                    </h3>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                        No ledger records match the selected
                                        filter criteria.
                                    </p>
                                </div>
                            ) : (
                                filteredEntries.map((item) => (
                                    <div
                                        key={item.id}
                                        className={`group relative rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-4 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between gap-3 ${
                                            item.isAdvance
                                                ? 'ring-1 ring-indigo-300/50 dark:ring-indigo-700/50 bg-gradient-to-b from-indigo-50/30 to-white dark:from-indigo-950/20 dark:to-slate-900'
                                                : ''
                                        }`}
                                    >
                                        {/* Card Header: Category + Ref + Date + Status */}
                                        <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-slate-100 dark:border-slate-800">
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                <div
                                                    className={`h-9 w-9 rounded-xl border flex items-center justify-center shrink-0 shadow-2xs ${
                                                        item.type === 'payment'
                                                            ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800/60 text-blue-600 dark:text-blue-400'
                                                            : 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200 dark:border-indigo-800/60 text-indigo-600 dark:text-indigo-400'
                                                    }`}
                                                >
                                                    {item.type === 'payment' ? (
                                                        <Receipt className="w-4 h-4" />
                                                    ) : (
                                                        <Calendar className="w-4 h-4" />
                                                    )}
                                                </div>
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-1.5 flex-wrap">
                                                        <span
                                                            className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md uppercase tracking-wider ${
                                                                item.type ===
                                                                'payment'
                                                                    ? 'bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300'
                                                                    : 'bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300'
                                                            }`}
                                                        >
                                                            {item.category}
                                                        </span>
                                                        <span className="text-xs font-bold text-slate-900 dark:text-white font-mono break-all">
                                                            {item.ref_no}
                                                        </span>
                                                    </div>
                                                    <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                                                        <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
                                                        <span>
                                                            {formatFilipinoDate(
                                                                item.date,
                                                            )}
                                                        </span>
                                                    </p>
                                                </div>
                                            </div>

                                            <StatusBadge
                                                status={item.status}
                                                isAdvance={item.isAdvance}
                                            />
                                        </div>

                                        {/* Card Body: Title, Method, and Amount */}
                                        <div className="space-y-2 text-xs">
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="space-y-0.5 min-w-0 flex-1">
                                                    <p className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm capitalize flex items-center gap-1.5">
                                                        {item.isAdvance && (
                                                            <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                                                        )}
                                                        <span>
                                                            {item.title}
                                                        </span>
                                                    </p>
                                                    <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 capitalize">
                                                        {item.type ===
                                                        'payment' ? (
                                                            <CreditCard className="w-3 h-3 text-slate-400 shrink-0" />
                                                        ) : (
                                                            <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                                                        )}
                                                        <span>
                                                            {item.methodOrDue}
                                                        </span>
                                                    </p>
                                                </div>

                                                <div className="text-right shrink-0">
                                                    <span className="text-base sm:text-lg font-black text-emerald-700 dark:text-emerald-400 block">
                                                        {formatCurrency(
                                                            item.amount,
                                                            'PHP',
                                                        )}
                                                    </span>
                                                </div>
                                            </div>

                                            {item.notes && (
                                                <div className="p-2 rounded-lg bg-slate-100/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 text-[11px] text-slate-600 dark:text-slate-300 break-words leading-snug">
                                                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                                                        Coverage Details:{' '}
                                                    </span>
                                                    {item.notes}
                                                </div>
                                            )}
                                        </div>

                                        {/* Card Footer: View OR Action for Payments */}
                                        {item.rawPayment && (
                                            <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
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
                                                            item.rawPayment!,
                                                        )
                                                    }
                                                    className="h-7 px-3 text-xs font-bold text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800 hover:bg-blue-50 dark:hover:bg-blue-950 bg-blue-50/50 dark:bg-blue-950/40 rounded-lg shadow-2xs inline-flex items-center gap-1 cursor-pointer"
                                                >
                                                    <Eye className="w-3.5 h-3.5" />
                                                    <span>View Receipt</span>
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
                                                <td className="py-2.5 px-3 text-right font-bold text-slate-900 dark:text-white whitespace-nowrap text-xs sm:text-sm">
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
                                                            className="h-6 sm:h-7 px-2 text-[11px] sm:text-xs text-blue-700 dark:text-blue-400 border-blue-300 dark:border-blue-800 hover:bg-blue-100/60 dark:hover:bg-blue-950/60 bg-blue-50/50 dark:bg-blue-950/30 inline-flex items-center gap-1 cursor-pointer font-semibold rounded-lg shadow-2xs transition-colors"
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

                    {/* Modal Body with Official Receipt Preview */}
                    <div className="flex-1 overflow-y-auto overflow-x-auto p-2 sm:p-6 flex justify-center items-start bg-gradient-to-b from-emerald-50/80 via-teal-50/40 to-emerald-100/30 select-none w-full">
                        {selectedReceiptPayment && (
                            <div className="relative shadow-xl rounded-sm border border-emerald-200 bg-white transition-all max-w-full my-auto">
                                <div className="p-1 sm:p-2 bg-white rounded-xs overflow-x-auto">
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
    { title: 'Payments History', href: '/rcc/payments-history' },
    { title: 'Payment Ledger', href: '#' },
];

LedgerPage.layout = (page: React.ReactNode) => (
    <AppSidebarLayout breadcrumbs={breadcrumbs}>{page}</AppSidebarLayout>
);

export default LedgerPage;
