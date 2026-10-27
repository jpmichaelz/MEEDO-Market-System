import { Head, Link, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    BadgeCheck,
    Building2,
    Calendar,
    ChevronDown,
    Clock,
    CreditCard,
    Download,
    Eye,
    FileSpreadsheet,
    FileText,
    Layers,
    LayoutList,
    MapPin,
    Printer,
    Receipt,
    Search,
    ShieldCheck,
    Sparkles,
    Trash2,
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
import { getPaymentStatusColor, normalizePaymentStatus } from '@/consts/color';
import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import VoidPaymentModal from '@/pages/Revenue-clerk-collector/payment-transaction/Dialogs/VoidPaymentModal';
import OfficialReceipt, {
    type CollectionItem,
} from '@/pages/Revenue-clerk-collector/payment-transaction/receipt/OfficialReceipt';
import { downloadReceiptAsImage } from '@/utils/downloadReceiptImage';
import { printMarketRentalLedgerElement } from '@/utils/printMarketRentalLedger';
import type { RentalLedgerData, StallPaymentDetailed } from './types';
import { formatCurrency, formatFilipinoDate } from './utils';

interface PageProps {
    rental: RentalLedgerData;
    [key: string]: unknown;
}

export interface LedgerInstallmentItem {
    id: number;
    or_number?: string | null;
    payment_tracking_number?: string | null;
    date: string | null;
    amount: number;
    method: string | null;
    status: string;
    notes?: string | null;
    rawPayment: StallPaymentDetailed;
}

export interface LedgerAllocationItem {
    bill_id: number | null;
    label: string | null;
    amount: number;
    status: string;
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
    remainingBalance?: number;
    status: string;
    isAdvance: boolean;
    notes?: string | null;
    rawPayment?: StallPaymentDetailed;
    installments?: LedgerInstallmentItem[];
    allocations?: LedgerAllocationItem[];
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
            {isAdv && (
                <Sparkles className="h-3 w-3 text-indigo-600 dark:text-indigo-400 shrink-0" />
            )}
            {label}
        </span>
    );
}

function CornerStatusBadge({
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
            className={`inline-flex items-center px-3 py-1 rounded-bl-xl text-xs font-bold border-b border-l shadow-2xs ${color.bg} ${color.text} ${color.border}`}
        >
            {label}
        </span>
    );
}

