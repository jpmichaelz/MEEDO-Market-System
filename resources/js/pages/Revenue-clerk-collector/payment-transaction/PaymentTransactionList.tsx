import { ChevronLeft, ChevronRight, CreditCard, Eye } from 'lucide-react';
import { useMemo, useState } from 'react';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import type { Payment } from './payment_types';
import {
    formatCurrency,
    formatFilipinoDate,
    getPaymentStatusRowClasses,
} from './utils';
import ViewModal from './View';

interface PaymentTransactionListProps {
    payments: Payment[];
    loading?: boolean;
    hideVendorColumn?: boolean;
    onPaymentVoided?: () => void;
    onRecordPayment?: (payment: Payment) => void;
}

/** Clean dot status chip for financial clarity */
function PaymentTypeBadge({ payment }: { payment: Payment }) {
    const type = payment.paymentTransactionType;
    const isVoided = payment.isVoided || payment.status === 'voided';

    if (isVoided) {
        return (
            <span className="inline-flex items-center gap-1.5 px-2 xl:px-2.5 py-0.5 xl:py-1 rounded-md text-[10.5px] xl:text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-rose-600 dark:text-rose-400">
                <span className="w-1.5 h-1.5 xl:w-2 xl:h-2 rounded-full bg-rose-500 shrink-0" />
                Voided
            </span>
        );
    }
    if (type === 'security_deposit' || payment.isPendingSecurityDeposit) {
        return (
            <span className="inline-flex items-center gap-1.5 px-2 xl:px-2.5 py-0.5 xl:py-1 rounded-md text-[10.5px] xl:text-xs font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200/60 dark:border-amber-900/50">
                <span className="w-1.5 h-1.5 xl:w-2 xl:h-2 rounded-full bg-amber-500 shrink-0" />
                Security Deposit
            </span>
        );
    }
    if (
        type === 'advance_payment' ||
        payment.isAdvance ||
        payment.status === 'advance'
    ) {
        return (
            <span className="inline-flex items-center gap-1.5 px-2 xl:px-2.5 py-0.5 xl:py-1 rounded-md text-[10.5px] xl:text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-blue-700 dark:text-blue-300">
                <span className="w-1.5 h-1.5 xl:w-2 xl:h-2 rounded-full bg-blue-500 shrink-0" />
                Advance Paid
            </span>
        );
    }
    const isOverdue =
        payment.status === 'overdue' ||
        (payment.overdueBalance !== undefined &&
            Number(payment.overdueBalance) > 0) ||
        Boolean(payment.unpaidBills?.some((b) => b.status === 'overdue'));

    if (isOverdue) {
        return (
            <span className="inline-flex items-center gap-1.5 px-2 xl:px-2.5 py-0.5 xl:py-1 rounded-md text-[10.5px] xl:text-xs font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200/60 dark:border-rose-900/50">
                <span className="w-1.5 h-1.5 xl:w-2 xl:h-2 rounded-full bg-rose-500 shrink-0" />
                Overdue
            </span>
        );
    }
    if (
        payment.status === 'partial' &&
        (payment.balance === undefined || payment.balance > 0)
    ) {
        return (
            <span className="inline-flex items-center gap-1.5 px-2 xl:px-2.5 py-0.5 xl:py-1 rounded-md text-[10.5px] xl:text-xs font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300">
                <span className="w-1.5 h-1.5 xl:w-2 xl:h-2 rounded-full bg-amber-500 shrink-0" />
                Partial Balance
            </span>
        );
    }
    // Default: monthly rental
    return (
        <span className="inline-flex items-center gap-1.5 px-2 xl:px-2.5 py-0.5 xl:py-1 rounded-md text-[10.5px] xl:text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
            <span className="w-1.5 h-1.5 xl:w-2 xl:h-2 rounded-full bg-emerald-500 shrink-0" />
            Monthly Rent
        </span>
    );
}

function CornerTransactionBadge({ payment }: { payment: Payment }) {
    const isVoided = payment.isVoided || payment.status === 'voided';
    if (isVoided) {
        return (
            <span className="inline-flex items-center px-3 py-1 rounded-bl-xl text-xs font-bold border-b border-l shadow-2xs bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-900/60">
                Voided
            </span>
        );
    }
    if (
        payment.isPendingSecurityDeposit ||
        payment.paymentTransactionType === 'security_deposit'
    ) {
        const hasDays =
            typeof payment.daysRemaining === 'number' &&
            !isNaN(payment.daysRemaining);
        const text = hasDays
            ? payment.daysRemaining === 0
                ? 'Due Today'
                : (payment.daysRemaining ?? 0) < 0
                  ? 'Deposit Overdue'
                  : `${payment.daysRemaining}d left`
            : 'Deposit Due';
        return (
            <span className="inline-flex items-center px-3 py-1 rounded-bl-xl text-xs font-bold border-b border-l shadow-2xs bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-900/60">
                {text}
            </span>
        );
    }
    if (
        payment.isAdvance ||
        payment.status === 'advance' ||
        payment.paymentTransactionType === 'advance_payment'
    ) {
        return (
            <span className="inline-flex items-center px-3 py-1 rounded-bl-xl text-xs font-bold border-b border-l shadow-2xs bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-900/60">
                Paid in Advance
            </span>
        );
    }
    const isOverdue =
        payment.status === 'overdue' ||
        (payment.overdueBalance !== undefined &&
            Number(payment.overdueBalance) > 0) ||
        Boolean(payment.unpaidBills?.some((b) => b.status === 'overdue'));
    if (isOverdue) {
        return (
            <span className="inline-flex items-center px-3 py-1 rounded-bl-xl text-xs font-bold border-b border-l shadow-2xs bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-900/60">
                Overdue
            </span>
        );
    }
    if (
        payment.status === 'partial' &&
        (payment.balance === undefined || payment.balance > 0)
    ) {
        return (
            <span className="inline-flex items-center px-3 py-1 rounded-bl-xl text-xs font-bold border-b border-l shadow-2xs bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-900/60">
                Partial Pay
            </span>
        );
    }
    return (
        <span className="inline-flex items-center px-3 py-1 rounded-bl-xl text-xs font-bold border-b border-l shadow-2xs bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-900/60">
            Fully Paid
        </span>
    );
}

function getInitials(name?: string) {
    if (!name) return 'V';
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return (parts[0]?.[0] || 'V').toUpperCase();
}