function getLedgerCardTheme(status: string, isAdvance?: boolean) {
    const isAdv = isAdvance || status === 'advance';
    const normalized = isAdv ? 'advance' : normalizePaymentStatus(status);

    if (normalized === 'voided') {
        return {
            border: 'border border-rose-300/80 dark:border-rose-900/60',
            bg: 'bg-gradient-to-br from-rose-50/70 via-slate-50/50 to-rose-100/30 dark:from-rose-950/30 dark:via-[#161B26] dark:to-[#11141F]',
        };
    }
    if (normalized === 'advance') {
        return {
            border: 'border border-indigo-200/80 dark:border-indigo-900/60',
            bg: 'bg-gradient-to-br from-indigo-50/60 via-blue-50/15 to-slate-50/60 dark:from-indigo-950/30 dark:via-[#131622] dark:to-[#11141F]',
        };
    }
    if (normalized === 'overdue') {
        return {
            border: 'border border-rose-200/80 dark:border-rose-900/60',
            bg: 'bg-gradient-to-br from-rose-50/60 via-rose-50/15 to-slate-50/60 dark:from-rose-950/30 dark:via-[#131622] dark:to-[#11141F]',
        };
    }
    if (normalized === 'partial') {
        return {
            border: 'border border-orange-200/80 dark:border-orange-900/60',
            bg: 'bg-gradient-to-br from-orange-50/60 via-amber-50/15 to-slate-50/60 dark:from-orange-950/30 dark:via-[#131622] dark:to-[#11141F]',
        };
    }
    if (normalized === 'completed') {
        return {
            border: 'border border-emerald-200/80 dark:border-emerald-900/60',
            bg: 'bg-gradient-to-br from-emerald-50/50 via-teal-50/15 to-slate-50/60 dark:from-emerald-950/25 dark:via-[#131622] dark:to-[#11141F]',
        };
    }
    if (normalized === 'upcoming') {
        return {
            border: 'border border-sky-200/80 dark:border-sky-900/60',
            bg: 'bg-gradient-to-br from-sky-50/50 via-blue-50/15 to-slate-50/60 dark:from-sky-950/25 dark:via-[#131622] dark:to-[#11141F]',
        };
    }
    return {
        border: 'border border-slate-300 dark:border-slate-700',
        bg: 'bg-white dark:bg-slate-900',
    };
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
    const [paymentToVoid, setPaymentToVoid] =
        useState<StallPaymentDetailed | null>(null);

    // View mode: interactive modern view vs official physical government ledger
    const [viewMode, setViewMode] = useState<'timeline' | 'ledger'>('timeline');

    // In-memory filter states
    const [searchQuery, setSearchQuery] = useState('');
    const [typeFilter, setTypeFilter] = useState<'all' | 'payment' | 'bill'>(
        'all',
    );
    const [statusFilter, setStatusFilter] = useState('');
    const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>(
        {},
    );

    const toggleRow = (id: string) => {
        setExpandedRows((prev) => ({ ...prev, [id]: !prev[id] }));
    };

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
            const isAdvance =
                !isVoided &&
                !isDeposit &&
                Boolean(
                    p.payment_type === 'advance_payment' ||
                    p.payment_status === 'advance' ||
                    p.allocations?.some(
                        (a) =>
                            a.allocation_status === 'advance' ||
                            (a.billing_period_label &&
                                a.billing_period_label
                                    .toLowerCase()
                                    .includes('advance')),
                    ),
                );
            const isPartial =
                !isVoided &&
                !isDeposit &&
                !isAdvance &&
                Boolean(
                    p.payment_status === 'partial' ||
                    p.allocations?.some(
                        (a) => a.allocation_status === 'partial',
                    ),
                );
            const orLabel = p.or_number
                ? p.or_number.startsWith('#')
                    ? p.or_number
                    : `#${p.or_number}`
                : p.payment_tracking_number || `#${p.id}`;

            const paymentAllocations: LedgerAllocationItem[] = (
                p.allocations || []
            ).map((alloc) => ({
                bill_id: alloc.bill_id,
                label:
                    alloc.billing_period_label ||
                    (alloc.charge_type === 'security_deposit'
                        ? 'Security Deposit'
                        : 'Rental Allocation'),
                amount: Number(alloc.amount_applied),
                status: alloc.allocation_status,
            }));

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
                allocations: paymentAllocations,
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

                // Find all payments that paid towards this bill
                const matchingPayments =
                    b.payments && b.payments.length > 0
                        ? b.payments
                        : (rental.payments || []).filter((p) => {
                              if (
                                  p.allocations &&
                                  p.allocations.some((a) => a.bill_id === b.id)
                              ) {
                                  return true;
                              }
                              if (p.bill_id === b.id) return true;
                              return false;
                          });

                const installments: LedgerInstallmentItem[] =
                    matchingPayments.map((p) => {
                        const alloc = p.allocations?.find(
                            (a) => a.bill_id === b.id,
                        );
                        const amountApplied = alloc
                            ? Number(alloc.amount_applied)
                            : Number(p.amount);
                        return {
                            id: p.id,
                            or_number: p.or_number,
                            payment_tracking_number: p.payment_tracking_number,
                            date: p.payment_date ?? p.created_at,
                            amount: amountApplied,
                            method: p.payment_method || 'Cash',
                            status: p.payment_status || 'completed',
                            notes: p.notes,
                            rawPayment: p,
                        };
                    });

                const billPayment: StallPaymentDetailed | undefined = b.payment
                    ? b.payment
                    : installments.length > 0
                      ? installments[0].rawPayment
                      : undefined;

                const billOrDisplay = billPayment?.or_number
                    ? billPayment.or_number.startsWith('#')
                        ? billPayment.or_number
                        : `#${billPayment.or_number}`
                    : billPayment?.payment_tracking_number;

                const billRefNo =
                    billOrDisplay ||
                    (isBillUpcoming
                        ? 'Scheduled Cycle'
                        : b.bill_number || `#${b.id}`);

                const remainingBalance = Math.max(
                    0,
                    b.amount_due - (b.amount_paid || 0),
                );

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
                    remainingBalance,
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
                    installments,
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
            'Vendor'
        );
    }, [rental.vendor]);

    const [isDownloadingImage, setIsDownloadingImage] = useState(false);

    const handlePrint = () => {
        const ledgerEl = document.getElementById('market-rental-ledger-sheet');
        if (ledgerEl) {
            printMarketRentalLedgerElement(ledgerEl);
        } else {
            window.print();
        }
    };

    const handleDownloadReceiptImage = async (
        format: 'png' | 'jpeg' = 'png',
    ) => {
        const receiptEl = document.getElementById(
            'official-receipt-print-area',
        );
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
            toast.error('Failed to generate receipt image. Please try again.', {
                id: toastId,
            });
        } finally {
            setIsDownloadingImage(false);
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
                              : `Monthly Rental (${rental.stall.stall_number})`,
                      accountCode:
                          selectedReceiptPayment.payment_type ===
                          'security_deposit'
                              ? '652-01'
                              : '642-01',
                      amount: selectedReceiptPayment.amount,
                  },
              ]
        : [];

    const receiptStallInfo = `${rental.stall.stall_number} (${establishmentName})`;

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

    const hasMultipleStalls = (rental.vendor?.active_stalls_count ?? 1) > 1;
    const backHref = hasMultipleStalls
        ? `/rcc/payments-history/vendor/${rental.vendor.id}`
        : '/rcc/payments-history';
    const backLabel = hasMultipleStalls
        ? `Back to ${rental.vendor.first_name}'s Stalls`
        : 'Back to Payment History';

    return (
        <>
            <Head title={`${rental.stall.stall_number} - Payment Ledger`} />

            <div className="w-full text-slate-900 dark:text-slate-100 pb-20 sm:pb-28 transition-colors duration-300">
                <div className="mx-auto max-w-[1600px] w-full space-y-2.5 sm:space-y-3 pb-8 sm:pb-12">
                    {/* Navigation and Top Actions */}
                    <div className="flex items-center justify-between gap-2 sm:gap-3 print:hidden">
                        <Link
                            href={backHref}
                            className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 py-1.5 sm:px-3 sm:py-1.5 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold border border-slate-200/80 dark:border-slate-800 transition-all shadow-2xs hover:shadow-xs shrink-0"
                        >
                            <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                            <span className="hidden sm:inline">
                                {backLabel}
                            </span>
                            <span className="sm:hidden">
                                {hasMultipleStalls ? 'Stalls' : 'Back'}
                            </span>
                        </Link>

                        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                            {/* Layout Switcher (Interactive vs Manual Ledger Layout) */}
                            <div className="flex items-center p-0.5 bg-slate-100 dark:bg-slate-800/90 rounded-xl border border-slate-200/80 dark:border-slate-700/80">
                                <button
                                    type="button"
                                    onClick={() => setViewMode('timeline')}
                                    className={`flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                                        viewMode === 'timeline'
                                            ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                                    }`}
                                    title="Switch to interactive modern view"
                                >
                                    <LayoutList className="w-3.5 h-3.5 shrink-0" />
                                    <span className="hidden sm:inline">
                                        Interactive View
                                    </span>
                                    <span className="sm:hidden">
                                        Interactive
                                    </span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setViewMode('ledger')}
                                    className={`flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                                        viewMode === 'ledger'
                                            ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                                    }`}
                                    title="Switch to manual official government ledger layout"
                                >
                                    <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                    <span className="hidden sm:inline">
                                        Manual Ledger Layout
                                    </span>
                                    <span className="sm:hidden">Ledger</span>
                                </button>
                            </div>

                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handlePrint}
                                className="h-8 sm:h-9 px-2 sm:px-3 rounded-xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 shadow-2xs hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors shrink-0"
                                title="Print Ledger"
                            >
                                <Printer className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
                                <span className="hidden sm:inline">
                                    Print Ledger
                                </span>
                                <span className="sm:hidden">Print</span>
                            </Button>
                        </div>
                    </div>

                    {viewMode === 'timeline' ? (
                        <>
                            {/* HERO CARD: Unit Profile & Integrated Real-time Status Callout + KPI Strip */}
                            <div
                                className={`bg-white dark:bg-slate-900 rounded-2xl border ${heroTheme.cardBorder} ${heroTheme.glowRing} ${heroTheme.shadow} overflow-hidden print:border-none print:shadow-none print:ring-0 transition-all duration-300`}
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
                                                <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-2xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200/90 dark:border-amber-800/80 p-2.5 flex items-center justify-center shadow-xs shrink-0 overflow-hidden ring-4 ring-amber-50/60 dark:ring-amber-950/40 text-amber-600 dark:text-amber-400">
                                                    <Wallet className="w-6 h-6 sm:w-7 sm:h-7" />
                                                </div>
                                            )}

                                            <div className="space-y-1.5 min-w-0">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                                                        {
                                                            rental.stall
                                                                .stall_number
                                                        }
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
                                                                    rental.stall
                                                                        .section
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

                                    {/* Integrated Sleek Status Callout */}
                                    <div className="mt-4 pt-3.5 border-t border-slate-200/70 dark:border-slate-800/80">
                                        {isAdv ? (
                                            <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-800/60 text-indigo-900 dark:text-indigo-200 text-xs shadow-2xs">
                                                <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                                                <div className="flex flex-wrap items-center gap-x-1.5">
                                                    <span className="font-bold text-indigo-950 dark:text-indigo-100">
                                                        Paid in Advance:
                                                    </span>
                                                    <span className="text-indigo-800 dark:text-indigo-300">
                                                        Rental fees are paid
                                                        ahead of schedule and
                                                        covered until{' '}
                                                        <span className="font-bold underline decoration-indigo-400 dark:decoration-indigo-600">
                                                            {rental.advance_covered_until ||
                                                                rental.advanceCoveredUntil ||
                                                                'Next Cycle'}
                                                        </span>
                                                        . No outstanding dues
                                                        are currently pending.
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
                                                        All dues for this
                                                        billing period are
                                                        settled with ₱0.00
                                                        outstanding balance.
                                                        Next monthly rental bill
                                                        will be generated in the
                                                        upcoming cycle.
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
                                                        Outstanding rental
                                                        balance of{' '}
                                                        <span className="font-bold font-mono text-amber-950 dark:text-amber-200">
                                                            {formatCurrency(
                                                                displayBalance,
                                                                'PHP',
                                                            )}
                                                        </span>
                                                        . Please record payments
                                                        to settle this stall
                                                        rental.
                                                    </span>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Integrated 4-Column KPI Metrics Strip */}
                                <div className="p-2 sm:p-0 grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-0 sm:divide-x divide-slate-200/80 dark:divide-slate-800 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 print:grid-cols-4 print:divide-x print:gap-0 print:p-0">
                                    {/* KPI 1: Contract Duration */}
                                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 sm:rounded-none sm:border-0 sm:bg-transparent p-2.5 sm:p-4 flex flex-col justify-between space-y-1">
                                        <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                                            <div className="hidden sm:flex p-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-300 shadow-2xs shrink-0">
                                                <Calendar className="w-3.5 h-3.5" />
                                            </div>
                                            <span className="text-[9.5px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 truncate">
                                                Contract Duration
                                            </span>
                                        </div>
                                        <div className="font-bold text-[11px] sm:text-xs text-slate-900 dark:text-white leading-tight">
                                            {formatFilipinoDate(
                                                rental.start_date,
                                            )}{' '}
                                            –{' '}
                                            {formatFilipinoDate(
                                                rental.end_date,
                                            )}
                                        </div>
                                    </div>

                                    {/* KPI 2: Total Paid (Collections) */}
                                    <div className="rounded-xl border border-emerald-200/80 dark:border-emerald-800/60 bg-emerald-50/30 dark:bg-emerald-950/20 sm:rounded-none sm:border-0 sm:bg-emerald-50/20 sm:dark:bg-emerald-950/10 p-2.5 sm:p-4 flex flex-col justify-between space-y-1">
                                        <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                                            <div className="hidden sm:flex p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-600 dark:text-emerald-400 shadow-2xs shrink-0">
                                                <BadgeCheck className="w-3.5 h-3.5" />
                                            </div>
                                            <span className="text-[9.5px] sm:text-[11px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 sm:text-slate-500 sm:dark:text-slate-400 truncate">
                                                Total Paid
                                            </span>
                                        </div>
                                        <div className="font-black text-emerald-600 dark:text-emerald-400 font-mono tabular-nums text-sm sm:text-base lg:text-lg leading-tight">
                                            {formatCurrency(
                                                totalPaidCalculated,
                                                'PHP',
                                            )}
                                        </div>
                                    </div>

                                    {/* KPI 3: Outstanding Rent Due */}
                                    <div
                                        className={`rounded-xl border p-2.5 sm:p-4 flex flex-col justify-between space-y-1 sm:rounded-none sm:border-0 ${
                                            displayBalance > 0
                                                ? 'border-amber-200/80 dark:border-amber-800/60 bg-amber-50/30 dark:bg-amber-950/20 sm:bg-amber-50/20 sm:dark:bg-amber-950/10'
                                                : 'border-emerald-200/80 dark:border-emerald-800/60 bg-emerald-50/30 dark:bg-emerald-950/20 sm:bg-emerald-50/20 sm:dark:bg-emerald-950/10'
                                        }`}
                                    >
                                        <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                                            <div
                                                className={`hidden sm:flex p-1.5 rounded-lg shadow-2xs shrink-0 ${
                                                    displayBalance > 0
                                                        ? 'bg-amber-50 dark:bg-amber-950/60 border border-amber-200/80 dark:border-amber-800/60 text-amber-600 dark:text-amber-400'
                                                        : 'bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-600 dark:text-emerald-400'
                                                }`}
                                            >
                                                <Wallet className="w-3.5 h-3.5" />
                                            </div>
                                            <span
                                                className={`text-[9.5px] sm:text-[11px] font-bold uppercase tracking-wider truncate ${
                                                    displayBalance > 0
                                                        ? 'text-amber-800 dark:text-amber-300 sm:text-slate-500 sm:dark:text-slate-400'
                                                        : 'text-emerald-800 dark:text-emerald-300 sm:text-slate-500 sm:dark:text-slate-400'
                                                }`}
                                            >
                                                Outstanding Due
                                            </span>
                                        </div>
                                        <div
                                            className={`font-black font-mono tabular-nums text-sm sm:text-base lg:text-lg leading-tight ${
                                                displayBalance > 0
                                                    ? 'text-amber-600 dark:text-amber-400'
                                                    : 'text-emerald-600 dark:text-emerald-400'
                                            }`}
                                        >
                                            {isAdv
                                                ? '₱0.00'
                                                : formatCurrency(
                                                      displayBalance,
                                                      'PHP',
                                                  )}
                                        </div>
                                    </div>

                                    {/* KPI 4: Security Deposit Held / Assigned Collector */}
                                    <div className="rounded-xl border border-blue-200/80 dark:border-blue-800/60 bg-blue-50/30 dark:bg-blue-950/20 sm:rounded-none sm:border-0 sm:bg-blue-50/20 sm:dark:bg-blue-950/10 p-2.5 sm:p-4 flex flex-col justify-between space-y-1">
                                        <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                                            <div className="hidden sm:flex p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-200/80 dark:border-blue-800/60 text-blue-600 dark:text-blue-400 shadow-2xs shrink-0">
                                                <ShieldCheck className="w-3.5 h-3.5" />
                                            </div>
                                            <span className="text-[9.5px] sm:text-[11px] font-bold uppercase tracking-wider text-blue-800 dark:text-blue-300 sm:text-slate-500 sm:dark:text-slate-400 truncate">
                                                {securityDepositAmount > 0
                                                    ? 'Security Deposit'
                                                    : 'Assigned Collector'}
                                            </span>
                                        </div>
                                        <div className="leading-tight">
                                            {securityDepositAmount > 0 ? (
                                                <div className="font-black font-mono tabular-nums text-blue-600 dark:text-blue-400 text-sm sm:text-base lg:text-lg">
                                                    {formatCurrency(
                                                        securityDepositAmount,
                                                        'PHP',
                                                    )}{' '}
                                                    <span className="text-[9px] sm:text-[10px] font-normal text-slate-500 dark:text-slate-400">
                                                        (1-Mo)
                                                    </span>
                                                </div>
                                            ) : (
                                                <span className="font-bold text-xs sm:text-sm text-slate-800 dark:text-slate-200 truncate">
                                                    {lastCollector}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* CONTAINER 2: Centralized Rental & Payment Ledger with Filters */}
                            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-blue-200/90 dark:border-blue-900/60 ring-1 ring-blue-500/15 dark:ring-blue-400/20 shadow-md shadow-blue-500/5 dark:shadow-blue-950/40 overflow-hidden print:border-none print:shadow-none print:ring-0 transition-all duration-300">
                                {/* Elegant Top Ledger Gradient Beam */}
                                <div className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-500 print:hidden" />

                                <div className="p-4 sm:p-6 space-y-4 bg-gradient-to-b from-blue-50/20 via-white to-white dark:from-blue-950/10 dark:via-slate-900 dark:to-slate-900">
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
                                            Complete chronological audit trail
                                            of all official receipts,
                                            collections, and billing records.
                                        </p>
                                        <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                            Showing {filteredEntries.length} of{' '}
                                            {centralizedEntries.length} Record
                                            {centralizedEntries.length === 1
                                                ? ''
                                                : 's'}
                                        </p>
                                    </div>

                                    {/* Search Input - Full width directly below header */}
                                    <div className="relative w-full print:hidden">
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
                                                onClick={() =>
                                                    setSearchQuery('')
                                                }
                                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer p-0.5"
                                            >
                                                <X className="w-3.5 h-3.5" />
                                            </button>
                                        )}
                                    </div>

                                    {/* Category Tabs + Filter - 1 clean unified row without cut-off */}
                                    <div className="w-full flex items-center gap-1.5 sm:gap-2 print:hidden">
                                        <div className="grid grid-cols-3 flex-1 gap-1 sm:gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setTypeFilter('all')
                                                }
                                                className={`py-1.5 px-1 rounded-lg text-[11px] sm:text-xs font-semibold text-center transition-all cursor-pointer border ${
                                                    typeFilter === 'all'
                                                        ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                                                        : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-700'
                                                }`}
                                            >
                                                All
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setTypeFilter('payment')
                                                }
                                                className={`py-1.5 px-1 rounded-lg text-[11px] sm:text-xs font-semibold text-center transition-all cursor-pointer border ${
                                                    typeFilter === 'payment'
                                                        ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                                                        : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-700'
                                                }`}
                                            >
                                                Receipts
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setTypeFilter('bill')
                                                }
                                                className={`py-1.5 px-1 rounded-lg text-[11px] sm:text-xs font-semibold text-center transition-all cursor-pointer border ${
                                                    typeFilter === 'bill'
                                                        ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                                                        : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-700'
                                                }`}
                                            >
                                                Bills
                                            </button>
                                        </div>

                                        {/* Status Filter & Reset */}
                                        <div className="flex items-center gap-1 shrink-0">
                                            <StatusFilter
                                                value={statusFilter}
                                                onChange={setStatusFilter}
                                                options={statusOptions}
                                                emptyLabel="Status"
                                                className="cursor-pointer shrink-0 text-[11px] sm:text-xs font-semibold px-2 sm:px-3 h-8.5 [&_svg]:w-3.5 [&_svg]:h-3.5 [&_svg]:shrink-0 gap-1"
                                            />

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
                                                    className="h-8.5 px-1.5 text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer shrink-0"
                                                    title="Reset filters"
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
                                                    No ledger records match the
                                                    selected filter criteria.
                                                </p>
                                            </div>
                                        ) : (
                                            filteredEntries.map((item) => {
                                                const hasInstallments = Boolean(
                                                    item.installments &&
                                                    item.installments.length >
                                                        0,
                                                );
                                                const hasAllocations = Boolean(
                                                    item.allocations &&
                                                    item.allocations.length > 1,
                                                );
                                                const isPartialBill =
                                                    item.type === 'bill' &&
                                                    (item.status ===
                                                        'partial' ||
                                                        (item.amountPaid !==
                                                            undefined &&
                                                            item.amountPaid >
                                                                0 &&
                                                            item.amountPaid <
                                                                item.amount));
                                                const canExpand =
                                                    hasInstallments ||
                                                    hasAllocations ||
                                                    isPartialBill;
                                                const isExpanded = Boolean(
                                                    expandedRows[item.id],
                                                );

                                                const isVoided =
                                                    item.status === 'voided';
                                                const cardTheme =
                                                    getLedgerCardTheme(
                                                        item.status,
                                                        item.isAdvance,
                                                    );

                                                return (
                                                    <div
                                                        key={item.id}
                                                        className={`group relative rounded-xl ${cardTheme.border} ${cardTheme.bg} p-3.5 sm:p-4 shadow-xs overflow-hidden space-y-3 transition-all`}
                                                    >
                                                        {/* Corner Status Badge sticking directly to Top-Right Corner */}
                                                        <div className="absolute top-0 right-0 z-10">
                                                            <CornerStatusBadge
                                                                status={
                                                                    item.status
                                                                }
                                                                isAdvance={
                                                                    item.isAdvance
                                                                }
                                                            />
                                                        </div>

                                                        {/* Diagonal VOIDED Stamp Watermark */}
                                                        {isVoided && (
                                                            <div
                                                                aria-hidden="true"
                                                                className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden p-4"
                                                            >
                                                                <div className="transform -rotate-12 select-none border-4 border-dashed border-rose-600 dark:border-rose-500 px-6 py-2 text-center rounded-xl bg-white/95 dark:bg-rose-950/95 shadow-xl ring-2 ring-rose-500/20">
                                                                    <span className="text-3xl sm:text-4xl font-black tracking-widest text-rose-600 dark:text-rose-400 uppercase leading-none block drop-shadow-xs">
                                                                        VOIDED
                                                                    </span>
                                                                    <span className="text-[9px] sm:text-[10px] tracking-widest font-black text-rose-700 dark:text-rose-300 uppercase block mt-1">
                                                                        Cancelled
                                                                        &
                                                                        Reversed
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        )}

                                                        {/* Header: Title and Ref Pill */}
                                                        <div className="relative z-10 pr-28 space-y-1">
                                                            <h4 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base leading-snug break-words">
                                                                {item.title}
                                                            </h4>
                                                            <div className="flex items-center gap-1.5 flex-wrap text-xs text-slate-500 dark:text-slate-400">
                                                                <span className="font-mono font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 text-[11px]">
                                                                    {
                                                                        item.ref_no
                                                                    }
                                                                </span>
                                                                {item.methodOrDue && (
                                                                    <span className="uppercase text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                                                                        ·{' '}
                                                                        {
                                                                            item.methodOrDue
                                                                        }
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>

                                                        {/* Inset Strip: Amount on Left, Date on Right (Matches Screenshot) */}
                                                        <div className="relative z-10 flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-slate-50/90 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 text-xs">
                                                            <div className="flex items-center gap-1.5">
                                                                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                                                                    {item.type ===
                                                                    'payment'
                                                                        ? 'AMOUNT'
                                                                        : 'RENT'}
                                                                </span>
                                                                <span
                                                                    className={`font-black font-mono tabular-nums text-sm sm:text-base ${
                                                                        isVoided
                                                                            ? 'text-slate-400 dark:text-slate-500 line-through'
                                                                            : item.type ===
                                                                                'payment'
                                                                              ? 'text-emerald-600 dark:text-emerald-400'
                                                                              : 'text-slate-900 dark:text-white'
                                                                    }`}
                                                                >
                                                                    {formatCurrency(
                                                                        item.amount,
                                                                        'PHP',
                                                                    )}
                                                                </span>
                                                                <span className="text-slate-400 text-[10px]">
                                                                    {item.type ===
                                                                    'payment'
                                                                        ? ''
                                                                        : '/mo'}
                                                                </span>
                                                            </div>
                                                            <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                                                <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                                                <span>
                                                                    {formatFilipinoDate(
                                                                        item.date,
                                                                    )}
                                                                </span>
                                                            </div>
                                                        </div>

                                                        {/* Description / Note below main transaction info */}
                                                        {item.notes && (
                                                            <div className="relative z-10 text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed px-0.5">
                                                                <span className="font-semibold text-slate-700 dark:text-slate-300 mr-1">
                                                                    Note:
                                                                </span>
                                                                <span>
                                                                    {item.notes}
                                                                </span>
                                                            </div>
                                                        )}

                                                        {/* Card Actions: Expand Button & Full-Width 2-Column Buttons */}
                                                        {(canExpand ||
                                                            item.rawPayment) && (
                                                            <div className="relative z-10 pt-2 mt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
                                                                {canExpand && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            toggleRow(
                                                                                item.id,
                                                                            )
                                                                        }
                                                                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer"
                                                                    >
                                                                        <ChevronDown
                                                                            className={`w-3.5 h-3.5 transition-transform duration-200 ${
                                                                                isExpanded
                                                                                    ? 'rotate-180'
                                                                                    : ''
                                                                            }`}
                                                                        />
                                                                        <span>
                                                                            {item.type ===
                                                                            'bill'
                                                                                ? `${item.installments?.length || 0} Installment${(item.installments?.length ?? 0) === 1 ? '' : 's'}`
                                                                                : `${item.allocations?.length || 0} Allocations`}
                                                                        </span>
                                                                    </button>
                                                                )}

                                                                {item.rawPayment && (
                                                                    <div className="grid grid-cols-2 gap-2 w-full">
                                                                        <button
                                                                            type="button"
                                                                            onClick={() =>
                                                                                setSelectedReceiptPayment(
                                                                                    item.rawPayment!,
                                                                                )
                                                                            }
                                                                            className={`w-full justify-center inline-flex items-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 hover:bg-blue-600 hover:text-white hover:border-blue-600 dark:hover:bg-blue-600 dark:hover:text-white active:scale-[0.98] transition-all cursor-pointer shadow-2xs ${
                                                                                item.status ===
                                                                                'voided'
                                                                                    ? 'col-span-2'
                                                                                    : ''
                                                                            }`}
                                                                        >
                                                                            <Eye className="w-3.5 h-3.5" />
                                                                            <span>
                                                                                View
                                                                                OR
                                                                            </span>
                                                                        </button>
                                                                        {item.status !==
                                                                            'voided' && (
                                                                            <button
                                                                                type="button"
                                                                                onClick={() =>
                                                                                    setPaymentToVoid(
                                                                                        item.rawPayment!,
                                                                                    )
                                                                                }
                                                                                className="w-full justify-center inline-flex items-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold text-rose-700 dark:text-rose-300 bg-rose-50/70 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 hover:bg-rose-600 hover:text-white hover:border-rose-600 dark:hover:bg-rose-600 dark:hover:text-white active:scale-[0.98] transition-all cursor-pointer shadow-2xs"
                                                                                title="Void / Cancel Payment"
                                                                            >
                                                                                <Trash2 className="w-3.5 h-3.5" />
                                                                                <span>
                                                                                    Void
                                                                                </span>
                                                                            </button>
                                                                        )}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}

                                                        {/* Accordion Expandable Content (Mobile) */}
                                                        {canExpand &&
                                                            isExpanded && (
                                                                <div className="mt-3 p-3 rounded-xl bg-slate-50/90 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 space-y-2.5 animate-in fade-in duration-150">
                                                                    {item.type ===
                                                                    'bill' ? (
                                                                        <>
                                                                            <div className="flex items-center justify-between text-[11px] pb-2 border-b border-slate-200/60 dark:border-slate-800">
                                                                                <span className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                                                                                    <Receipt className="w-3.5 h-3.5 text-blue-500" />
                                                                                    Bill
                                                                                    Installments
                                                                                </span>
                                                                                <span className="font-mono text-slate-500 dark:text-slate-400">
                                                                                    Paid:{' '}
                                                                                    <strong className="text-emerald-600 dark:text-emerald-400">
                                                                                        ₱
                                                                                        {(
                                                                                            item.amountPaid ||
                                                                                            0
                                                                                        ).toFixed(
                                                                                            2,
                                                                                        )}
                                                                                    </strong>{' '}
                                                                                    /
                                                                                    ₱
                                                                                    {item.amount.toFixed(
                                                                                        2,
                                                                                    )}
                                                                                </span>
                                                                            </div>

                                                                            {item.installments &&
                                                                            item
                                                                                .installments
                                                                                .length >
                                                                                0 ? (
                                                                                <div className="space-y-1.5">
                                                                                    {item.installments.map(
                                                                                        (
                                                                                            inst,
                                                                                            idx,
                                                                                        ) => {
                                                                                            const isInstVoided =
                                                                                                inst.status ===
                                                                                                'voided';
                                                                                            return (
                                                                                                <div
                                                                                                    key={
                                                                                                        inst.id ||
                                                                                                        idx
                                                                                                    }
                                                                                                    className={`p-2 rounded-lg border flex items-center justify-between text-xs transition-colors ${
                                                                                                        isInstVoided
                                                                                                            ? 'bg-rose-50/40 dark:bg-rose-950/20 border-rose-200/60 dark:border-rose-900/40'
                                                                                                            : 'bg-white dark:bg-slate-900 border-slate-200/60 dark:border-slate-800'
                                                                                                    }`}
                                                                                                >
                                                                                                    <div className="min-w-0 pr-2">
                                                                                                        <div className="flex items-center gap-1.5 flex-wrap">
                                                                                                            <p className="font-mono font-semibold text-slate-800 dark:text-slate-200 truncate">
                                                                                                                {inst.or_number
                                                                                                                    ? inst.or_number.startsWith(
                                                                                                                          '#',
                                                                                                                      )
                                                                                                                        ? inst.or_number
                                                                                                                        : `#${inst.or_number}`
                                                                                                                    : `#${inst.id}`}
                                                                                                            </p>
                                                                                                            {isInstVoided && (
                                                                                                                <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold uppercase bg-rose-100 text-rose-700 dark:bg-rose-950/80 dark:text-rose-300 border border-rose-300 dark:border-rose-800">
                                                                                                                    VOID
                                                                                                                </span>
                                                                                                            )}
                                                                                                        </div>
                                                                                                        <p className="text-[10px] text-slate-500">
                                                                                                            {inst.date
                                                                                                                ? formatFilipinoDate(
                                                                                                                      inst.date,
                                                                                                                  )
                                                                                                                : 'Paid'}{' '}
                                                                                                            ·{' '}
                                                                                                            <span className="uppercase">
                                                                                                                {
                                                                                                                    inst.method
                                                                                                                }
                                                                                                            </span>
                                                                                                        </p>
                                                                                                    </div>
                                                                                                    <div className="flex items-center gap-1.5 shrink-0">
                                                                                                        <span
                                                                                                            className={`font-bold font-mono ${
                                                                                                                isInstVoided
                                                                                                                    ? 'text-slate-400 dark:text-slate-500 line-through'
                                                                                                                    : 'text-emerald-600 dark:text-emerald-400'
                                                                                                            }`}
                                                                                                        >
                                                                                                            ₱
                                                                                                            {inst.amount.toFixed(
                                                                                                                2,
                                                                                                            )}
                                                                                                        </span>
                                                                                                        <button
                                                                                                            type="button"
                                                                                                            onClick={() =>
                                                                                                                setSelectedReceiptPayment(
                                                                                                                    inst.rawPayment,
                                                                                                                )
                                                                                                            }
                                                                                                            className="p-1.5 rounded-md text-blue-600 dark:text-blue-400 hover:bg-blue-600 hover:text-white dark:hover:bg-blue-600 dark:hover:text-white transition-colors cursor-pointer"
                                                                                                            title="View Official Receipt"
                                                                                                        >
                                                                                                            <Eye className="w-3.5 h-3.5" />
                                                                                                        </button>
                                                                                                        {!isInstVoided && (
                                                                                                            <button
                                                                                                                type="button"
                                                                                                                onClick={() =>
                                                                                                                    setPaymentToVoid(
                                                                                                                        inst.rawPayment,
                                                                                                                    )
                                                                                                                }
                                                                                                                className="p-1.5 rounded-md text-rose-600 dark:text-rose-400 hover:bg-rose-600 hover:text-white dark:hover:bg-rose-600 dark:hover:text-white transition-colors cursor-pointer"
                                                                                                                title="Void / Cancel Payment"
                                                                                                            >
                                                                                                                <Trash2 className="w-3.5 h-3.5" />
                                                                                                            </button>
                                                                                                        )}
                                                                                                    </div>
                                                                                                </div>
                                                                                            );
                                                                                        },
                                                                                    )}
                                                                                </div>
                                                                            ) : (
                                                                                <p className="text-[11px] text-slate-500 italic">
                                                                                    No
                                                                                    recorded
                                                                                    installments
                                                                                    yet.
                                                                                </p>
                                                                            )}

                                                                            {item.remainingBalance !==
                                                                                undefined &&
                                                                                item.remainingBalance >
                                                                                    0 && (
                                                                                    <div className="pt-1.5 flex items-center justify-between text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                                                                                        <span>
                                                                                            Remaining
                                                                                            Balance:
                                                                                        </span>
                                                                                        <span className="font-mono">
                                                                                            ₱
                                                                                            {item.remainingBalance.toFixed(
                                                                                                2,
                                                                                            )}
                                                                                        </span>
                                                                                    </div>
                                                                                )}
                                                                        </>
                                                                    ) : (
                                                                        <>
                                                                            <div className="text-[11px] font-bold text-slate-700 dark:text-slate-300 pb-1.5 border-b border-slate-200/60 dark:border-slate-800 flex items-center gap-1">
                                                                                <Layers className="w-3.5 h-3.5 text-blue-500" />
                                                                                Billing
                                                                                Month
                                                                                Allocations
                                                                            </div>
                                                                            <div className="space-y-1.5">
                                                                                {item.allocations?.map(
                                                                                    (
                                                                                        alloc,
                                                                                        idx,
                                                                                    ) => (
                                                                                        <div
                                                                                            key={
                                                                                                idx
                                                                                            }
                                                                                            className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 flex items-center justify-between text-xs"
                                                                                        >
                                                                                            <span className="font-medium text-slate-700 dark:text-slate-300">
                                                                                                {
                                                                                                    alloc.label
                                                                                                }
                                                                                            </span>
                                                                                            <span className="font-bold font-mono text-slate-900 dark:text-white">
                                                                                                ₱
                                                                                                {alloc.amount.toFixed(
                                                                                                    2,
                                                                                                )}
                                                                                            </span>
                                                                                        </div>
                                                                                    ),
                                                                                )}
                                                                            </div>
                                                                        </>
                                                                    )}
                                                                </div>
                                                            )}
                                                    </div>
                                                );
                                            })
                                        )}
                                    </div>

                                    {/* 2. Desktop Structured Table (Visible on lg+ screens & Print) */}
                                    <div className="hidden lg:block print:block rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/40 dark:bg-slate-950/40 overflow-x-auto">
                                        <table className="w-full text-left text-xs sm:text-sm min-w-[750px]">
                                            <thead className="bg-slate-200/70 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800 font-bold text-[10px] sm:text-[11px] uppercase tracking-wider">
                                                <tr>
                                                    <th
                                                        scope="col"
                                                        className="py-2.5 px-3 w-[13%] text-left"
                                                    >
                                                        Date
                                                    </th>
                                                    <th
                                                        scope="col"
                                                        className="py-2.5 px-3 w-[16%]"
                                                    >
                                                        OR # / Ref
                                                    </th>
                                                    <th
                                                        scope="col"
                                                        className="py-2.5 px-3 w-[32%]"
                                                    >
                                                        Activity & Coverage
                                                        Details
                                                    </th>
                                                    <th
                                                        scope="col"
                                                        className="py-2.5 px-3 w-[14%]"
                                                    >
                                                        Method
                                                    </th>
                                                    <th
                                                        scope="col"
                                                        className="py-2.5 px-3 w-[12%] text-right"
                                                    >
                                                        Amount
                                                    </th>
                                                    <th
                                                        scope="col"
                                                        className="py-2.5 px-3 w-[13%] text-center"
                                                    >
                                                        Status
                                                    </th>
                                                    <th
                                                        scope="col"
                                                        className="py-2.5 px-3 w-[10%] text-center print:hidden"
                                                    >
                                                        Action
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80 text-slate-800 dark:text-slate-200">
                                                {filteredEntries.length ===
                                                0 ? (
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
                                                                    No ledger
                                                                    records
                                                                    match the
                                                                    selected
                                                                    filter
                                                                    criteria.
                                                                </span>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    filteredEntries.map(
                                                        (item) => {
                                                            const hasInstallments =
                                                                Boolean(
                                                                    item.installments &&
                                                                    item
                                                                        .installments
                                                                        .length >
                                                                        0,
                                                                );
                                                            const hasAllocations =
                                                                Boolean(
                                                                    item.allocations &&
                                                                    item
                                                                        .allocations
                                                                        .length >
                                                                        1,
                                                                );
                                                            const isPartialBill =
                                                                item.type ===
                                                                    'bill' &&
                                                                (item.status ===
                                                                    'partial' ||
                                                                    (item.amountPaid !==
                                                                        undefined &&
                                                                        item.amountPaid >
                                                                            0 &&
                                                                        item.amountPaid <
                                                                            item.amount));
                                                            const canExpand =
                                                                hasInstallments ||
                                                                hasAllocations ||
                                                                isPartialBill;
                                                            const isExpanded =
                                                                Boolean(
                                                                    expandedRows[
                                                                        item.id
                                                                    ],
                                                                );

                                                            return (
                                                                <>
                                                                    <tr
                                                                        key={
                                                                            item.id
                                                                        }
                                                                        className={`transition-colors ${
                                                                            item.status ===
                                                                            'voided'
                                                                                ? 'bg-rose-50/50 dark:bg-rose-950/20 hover:bg-rose-100/40 dark:hover:bg-rose-950/30'
                                                                                : item.isAdvance
                                                                                  ? 'bg-indigo-50/40 dark:bg-indigo-950/20 hover:bg-indigo-50/70 dark:hover:bg-indigo-950/40'
                                                                                  : isExpanded
                                                                                    ? 'bg-slate-100/80 dark:bg-slate-800/60'
                                                                                    : 'hover:bg-slate-200/40 dark:hover:bg-slate-800/50'
                                                                        }`}
                                                                    >
                                                                        <td className="py-2.5 px-3 text-left font-medium text-slate-900 dark:text-slate-100 text-xs whitespace-nowrap">
                                                                            <div className="flex items-center gap-1.5">
                                                                                <span>
                                                                                    {formatFilipinoDate(
                                                                                        item.date,
                                                                                    )}
                                                                                </span>
                                                                                {canExpand && (
                                                                                    <button
                                                                                        type="button"
                                                                                        onClick={() =>
                                                                                            toggleRow(
                                                                                                item.id,
                                                                                            )
                                                                                        }
                                                                                        className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                                                                                        title={
                                                                                            isExpanded
                                                                                                ? 'Collapse details'
                                                                                                : 'Expand installments'
                                                                                        }
                                                                                    >
                                                                                        <ChevronDown
                                                                                            className={`w-3.5 h-3.5 transition-transform duration-200 ${
                                                                                                isExpanded
                                                                                                    ? 'rotate-180 text-blue-600 dark:text-blue-400'
                                                                                                    : ''
                                                                                            }`}
                                                                                        />
                                                                                    </button>
                                                                                )}
                                                                            </div>
                                                                        </td>
                                                                        <td className="py-2.5 px-3">
                                                                            <span className="font-mono text-[10px] sm:text-[11px] px-1.5 py-0.5 rounded-md bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold border border-slate-300/60 dark:border-slate-700 break-all inline-block">
                                                                                {
                                                                                    item.ref_no
                                                                                }
                                                                            </span>
                                                                        </td>
                                                                        <td className="py-2.5 px-3">
                                                                            <div className="flex flex-col gap-0.5 min-w-0">
                                                                                <div className="flex items-center gap-1.5 flex-wrap">
                                                                                    <span className="capitalize font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 whitespace-normal break-words leading-tight">
                                                                                        {item.isAdvance && (
                                                                                            <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                                                                                        )}
                                                                                        {
                                                                                            item.title
                                                                                        }
                                                                                    </span>

                                                                                    {/* Inline Badge Toggle for Installments */}
                                                                                    {canExpand && (
                                                                                        <button
                                                                                            type="button"
                                                                                            onClick={() =>
                                                                                                toggleRow(
                                                                                                    item.id,
                                                                                                )
                                                                                            }
                                                                                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border transition-all cursor-pointer ${
                                                                                                isExpanded
                                                                                                    ? 'bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300 border-blue-300 dark:border-blue-700'
                                                                                                    : 'bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/60 text-slate-700 dark:text-slate-300 border-slate-300/80 dark:border-slate-700 hover:border-blue-300'
                                                                                            }`}
                                                                                        >
                                                                                            <ChevronDown
                                                                                                className={`w-3 h-3 transition-transform duration-200 ${
                                                                                                    isExpanded
                                                                                                        ? 'rotate-180'
                                                                                                        : ''
                                                                                                }`}
                                                                                            />
                                                                                            <span>
                                                                                                {item.type ===
                                                                                                'bill'
                                                                                                    ? `${item.installments?.length || 0} Installment${(item.installments?.length ?? 0) === 1 ? '' : 's'}`
                                                                                                    : `${item.allocations?.length || 0} Allocations`}
                                                                                            </span>
                                                                                        </button>
                                                                                    )}
                                                                                </div>

                                                                                {item.notes && (
                                                                                    <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium whitespace-normal break-words leading-snug">
                                                                                        {
                                                                                            item.notes
                                                                                        }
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
                                                                        <td
                                                                            className={`py-2.5 px-3 text-right font-bold whitespace-nowrap text-xs sm:text-sm font-mono tabular-nums ${
                                                                                item.status ===
                                                                                'voided'
                                                                                    ? 'text-slate-400 dark:text-slate-500 line-through'
                                                                                    : 'text-slate-900 dark:text-white'
                                                                            }`}
                                                                        >
                                                                            {formatCurrency(
                                                                                item.amount,
                                                                                'PHP',
                                                                            )}
                                                                        </td>
                                                                        <td className="py-2.5 px-3 text-center whitespace-nowrap">
                                                                            <StatusBadge
                                                                                status={
                                                                                    item.status
                                                                                }
                                                                                isAdvance={
                                                                                    item.isAdvance
                                                                                }
                                                                            />
                                                                        </td>
                                                                        <td className="py-2.5 px-3 text-center print:hidden whitespace-nowrap">
                                                                            <div className="inline-flex items-center gap-1.5 justify-center">
                                                                                {item.rawPayment && (
                                                                                    <Button
                                                                                        variant="outline"
                                                                                        size="sm"
                                                                                        onClick={() =>
                                                                                            setSelectedReceiptPayment(
                                                                                                item.rawPayment!,
                                                                                            )
                                                                                        }
                                                                                        className="h-6 sm:h-7 px-2 text-[11px] sm:text-xs text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-700 bg-blue-50/70 dark:bg-blue-950/40 hover:bg-blue-600 hover:text-white hover:border-blue-600 dark:hover:bg-blue-600 dark:hover:text-white dark:hover:border-blue-600 inline-flex items-center gap-1 cursor-pointer font-semibold rounded-lg shadow-2xs transition-colors"
                                                                                    >
                                                                                        <Eye className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                                                                                        <span>
                                                                                            View
                                                                                            OR
                                                                                        </span>
                                                                                    </Button>
                                                                                )}

                                                                                {item.rawPayment &&
                                                                                    item.status !==
                                                                                        'voided' && (
                                                                                        <Button
                                                                                            variant="outline"
                                                                                            size="sm"
                                                                                            onClick={() =>
                                                                                                setPaymentToVoid(
                                                                                                    item.rawPayment!,
                                                                                                )
                                                                                            }
                                                                                            className="h-6 sm:h-7 px-2 text-[11px] sm:text-xs text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-700 bg-rose-50/70 dark:bg-rose-950/40 hover:bg-rose-600 hover:text-white hover:border-rose-600 dark:hover:bg-rose-600 dark:hover:text-white dark:hover:border-rose-600 inline-flex items-center gap-1 cursor-pointer font-semibold rounded-lg shadow-2xs transition-colors"
                                                                                            title="Void / Cancel Payment"
                                                                                        >
                                                                                            <Trash2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                                                                                            <span>
                                                                                                Void
                                                                                            </span>
                                                                                        </Button>
                                                                                    )}

                                                                                {canExpand && (
                                                                                    <Button
                                                                                        variant="ghost"
                                                                                        size="sm"
                                                                                        onClick={() =>
                                                                                            toggleRow(
                                                                                                item.id,
                                                                                            )
                                                                                        }
                                                                                        className="h-6 sm:h-7 px-1.5 text-[11px] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                                                                                        title={
                                                                                            isExpanded
                                                                                                ? 'Collapse details'
                                                                                                : 'Expand installments'
                                                                                        }
                                                                                    >
                                                                                        <ChevronDown
                                                                                            className={`w-3.5 h-3.5 transition-transform duration-200 ${
                                                                                                isExpanded
                                                                                                    ? 'rotate-180 text-blue-600'
                                                                                                    : ''
                                                                                            }`}
                                                                                        />
                                                                                    </Button>
                                                                                )}

                                                                                {!item.rawPayment &&
                                                                                    !canExpand && (
                                                                                        <span className="text-slate-400 text-xs">
                                                                                            —
                                                                                        </span>
                                                                                    )}
                                                                            </div>
                                                                        </td>
                                                                    </tr>

                                                                    {/* Accordion Expandable Sub-Row (Desktop) */}
                                                                    {canExpand &&
                                                                        isExpanded && (
                                                                            <tr
                                                                                key={`${item.id}-sub`}
                                                                                className="bg-slate-50/90 dark:bg-slate-900/90 border-b border-slate-200/90 dark:border-slate-800 animate-in fade-in duration-150"
                                                                            >
                                                                                <td
                                                                                    colSpan={
                                                                                        7
                                                                                    }
                                                                                    className="py-3 px-6"
                                                                                >
                                                                                    <div className="rounded-xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0B0D14] p-4 shadow-2xs space-y-3">
                                                                                        {item.type ===
                                                                                        'bill' ? (
                                                                                            <>
                                                                                                <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                                                                                                    <div className="flex items-center gap-2">
                                                                                                        <div className="p-1 bg-blue-50 dark:bg-blue-950/60 rounded-md text-blue-600 dark:text-blue-400 border border-blue-200/60 dark:border-blue-800">
                                                                                                            <Receipt className="w-3.5 h-3.5" />
                                                                                                        </div>
                                                                                                        <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                                                                                                            Recorded
                                                                                                            Installments
                                                                                                            &
                                                                                                            Receipts
                                                                                                            (
                                                                                                            {item
                                                                                                                .installments
                                                                                                                ?.length ||
                                                                                                                0}

                                                                                                            )
                                                                                                        </h5>
                                                                                                    </div>
                                                                                                    <div className="flex items-center gap-3 text-xs font-mono">
                                                                                                        <span className="text-slate-500">
                                                                                                            Billed:{' '}
                                                                                                            <strong>
                                                                                                                ₱
                                                                                                                {item.amount.toFixed(
                                                                                                                    2,
                                                                                                                )}
                                                                                                            </strong>
                                                                                                        </span>
                                                                                                        <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                                                                                                            Paid:
                                                                                                            ₱
                                                                                                            {(
                                                                                                                item.amountPaid ||
                                                                                                                0
                                                                                                            ).toFixed(
                                                                                                                2,
                                                                                                            )}
                                                                                                        </span>
                                                                                                        <span className="text-amber-600 dark:text-amber-400 font-bold">
                                                                                                            Unpaid
                                                                                                            Balance:
                                                                                                            ₱
                                                                                                            {(
                                                                                                                item.remainingBalance ??
                                                                                                                0
                                                                                                            ).toFixed(
                                                                                                                2,
                                                                                                            )}
                                                                                                        </span>
                                                                                                    </div>
                                                                                                </div>

                                                                                                {item.installments &&
                                                                                                item
                                                                                                    .installments
                                                                                                    .length >
                                                                                                    0 ? (
                                                                                                    <div className="overflow-x-auto">
                                                                                                        <table className="w-full text-xs">
                                                                                                            <thead>
                                                                                                                <tr className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800">
                                                                                                                    <th
                                                                                                                        scope="col"
                                                                                                                        className="py-1.5 px-3"
                                                                                                                    >
                                                                                                                        Installment
                                                                                                                        Date
                                                                                                                    </th>
                                                                                                                    <th
                                                                                                                        scope="col"
                                                                                                                        className="py-1.5 px-3"
                                                                                                                    >
                                                                                                                        Official
                                                                                                                        Receipt
                                                                                                                        (OR
                                                                                                                        #)
                                                                                                                    </th>
                                                                                                                    <th
                                                                                                                        scope="col"
                                                                                                                        className="py-1.5 px-3"
                                                                                                                    >
                                                                                                                        Payment
                                                                                                                        Method
                                                                                                                    </th>
                                                                                                                    <th
                                                                                                                        scope="col"
                                                                                                                        className="py-1.5 px-3 text-right"
                                                                                                                    >
                                                                                                                        Amount
                                                                                                                        Applied
                                                                                                                    </th>
                                                                                                                    <th
                                                                                                                        scope="col"
                                                                                                                        className="py-1.5 px-3 text-center"
                                                                                                                    >
                                                                                                                        Status
                                                                                                                    </th>
                                                                                                                    <th
                                                                                                                        scope="col"
                                                                                                                        className="py-1.5 px-3 text-right"
                                                                                                                    >
                                                                                                                        Action
                                                                                                                    </th>
                                                                                                                </tr>
                                                                                                            </thead>
                                                                                                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                                                                                                                {item.installments.map(
                                                                                                                    (
                                                                                                                        inst,
                                                                                                                        i,
                                                                                                                    ) => (
                                                                                                                        <tr
                                                                                                                            key={
                                                                                                                                inst.id ||
                                                                                                                                i
                                                                                                                            }
                                                                                                                            className="hover:bg-slate-50 dark:hover:bg-slate-800/40"
                                                                                                                        >
                                                                                                                            <td className="py-2 px-3 text-slate-700 dark:text-slate-300">
                                                                                                                                {inst.date
                                                                                                                                    ? formatFilipinoDate(
                                                                                                                                          inst.date,
                                                                                                                                      )
                                                                                                                                    : '—'}
                                                                                                                            </td>
                                                                                                                            <td className="py-2 px-3 font-mono font-semibold text-slate-900 dark:text-white">
                                                                                                                                {inst.or_number
                                                                                                                                    ? inst.or_number.startsWith(
                                                                                                                                          '#',
                                                                                                                                      )
                                                                                                                                        ? inst.or_number
                                                                                                                                        : `#${inst.or_number}`
                                                                                                                                    : `#${inst.id}`}
                                                                                                                            </td>
                                                                                                                            <td className="py-2 px-3 uppercase text-slate-600 dark:text-slate-400">
                                                                                                                                {
                                                                                                                                    inst.method
                                                                                                                                }
                                                                                                                            </td>
                                                                                                                            <td className="py-2 px-3 text-right font-bold font-mono text-emerald-600 dark:text-emerald-400">
                                                                                                                                ₱
                                                                                                                                {inst.amount.toFixed(
                                                                                                                                    2,
                                                                                                                                )}
                                                                                                                            </td>
                                                                                                                            <td className="py-2 px-3 text-center">
                                                                                                                                <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                                                                                                                                    {
                                                                                                                                        inst.status
                                                                                                                                    }
                                                                                                                                </span>
                                                                                                                            </td>
                                                                                                                            <td className="py-2 px-3 text-right">
                                                                                                                                <div className="flex items-center justify-end gap-1.5">
                                                                                                                                    <Button
                                                                                                                                        variant="outline"
                                                                                                                                        size="sm"
                                                                                                                                        onClick={() =>
                                                                                                                                            setSelectedReceiptPayment(
                                                                                                                                                inst.rawPayment,
                                                                                                                                            )
                                                                                                                                        }
                                                                                                                                        className="h-6 px-2 text-[11px] font-semibold text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-800 bg-blue-50/70 dark:bg-blue-950/40 hover:bg-blue-600 hover:text-white hover:border-blue-600 dark:hover:bg-blue-600 dark:hover:text-white cursor-pointer"
                                                                                                                                    >
                                                                                                                                        <Eye className="w-3 h-3 mr-1" />
                                                                                                                                        View
                                                                                                                                        OR
                                                                                                                                    </Button>
                                                                                                                                    {inst.status !==
                                                                                                                                        'voided' && (
                                                                                                                                        <Button
                                                                                                                                            variant="outline"
                                                                                                                                            size="sm"
                                                                                                                                            onClick={() =>
                                                                                                                                                setPaymentToVoid(
                                                                                                                                                    inst.rawPayment,
                                                                                                                                                )
                                                                                                                                            }
                                                                                                                                            className="h-6 px-2 text-[11px] font-semibold text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/40 hover:bg-rose-600 hover:text-white hover:border-rose-600 dark:hover:bg-rose-600 dark:hover:text-white cursor-pointer"
                                                                                                                                            title="Void / Cancel Payment"
                                                                                                                                        >
                                                                                                                                            <Trash2 className="w-3 h-3 mr-1" />
                                                                                                                                            Void
                                                                                                                                        </Button>
                                                                                                                                    )}
                                                                                                                                </div>
                                                                                                                            </td>
                                                                                                                        </tr>
                                                                                                                    ),
                                                                                                                )}
                                                                                                            </tbody>
                                                                                                        </table>
                                                                                                    </div>
                                                                                                ) : (
                                                                                                    <p className="text-xs text-slate-500 italic py-2">
                                                                                                        No
                                                                                                        installment
                                                                                                        payments
                                                                                                        recorded
                                                                                                        yet
                                                                                                        for
                                                                                                        this
                                                                                                        billing
                                                                                                        month.
                                                                                                    </p>
                                                                                                )}

                                                                                                {item.remainingBalance !==
                                                                                                    undefined &&
                                                                                                    item.remainingBalance >
                                                                                                        0 && (
                                                                                                        <div className="p-2.5 rounded-lg bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 flex items-center justify-between text-xs text-amber-800 dark:text-amber-300">
                                                                                                            <span className="flex items-center gap-1.5 font-medium">
                                                                                                                <Clock className="w-3.5 h-3.5 text-amber-600" />
                                                                                                                Partial
                                                                                                                Payment:
                                                                                                                This
                                                                                                                bill
                                                                                                                has
                                                                                                                an
                                                                                                                unpaid
                                                                                                                remaining
                                                                                                                balance.
                                                                                                            </span>
                                                                                                            <span className="font-mono font-bold">
                                                                                                                ₱
                                                                                                                {item.remainingBalance.toFixed(
                                                                                                                    2,
                                                                                                                )}{' '}
                                                                                                                to
                                                                                                                be
                                                                                                                collected
                                                                                                            </span>
                                                                                                        </div>
                                                                                                    )}
                                                                                            </>
                                                                                        ) : (
                                                                                            <>
                                                                                                <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                                                                                                    <div className="flex items-center gap-2">
                                                                                                        <div className="p-1 bg-indigo-50 dark:bg-indigo-950/60 rounded-md text-indigo-600 dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-800">
                                                                                                            <Layers className="w-3.5 h-3.5" />
                                                                                                        </div>
                                                                                                        <h5 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                                                                                                            Billing
                                                                                                            Month
                                                                                                            Allocations
                                                                                                            (
                                                                                                            {item
                                                                                                                .allocations
                                                                                                                ?.length ||
                                                                                                                0}

                                                                                                            )
                                                                                                        </h5>
                                                                                                    </div>
                                                                                                    <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">
                                                                                                        Total:
                                                                                                        ₱
                                                                                                        {item.amount.toFixed(
                                                                                                            2,
                                                                                                        )}
                                                                                                    </span>
                                                                                                </div>

                                                                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                                                                    {item.allocations?.map(
                                                                                                        (
                                                                                                            alloc,
                                                                                                            i,
                                                                                                        ) => (
                                                                                                            <div
                                                                                                                key={
                                                                                                                    i
                                                                                                                }
                                                                                                                className="p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/60 flex items-center justify-between text-xs"
                                                                                                            >
                                                                                                                <span className="font-semibold text-slate-700 dark:text-slate-300">
                                                                                                                    {
                                                                                                                        alloc.label
                                                                                                                    }
                                                                                                                </span>
                                                                                                                <span className="font-mono font-bold text-slate-900 dark:text-white">
                                                                                                                    ₱
                                                                                                                    {alloc.amount.toFixed(
                                                                                                                        2,
                                                                                                                    )}
                                                                                                                </span>
                                                                                                            </div>
                                                                                                        ),
                                                                                                    )}
                                                                                                </div>
                                                                                            </>
                                                                                        )}
                                                                                    </div>
                                                                                </td>
                                                                            </tr>
                                                                        )}
                                                                </>
                                                            );
                                                        },
                                                    )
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
                                            Official landscape municipal
                                            accounting document for physical
                                            archiving and printing.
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
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Global & Print Isolation Styles */}
            <style>{`
                @media print {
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
                    className="w-[calc(100vw-1.5rem)] max-w-[360px] sm:max-w-[400px] max-h-[96vh] overflow-hidden bg-white text-gray-900 p-0 flex flex-col border border-emerald-300 dark:border-emerald-700/80 shadow-2xl rounded-2xl"
                >
                    <DialogHeader className="sr-only">
                        <DialogTitle>Official Receipt Preview</DialogTitle>
                        <DialogDescription>
                            Official receipt preview, print, and image download
                            actions
                        </DialogDescription>
                    </DialogHeader>

                    {/* Header Banner */}
                    <div className="relative px-3.5 sm:px-4 py-2 sm:py-2.5 bg-gradient-to-r from-emerald-600 via-emerald-700 to-teal-700 text-white shadow-xs shrink-0">
                        <div className="flex items-center justify-between gap-2.5">
                            <div className="flex items-center gap-2.5 min-w-0">
                                <div className="w-8 h-8 rounded-lg bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-white shrink-0 shadow-xs">
                                    <Receipt className="w-4 h-4 text-emerald-100" />
                                </div>
                                <div className="min-w-0">
                                    <div className="flex items-center gap-1.5">
                                        <h3 className="text-xs sm:text-sm font-bold text-white tracking-tight leading-tight truncate">
                                            Official Receipt
                                        </h3>
                                        <span className="inline-flex items-center px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-white/20 text-white border border-white/25 shrink-0">
                                            Form 51
                                        </span>
                                    </div>
                                    <p className="text-[11px] text-emerald-100 truncate font-medium leading-tight">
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
                                className="w-7 h-7 rounded-lg text-white/80 hover:text-white hover:bg-white/20 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                                title="Close receipt preview"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    {/* Modal Body with Official Receipt Preview */}
                    <div className="flex-1 overflow-y-auto overflow-x-auto p-1.5 sm:p-2 flex justify-center items-center bg-gradient-to-b from-slate-100/90 via-emerald-50/40 to-slate-100/90 dark:from-slate-900/40 select-none w-full min-h-0">
                        {selectedReceiptPayment && (
                            <div className="relative shadow-lg rounded-sm border border-slate-300/80 bg-white transition-all max-w-full shrink-0">
                                <div className="p-0.5 sm:p-1 bg-white rounded-xs overflow-x-auto">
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
                                        isVoided={Boolean(
                                            selectedReceiptPayment.is_voided ||
                                            selectedReceiptPayment.status ===
                                                'voided' ||
                                            selectedReceiptPayment.voided_at ||
                                            selectedReceiptPayment.or_number
                                                ?.toUpperCase()
                                                .includes('VOID'),
                                        )}
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Modal Footer */}
                    <div className="px-3 sm:px-4 py-1.5 sm:py-2 bg-white border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shrink-0">
                        <div className="text-[11px] text-slate-600 hidden sm:flex items-center gap-1 font-medium">
                            <Receipt className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Accountable Form 51</span>
                        </div>
                        <div className="flex items-center gap-1.5 w-full sm:w-auto sm:ml-auto">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setSelectedReceiptPayment(null)}
                                className="h-7 px-2.5 sm:px-3 text-xs font-semibold border-slate-300 text-slate-700 hover:bg-slate-100 cursor-pointer flex-1 sm:flex-initial"
                            >
                                Close
                            </Button>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button
                                        type="button"
                                        disabled={isDownloadingImage}
                                        className="h-7 px-2 sm:px-3 text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white shadow-xs flex items-center justify-center gap-1 cursor-pointer flex-1 sm:flex-initial"
                                        title="Download official receipt image (PNG or JPG)"
                                    >
                                        <Download className="w-3 h-3 text-white shrink-0" />
                                        <span className="truncate">
                                            {isDownloadingImage ? (
                                                'Saving...'
                                            ) : (
                                                <>
                                                    <span>Download</span>
                                                    <span className="hidden sm:inline">
                                                        {' '}
                                                        Image
                                                    </span>
                                                </>
                                            )}
                                        </span>
                                        <ChevronDown className="w-3 h-3 text-white opacity-80 shrink-0" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent
                                    align="end"
                                    className="w-48 z-50 bg-white text-slate-800 shadow-md"
                                >
                                    <DropdownMenuItem
                                        onClick={() =>
                                            handleDownloadReceiptImage('png')
                                        }
                                        className="cursor-pointer text-xs flex items-center gap-2.5 px-3 py-2 hover:bg-emerald-50 hover:text-emerald-800"
                                    >
                                        <span className="font-bold text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded">
                                            PNG
                                        </span>
                                        <div className="flex flex-col">
                                            <span className="font-medium">
                                                Download as PNG
                                            </span>
                                            <span className="text-[10px] text-slate-500">
                                                Crisp high-resolution
                                            </span>
                                        </div>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                        onClick={() =>
                                            handleDownloadReceiptImage('jpeg')
                                        }
                                        className="cursor-pointer text-xs flex items-center gap-2.5 px-3 py-2 hover:bg-emerald-50 hover:text-emerald-800"
                                    >
                                        <span className="font-bold text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded">
                                            JPG
                                        </span>
                                        <div className="flex flex-col">
                                            <span className="font-medium">
                                                Download as JPG
                                            </span>
                                            <span className="text-[10px] text-slate-500">
                                                Standard image format
                                            </span>
                                        </div>
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Void Payment Modal */}
            {paymentToVoid && (
                <VoidPaymentModal
                    isOpen={!!paymentToVoid}
                    onClose={() => setPaymentToVoid(null)}
                    paymentId={paymentToVoid.id}
                    orNumber={paymentToVoid.or_number}
                    amount={paymentToVoid.amount}
                    vendorName={vendorDisplayName}
                    onSuccess={() => {
                        setPaymentToVoid(null);
                    }}
                />
            )}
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