function getMobileCardTheme(payment: Payment) {
    const isVoided = payment.isVoided || payment.status === 'voided';
    const isOverdue =
        payment.status === 'overdue' ||
        (payment.overdueBalance !== undefined &&
            Number(payment.overdueBalance) > 0) ||
        Boolean(payment.unpaidBills?.some((b) => b.status === 'overdue'));

    if (isVoided) {
        return {
            border: 'border border-rose-300/80 dark:border-rose-900/60',
            bg: 'bg-gradient-to-br from-rose-50/70 via-slate-50/50 to-rose-100/30 dark:from-rose-950/30 dark:via-[#161B26] dark:to-[#11141F]',
            avatarBg:
                'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-200 border-rose-200 dark:border-rose-700/60',
            stallBadge:
                'bg-rose-100/90 text-rose-950 border-rose-300/80 dark:bg-rose-950/80 dark:text-rose-200 dark:border-rose-800/80',
        };
    }

    if (
        payment.isPendingSecurityDeposit ||
        payment.paymentTransactionType === 'security_deposit'
    ) {
        return {
            border: 'border border-amber-200/80 dark:border-amber-900/60',
            bg: 'bg-gradient-to-br from-amber-50/60 via-orange-50/20 to-slate-50/60 dark:from-amber-950/30 dark:via-[#131622] dark:to-[#11141F]',
            avatarBg:
                'bg-amber-100 text-amber-900 dark:bg-amber-900/50 dark:text-amber-200 border-amber-200 dark:border-amber-700/60',
            stallBadge:
                'bg-amber-100/90 text-amber-950 border-amber-300/80 dark:bg-amber-950/80 dark:text-amber-200 dark:border-amber-800/80',
        };
    }
    if (isOverdue) {
        return {
            border: 'border border-rose-200/80 dark:border-rose-900/60',
            bg: 'bg-gradient-to-br from-rose-50/60 via-rose-50/15 to-slate-50/60 dark:from-rose-950/30 dark:via-[#131622] dark:to-[#11141F]',
            avatarBg:
                'bg-rose-100 text-rose-900 dark:bg-rose-900/50 dark:text-rose-200 border-rose-200 dark:border-rose-700/60',
            stallBadge:
                'bg-rose-100/90 text-rose-950 border-rose-300/80 dark:bg-rose-950/80 dark:text-rose-200 dark:border-rose-800/80',
        };
    }
    if (payment.status === 'partial') {
        return {
            border: 'border border-orange-200/80 dark:border-orange-900/60',
            bg: 'bg-gradient-to-br from-orange-50/60 via-amber-50/15 to-slate-50/60 dark:from-orange-950/30 dark:via-[#131622] dark:to-[#11141F]',
            avatarBg:
                'bg-orange-100 text-orange-900 dark:bg-orange-900/50 dark:text-orange-200 border-orange-200 dark:border-orange-700/60',
            stallBadge:
                'bg-orange-100/90 text-orange-950 border-orange-300/80 dark:bg-orange-950/80 dark:text-orange-200 dark:border-orange-800/80',
        };
    }
    if (
        payment.status === 'advance' ||
        payment.isAdvance ||
        payment.paymentTransactionType === 'advance_payment'
    ) {
        return {
            border: 'border border-blue-200/80 dark:border-blue-900/60',
            bg: 'bg-gradient-to-br from-blue-50/60 via-indigo-50/15 to-slate-50/60 dark:from-blue-950/30 dark:via-[#131622] dark:to-[#11141F]',
            avatarBg:
                'bg-blue-100 text-blue-900 dark:bg-blue-900/50 dark:text-blue-200 border-blue-200 dark:border-blue-700/60',
            stallBadge:
                'bg-blue-100/90 text-blue-950 border-blue-300/80 dark:bg-blue-950/80 dark:text-blue-200 dark:border-blue-800/80',
        };
    }
    if (payment.status === 'completed') {
        return {
            border: 'border border-emerald-200/70 dark:border-emerald-900/50',
            bg: 'bg-gradient-to-br from-emerald-50/50 via-teal-50/15 to-slate-50/60 dark:from-emerald-950/25 dark:via-[#131622] dark:to-[#11141F]',
            avatarBg:
                'bg-emerald-100 text-emerald-900 dark:bg-emerald-900/50 dark:text-emerald-200 border-emerald-200 dark:border-emerald-700/60',
            stallBadge:
                'bg-emerald-100/90 text-emerald-950 border-emerald-300/80 dark:bg-emerald-950/80 dark:text-emerald-200 dark:border-emerald-800/80',
        };
    }
    // Default / Pending
    return {
        border: 'border border-slate-200/90 dark:border-gray-800',
        bg: 'bg-gradient-to-br from-slate-100/80 via-slate-50/40 to-white dark:from-slate-900/40 dark:via-[#131622] dark:to-[#11141F]',
        avatarBg:
            'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700',
        stallBadge:
            'bg-slate-100 text-slate-800 border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700',
    };
}

export default function PaymentTransactionList({
    payments,
    loading = false,
    hideVendorColumn = false,
    onPaymentVoided,
    onRecordPayment,
}: PaymentTransactionListProps) {
    const [selectedPayment, setSelectedPayment] = useState<Payment | null>(
        null,
    );
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [pageSize, setPageSize] = useState<number>(10);

    const totalPages = Math.max(1, Math.ceil(payments.length / pageSize));
    const safeCurrentPage = Math.min(currentPage, totalPages);

    const paginatedPayments = useMemo(() => {
        const start = (safeCurrentPage - 1) * pageSize;
        return payments.slice(start, start + pageSize);
    }, [payments, safeCurrentPage, pageSize]);

    return (
        <>
            {/* Mobile Card View - Single elevated cards without nested wrapper boxes */}
            <div className="lg:hidden space-y-3 pt-2">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-10 opacity-70">
                        <div className="bg-white dark:bg-gray-800 p-3.5 rounded-full mb-3 shadow-xs">
                            <div className="animate-spin rounded-full h-6 w-6 border-2 border-emerald-600 border-t-transparent dark:border-emerald-400 dark:border-t-transparent"></div>
                        </div>
                        <p className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                            Loading payment records...
                        </p>
                    </div>
                ) : payments.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-10 px-4 text-center rounded-2xl border border-dashed border-gray-300 dark:border-gray-700 bg-white/70 dark:bg-gray-800/40">
                        <div className="h-12 w-12 rounded-2xl bg-white dark:bg-gray-800 flex items-center justify-center mb-3 text-2xl shadow-xs">
                            💳
                        </div>
                        <p className="text-sm font-bold text-gray-900 dark:text-gray-100">
                            No payment records found
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 max-w-xs">
                            This vendor has no active or past payment records
                            yet.
                        </p>
                    </div>
                ) : (
                    paginatedPayments.map((payment) => {
                        const isVoided =
                            payment.isVoided || payment.status === 'voided';
                        const theme = getMobileCardTheme(payment);
                        const initials = getInitials(payment.vendorName);

                        return (
                            <div
                                key={payment.paymentRowId ?? payment.id}
                                className={`relative overflow-hidden rounded-2xl ${theme.border} ${theme.bg} shadow-xs hover:shadow-md transition-all duration-150 p-3.5 sm:p-4 flex flex-col gap-2.5`}
                            >
                                {/* Corner Status Badge sticking directly to Top-Right Corner */}
                                <div className="absolute top-0 right-0 z-10">
                                    <CornerTransactionBadge payment={payment} />
                                </div>

                                {/* Diagonal VOIDED Stamp Watermark */}
                                {isVoided && (
                                    <div
                                        aria-hidden="true"
                                        className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden"
                                    >
                                        <div className="transform -rotate-12 select-none border-2 border-dashed border-rose-600 dark:border-rose-400 px-4 py-1.5 text-center rounded-lg bg-white/90 dark:bg-rose-950/85 shadow-md backdrop-blur-xs">
                                            <span className="text-2xl font-black tracking-widest text-rose-600 dark:text-rose-400 uppercase leading-none block">
                                                VOIDED
                                            </span>
                                            <span className="text-[8px] tracking-wider font-extrabold text-rose-700 dark:text-rose-300 uppercase block mt-0.5">
                                                Cancelled & Reversed
                                            </span>
                                        </div>
                                    </div>
                                )}

                                {/* Card Top: Stall Badge + Location */}
                                <div className="flex items-center gap-2 min-w-0 pr-24">
                                    <span
                                        className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-bold shrink-0 border ${theme.stallBadge}`}
                                    >
                                        Stall {payment.stallNumber || 'N/A'}
                                    </span>
                                    <span className="text-xs font-semibold text-gray-600 dark:text-gray-300 truncate">
                                        {payment.locationLabel ||
                                            (payment.sectionName
                                                ? `${payment.establishment} – ${payment.sectionName}`
                                                : payment.establishment ||
                                                  'Public Market')}
                                    </span>
                                </div>

                                {/* Card Middle: Vendor Avatar + Name & Billing Period */}
                                <div className="flex items-center gap-2.5 min-w-0 pt-0.5">
                                    {!hideVendorColumn && (
                                        <div
                                            className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 border shadow-2xs ${theme.avatarBg}`}
                                        >
                                            {initials}
                                        </div>
                                    )}
                                    <div className="min-w-0 flex-1">
                                        {!hideVendorColumn && (
                                            <h4 className="font-bold text-sm text-gray-900 dark:text-white truncate">
                                                {payment.vendorName}
                                            </h4>
                                        )}
                                        <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
                                            {payment.status === 'advance' ||
                                            payment.isAdvance
                                                ? `Advance paid until ${payment.advanceCoveredUntil || 'Next Cycle'}`
                                                : payment.status ===
                                                        'completed' ||
                                                    !payment.balance ||
                                                    payment.balance <= 0
                                                  ? `Settled on ${formatFilipinoDate(payment.paymentDate)}`
                                                  : payment.status === 'partial'
                                                    ? `₱${payment.balance?.toFixed(2)} remaining · Due ${formatFilipinoDate(payment.endDate)}`
                                                    : `Due ${formatFilipinoDate(payment.endDate || payment.intendedStartDate)}`}
                                        </p>
                                    </div>
                                </div>

                                {/* Card Bottom: Amount & Primary Action */}
                                <div className="relative z-10 flex items-center justify-between pt-2.5 border-t border-gray-200/60 dark:border-gray-800/80 gap-3">
                                    <div className="min-w-0">
                                        <span
                                            className={`text-base font-bold font-mono tracking-tight block ${
                                                isVoided
                                                    ? 'line-through text-slate-400 dark:text-slate-500'
                                                    : 'text-gray-900 dark:text-white'
                                            }`}
                                        >
                                            {formatCurrency(
                                                payment.amount,
                                                'PHP',
                                            )}
                                        </span>
                                        <p className="text-[10px] font-semibold text-gray-500 dark:text-gray-400 truncate">
                                            {isVoided ? (
                                                <span className="text-rose-600 dark:text-rose-400 font-bold">
                                                    Voided Transaction
                                                </span>
                                            ) : payment.isPendingSecurityDeposit ? (
                                                '1-Month Security Deposit'
                                            ) : payment.status ===
                                                        'advance' ||
                                                    payment.isAdvance ||
                                                    (payment.status ===
                                                        'completed' &&
                                                        (!payment.balance ||
                                                            payment.balance <=
                                                                0))
                                                  ? 'Paid & Up to Date'
                                                  : payment.status === 'partial'
                                                    ? `₱${payment.balance?.toFixed(2)} Balance`
                                                    : payment.status ===
                                                        'overdue'
                                                      ? 'Total Overdue'
                                                      : 'Monthly Rent'}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-1.5 shrink-0">
                                        {onRecordPayment &&
                                            !payment.isVoided &&
                                            payment.status !== 'voided' &&
                                            (payment.isPendingSecurityDeposit ||
                                                payment.status === 'pending' ||
                                                payment.status === 'overdue' ||
                                                payment.status === 'partial' ||
                                                (payment.balance !==
                                                    undefined &&
                                                    Number(payment.balance) >
                                                        0)) && (
                                                <Button
                                                    size="sm"
                                                    className="h-9 px-3 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl cursor-pointer shadow-2xs gap-1.5"
                                                    onClick={() =>
                                                        onRecordPayment(payment)
                                                    }
                                                    title={
                                                        payment.isPendingSecurityDeposit
                                                            ? 'Collect Security Deposit'
                                                            : 'Collect Payment'
                                                    }
                                                >
                                                    <CreditCard className="h-3.5 w-3.5" />
                                                    <span>
                                                        {payment.isPendingSecurityDeposit
                                                            ? 'Collect Deposit'
                                                            : 'Collect'}
                                                    </span>
                                                </Button>
                                            )}
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="h-9 px-3.5 text-xs font-bold text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-600 hover:border-blue-500 dark:hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50/50 dark:hover:bg-blue-950/40 rounded-xl cursor-pointer shadow-xs gap-1.5 transition-all duration-150"
                                            onClick={() =>
                                                setSelectedPayment(payment)
                                            }
                                            title={
                                                isVoided
                                                    ? 'View Voided Details'
                                                    : 'View Details'
                                            }
                                        >
                                            <Eye className="h-3.5 w-3.5" />
                                            <span>View</span>
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* Desktop Table View - Hidden on mobile, shown on lg screens */}
            <div className="hidden lg:block">
                <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-2xs overflow-hidden">
                    <div className="overflow-x-auto">
                        <Table className="w-full">
                            <TableHeader className="bg-gray-50/80 dark:bg-gray-900/60 backdrop-blur-xs sticky top-0 z-10 border-b border-gray-200 dark:border-gray-700">
                                <TableRow className="hover:bg-transparent">
                                    {!hideVendorColumn && (
                                        <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-2 px-2.5">
                                            Vendor & Stall
                                        </TableHead>
                                    )}
                                    <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-2 px-2 text-center whitespace-nowrap">
                                        OR / Ref No.
                                    </TableHead>
                                    <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-2 px-2 text-center whitespace-nowrap">
                                        Payment Date
                                    </TableHead>
                                    <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-2 px-2 text-center whitespace-nowrap">
                                        Type & Status
                                    </TableHead>
                                    <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-2 px-2 text-center whitespace-nowrap">
                                        Amount Paid
                                    </TableHead>
                                    <TableHead className="text-xs font-semibold text-gray-700 dark:text-gray-300 py-2 px-2 text-center whitespace-nowrap w-[90px]">
                                        Details
                                    </TableHead>
                                </TableRow>
                            </TableHeader>

                            <TableBody>
                                {loading ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={hideVendorColumn ? 5 : 6}
                                            className="h-32 text-center"
                                        >
                                            <div className="flex flex-col items-center justify-center py-6 sm:py-8 opacity-60">
                                                <div className="bg-gray-100 dark:bg-gray-800 p-3 sm:p-4 rounded-full mb-2 sm:mb-3">
                                                    <div className="animate-spin rounded-full h-5 w-5 sm:h-6 sm:w-6 border-b-2 border-blue-600 dark:border-blue-400"></div>
                                                </div>
                                                <p className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-gray-100">
                                                    Loading...
                                                </p>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : payments.length === 0 ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={hideVendorColumn ? 5 : 6}
                                            className="h-32 text-center"
                                        >
                                            <div className="flex flex-col items-center justify-center py-6 sm:py-8 opacity-60">
                                                <div className="bg-gray-100 dark:bg-gray-800 p-3 sm:p-4 rounded-full mb-2 sm:mb-3">
                                                    <div className="text-gray-400 dark:text-gray-600 text-xl sm:text-2xl">
                                                        💳
                                                    </div>
                                                </div>
                                                <p className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-gray-100">
                                                    No payments found
                                                </p>
                                                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                                                    Try adjusting your search or
                                                    filters.
                                                </p>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    paginatedPayments.map((payment) => (
                                        <TableRow
                                            key={
                                                payment.paymentRowId ??
                                                payment.id
                                            }
                                            className={`group transition-colors duration-200 cursor-pointer ${getPaymentStatusRowClasses(payment.status, payment.isPendingSecurityDeposit)}`}
                                            onClick={() =>
                                                setSelectedPayment(payment)
                                            }
                                        >
                                            {!hideVendorColumn && (
                                                <TableCell className="py-2 px-2.5">
                                                    <div className="flex items-center gap-2">
                                                        <Avatar className="h-6.5 w-6.5 border border-slate-200 dark:border-slate-700">
                                                            <AvatarFallback className="bg-blue-50 text-blue-700 text-[11px] font-bold dark:bg-blue-900/30 dark:text-blue-300">
                                                                {payment
                                                                    .vendorName[0] ||
                                                                    'V'}
                                                            </AvatarFallback>
                                                        </Avatar>
                                                        <div className="min-w-0">
                                                            <div className="flex items-center gap-1.5">
                                                                <span className="font-bold text-xs text-slate-900 dark:text-slate-100 truncate">
                                                                    {
                                                                        payment.vendorName
                                                                    }
                                                                </span>
                                                                <span className="text-[9.5px] px-1.5 py-0.2 rounded font-semibold bg-blue-100/70 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 shrink-0">
                                                                    {payment.stallNumber
                                                                        ? `Stall #${payment.stallNumber}`
                                                                        : 'Unassigned Stall'}
                                                                </span>
                                                            </div>
                                                            <span className="text-[10.5px] text-slate-500 dark:text-slate-400 block truncate">
                                                                {payment.locationLabel ||
                                                                    (payment.sectionName
                                                                        ? `${payment.establishment} – ${payment.sectionName}`
                                                                        : payment.establishment ||
                                                                          '-')}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                            )}
                                            <TableCell className="py-2 px-2 text-center whitespace-nowrap">
                                                <span className="font-mono text-xs font-bold text-slate-800 dark:text-slate-200">
                                                    {payment.orNumber ||
                                                        payment.trackingNumber ||
                                                        payment.referenceNumber ||
                                                        '—'}
                                                </span>
                                            </TableCell>
                                            <TableCell className="py-2 px-2 text-center whitespace-nowrap">
                                                <div className="flex flex-col items-center">
                                                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                                                        {payment.paymentDate
                                                            ? formatFilipinoDate(
                                                                  payment.paymentDate,
                                                              )
                                                            : '—'}
                                                    </span>
                                                    {payment.paidMonthName && (
                                                        <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-medium">
                                                            {
                                                                payment.paidMonthName
                                                            }
                                                        </span>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell className="py-2 px-2 text-center whitespace-nowrap">
                                                <div className="flex flex-col items-center gap-0.5">
                                                    <PaymentTypeBadge
                                                        payment={payment}
                                                    />
                                                    {payment.isVoided ||
                                                    payment.status ===
                                                        'voided' ? (
                                                        <span className="text-[9.5px] text-rose-600 font-bold">
                                                            Voided
                                                        </span>
                                                    ) : payment.status ===
                                                          'completed' ||
                                                      !payment.balance ||
                                                      payment.balance <= 0 ? (
                                                        <span className="text-[9.5px] text-emerald-600 font-bold">
                                                            Settled
                                                        </span>
                                                    ) : payment.status ===
                                                          'advance' ||
                                                      payment.isAdvance ? (
                                                        <span className="text-[9.5px] text-indigo-600 font-bold">
                                                            In Advance
                                                        </span>
                                                    ) : (
                                                        <span className="text-[9.5px] text-amber-600 font-bold">
                                                            Partial
                                                        </span>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell className="py-2 px-2 text-center whitespace-nowrap">
                                                <div className="flex flex-col items-center">
                                                    <span className="text-xs font-bold text-slate-900 dark:text-white font-mono">
                                                        {formatCurrency(
                                                            payment.paymentAmount ??
                                                                (payment.orNumber ||
                                                                payment.trackingNumber
                                                                    ? (payment.amountPaid ??
                                                                      payment.amount)
                                                                    : payment.amountPaid ||
                                                                      payment.amount),
                                                        )}
                                                    </span>
                                                    <span className="text-[9.5px] uppercase font-semibold text-slate-400">
                                                        {payment.paymentMethod ||
                                                            'cash'}
                                                    </span>
                                                </div>
                                            </TableCell>
                                            <TableCell
                                                className="py-2 px-2 text-center whitespace-nowrap w-[90px]"
                                                onClick={(e) =>
                                                    e.stopPropagation()
                                                }
                                            >
                                                <div className="flex items-center justify-center gap-1.5">
                                                    {onRecordPayment &&
                                                        !payment.isVoided &&
                                                        payment.status !==
                                                            'voided' &&
                                                        (payment.isPendingSecurityDeposit ||
                                                            payment.status ===
                                                                'pending' ||
                                                            payment.status ===
                                                                'overdue' ||
                                                            payment.status ===
                                                                'partial' ||
                                                            (payment.balance !==
                                                                undefined &&
                                                                Number(
                                                                    payment.balance,
                                                                ) > 0)) && (
                                                            <Button
                                                                size="sm"
                                                                className="h-7 px-2.5 text-[11px] font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-2xs cursor-pointer gap-1"
                                                                onClick={() =>
                                                                    onRecordPayment(
                                                                        payment,
                                                                    )
                                                                }
                                                                title={
                                                                    payment.isPendingSecurityDeposit
                                                                        ? 'Collect Security Deposit'
                                                                        : 'Collect Payment'
                                                                }
                                                            >
                                                                <CreditCard className="w-3.5 h-3.5" />
                                                                <span>
                                                                    {payment.isPendingSecurityDeposit
                                                                        ? 'Collect Deposit'
                                                                        : 'Collect'}
                                                                </span>
                                                            </Button>
                                                        )}
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-7 px-2.5 text-[11px] font-semibold text-slate-700 dark:text-slate-300 rounded-lg hover:bg-blue-200/60 dark:hover:bg-blue-900/40 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer gap-1 transition-colors"
                                                        onClick={() =>
                                                            setSelectedPayment(
                                                                payment,
                                                            )
                                                        }
                                                        title={
                                                            payment.isVoided ||
                                                            payment.status ===
                                                                'voided'
                                                                ? 'View Voided Details'
                                                                : 'View Details'
                                                        }
                                                    >
                                                        <Eye className="w-3.5 h-3.5" />
                                                        <span>View</span>
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    {/* Pagination Footer */}
                    {payments.length > 0 && (
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 py-3 border-t border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-900/40 text-xs">
                            <div className="text-slate-600 dark:text-slate-400 text-center sm:text-left font-medium">
                                Showing{' '}
                                <span className="font-semibold text-slate-900 dark:text-slate-100">
                                    {(safeCurrentPage - 1) * pageSize + 1}
                                </span>{' '}
                                to{' '}
                                <span className="font-semibold text-slate-900 dark:text-slate-100">
                                    {Math.min(
                                        safeCurrentPage * pageSize,
                                        payments.length,
                                    )}
                                </span>{' '}
                                of{' '}
                                <span className="font-semibold text-slate-900 dark:text-slate-100">
                                    {payments.length}
                                </span>{' '}
                                records
                            </div>

                            <div className="flex items-center justify-center sm:justify-end gap-3">
                                <div className="flex items-center space-x-1.5">
                                    <span className="text-xs text-slate-500 dark:text-slate-400 font-medium whitespace-nowrap">
                                        Per page:
                                    </span>
                                    <select
                                        value={pageSize}
                                        onChange={(e) => {
                                            setPageSize(Number(e.target.value));
                                            setCurrentPage(1);
                                        }}
                                        aria-label="Rows per page"
                                        className="h-7 w-[68px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-0.5 text-xs font-semibold focus:ring-1 focus:ring-emerald-500 cursor-pointer"
                                    >
                                        {[10, 20, 30, 50].map((size) => (
                                            <option key={size} value={size}>
                                                {size}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="flex items-center space-x-1 font-semibold text-slate-700 dark:text-slate-300">
                                    <span>
                                        Page {safeCurrentPage} of {totalPages}
                                    </span>
                                </div>

                                <div className="flex items-center space-x-1">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-7 px-2.5 text-xs rounded-lg gap-1 font-medium"
                                        onClick={() =>
                                            setCurrentPage((p) =>
                                                Math.max(1, p - 1),
                                            )
                                        }
                                        disabled={safeCurrentPage <= 1}
                                    >
                                        <ChevronLeft className="h-3.5 w-3.5" />
                                        <span>Prev</span>
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-7 px-2.5 text-xs rounded-lg gap-1 font-medium"
                                        onClick={() =>
                                            setCurrentPage((p) =>
                                                Math.min(totalPages, p + 1),
                                            )
                                        }
                                        disabled={safeCurrentPage >= totalPages}
                                    >
                                        <span>Next</span>
                                        <ChevronRight className="h-3.5 w-3.5" />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {selectedPayment && (
                <ViewModal
                    payment={selectedPayment}
                    isOpen={!!selectedPayment}
                    onClose={() => setSelectedPayment(null)}
                    onPaymentVoided={() => {
                        setSelectedPayment(null);
                        onPaymentVoided?.();
                    }}
                />
            )}
        </>
    );
}
