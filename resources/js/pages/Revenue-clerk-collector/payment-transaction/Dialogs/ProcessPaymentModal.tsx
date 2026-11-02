import {
    AlertCircle,
    AlertTriangle,
    ArrowLeft,
    Banknote,
    Calendar,
    CheckCircle2,
    ChevronDown,
    ChevronUp,
    CreditCard,
    Eye,
    FileText,
    Info,
    QrCode,
    Receipt,
    Wallet,
    X,
} from 'lucide-react';
import { useEffect, useRef, useState, type ComponentType } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    numberToWords,
    useRecordPaymentHandler,
    type RecordPaymentData,
    type RecordPaymentErrors,
} from '../handler/RecordPaymentHandler';
import type { Payment } from '../payment_types';
import OfficialReceipt from '../receipt/OfficialReceipt';
import { formatCurrency, formatFilipinoDate } from '../utils';

interface ProcessPaymentModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: RecordPaymentData) => void;
    payment: Payment | null;
    loading?: boolean;
    serverError?: string | null;
}

interface MethodOption {
    id: 'cash' | 'gcash';
    label: string;
    description: string;
    icon: ComponentType<{ className?: string }>;
}

const PAYMENT_METHODS: MethodOption[] = [
    {
        id: 'cash',
        label: 'Cash',
        description: 'Physical cash collected',
        icon: Banknote,
    },
    {
        id: 'gcash',
        label: 'GCash',
        description: 'E-Wallet QR / transfer',
        icon: QrCode,
    },
];

export default function ProcessPaymentModal({
    isOpen,
    onClose,
    onSubmit,
    payment,
    loading = false,
    serverError = null,
}: ProcessPaymentModalProps) {
    const {
        step,
        formData,
        errors,
        breakdown,
        hasAdvanceSplit,
        isDuplicateAdvanceOr,
        suggestedOr,
        isDuplicateOr,
        isCheckingOr,
        isSubmitting,
        setIsSubmitting,
        handleInputChange,
        handleProceedToReview,
        handleBackToEntry,
        handleSubmit,
        handleClose,
    } = useRecordPaymentHandler({ payment, onSubmit, onClose });

    // Review tab state on mobile screens
    const [reviewReceipt, setReviewReceipt] = useState<'due' | 'advance'>(
        'due',
    );
    const [reviewMobileTab, setReviewMobileTab] = useState<
        'summary' | 'receipt'
    >('summary');
    // In POS mode, allow expanding receipt preview on demand
    const [showReceiptPreview, setShowReceiptPreview] = useState(false);
    // On mobile, collapse extra payment meta (date, notes) by default
    const [showMoreDetails, setShowMoreDetails] = useState(false);
    // Confirmation dialog when discarding dirty transaction
    const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);
    const [prevOpen, setPrevOpen] = useState(isOpen);

    if (prevOpen !== isOpen) {
        setPrevOpen(isOpen);
        if (!isOpen && showDiscardConfirm) {
            setShowDiscardConfirm(false);
        }
    }

    const errorAlertRef = useRef<HTMLDivElement | null>(null);

    // Reset local submission state if a server error returns or when modal closes / finishes loading
    useEffect(() => {
        if (serverError || !isOpen || !loading) {
            setIsSubmitting(false);
            if (serverError) {
                // Return to entry step so collector can immediately see and correct the error
                handleBackToEntry();
                // Smoothly scroll and highlight error alert
                setTimeout(() => {
                    errorAlertRef.current?.scrollIntoView({
                        behavior: 'smooth',
                        block: 'nearest',
                    });
                }, 50);
            }
        }
    }, [serverError, isOpen, loading, setIsSubmitting, handleBackToEntry]);

    if (!isOpen || !payment) return null;

    const effectiveLoading = Boolean(loading || isSubmitting);

    const mergedErrors: RecordPaymentErrors = {
        ...errors,
        paymentDate:
            errors.paymentDate ||
            (serverError && serverError.toLowerCase().includes('payment date')
                ? serverError
                : undefined),
    };

    const monthlyRate = payment.stallRentalRate || payment.amount || 3000;
    const currentDue =
        payment.balance && payment.balance > 0 ? payment.balance : monthlyRate;
    const currentAmount = parseFloat(formData.amount) || 0;

    // Overdue calculations for dynamic quick presets and waterfall settlement
    const overdueBalance = Number(payment.overdueBalance) || 0;
    const unpaidBills = payment.unpaidBills || [];
    const overdueBills = unpaidBills.filter((b) => b.status === 'overdue');
    const isOverdue =
        payment.status === 'overdue' ||
        overdueBalance > 0 ||
        overdueBills.length > 0;
    const hasOverdue = isOverdue;

    const oldestBill = unpaidBills.length > 0 ? unpaidBills[0] : null;
    const oldestBillRemaining = oldestBill
        ? Number(
              oldestBill.remainingBalance ||
                  oldestBill.amountDue - oldestBill.amountPaid,
          )
        : overdueBalance > 0
          ? overdueBalance
          : currentDue;
    const oldestBillLabel = oldestBill ? oldestBill.monthLabel : null;
    const totalOutstandingBalance =
        payment.balance && payment.balance > 0
            ? Number(payment.balance)
            : overdueBalance > 0
              ? overdueBalance + monthlyRate
              : currentDue;

    const getAccountStatusInfo = (): {
        label: string;
        subtext: string;
        subtextPrefix?: string;
        highlightText?: string;
        className: string;
        icon: ComponentType<{ className?: string }>;
    } => {
        if (isOverdue) {
            const count = overdueBills.length;
            const monthMap: Record<string, string> = {
                Jan: 'January',
                Feb: 'February',
                Mar: 'March',
                Apr: 'April',
                May: 'May',
                Jun: 'June',
                Jul: 'July',
                Aug: 'August',
                Sep: 'September',
                Oct: 'October',
                Nov: 'November',
                Dec: 'December',
            };
            // Format full month names without repeating the year (e.g. "July, August, October 2026")
            const byYear: Record<string, string[]> = {};
            for (const b of overdueBills) {
                const parts = b.monthLabel.trim().split(/\s+/);
                if (parts.length >= 2) {
                    const rawMonth = parts[0];
                    const fullMonth = monthMap[rawMonth] || rawMonth;
                    const year = parts[parts.length - 1];
                    if (!byYear[year]) byYear[year] = [];
                    byYear[year].push(fullMonth);
                } else {
                    const fallbackYear = '';
                    if (!byYear[fallbackYear]) byYear[fallbackYear] = [];
                    byYear[fallbackYear].push(b.monthLabel);
                }
            }
            const monthsList = Object.entries(byYear)
                .map(
                    ([year, months]) =>
                        `${months.join(', ')}${year ? ` ${year}` : ''}`,
                )
                .join(' · ');

            return {
                label: count > 1 ? `${count} Months Late` : '1 Month Late',
                subtextPrefix: count === 1 ? 'Unpaid Bill' : 'Unpaid Bills',
                highlightText: monthsList || 'Past Due',
                subtext: monthsList
                    ? `${count === 1 ? 'Unpaid bill' : 'Unpaid bills'}: ${monthsList}`
                    : 'Unpaid balance past due date',
                icon: AlertTriangle,
                className:
                    'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950/60 dark:text-rose-300',
            };
        }
        if (
            payment.isPendingSecurityDeposit ||
            payment.paymentTransactionType === 'security_deposit' ||
            payment.rentalStatus === 'pending'
        ) {
            return {
                label: 'Security Deposit',
                subtext: 'One-time move-in deposit to activate stall',
                icon: AlertCircle,
                className:
                    'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300',
            };
        }
        if (payment.status === 'partial') {
            return {
                label: 'Partial Balance',
                subtext: 'Remaining balance on monthly rent',
                icon: AlertCircle,
                className:
                    'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300',
            };
        }
        const hasOutstanding =
            (payment.balance !== undefined && Number(payment.balance) > 0) ||
            unpaidBills.length > 0;

        if (
            (payment.paymentTransactionType === 'advance_payment' ||
                payment.isAdvance ||
                payment.status === 'advance') &&
            !hasOutstanding
        ) {
            return {
                label: 'Advance Paid',
                subtext: 'Account has paid future billing cycles in advance',
                icon: CheckCircle2,
                className:
                    'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-950/60 dark:text-blue-300',
            };
        }
        if (hasOutstanding) {
            const currentBill = unpaidBills.find((b) => b.status !== 'overdue');
            return {
                label: 'On Schedule',
                subtext: currentBill
                    ? `Monthly rent for ${currentBill.monthLabel}`
                    : 'Monthly rent for current billing cycle',
                icon: Calendar,
                className:
                    'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-950/60 dark:text-blue-300',
            };
        }
        return {
            label: 'Up to Date',
            subtext: 'All rent bills are settled',
            icon: CheckCircle2,
            className:
                'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300',
        };
    };

    const accountStatus = getAccountStatusInfo();

    const isAdvance = currentAmount > currentDue;
    const isPartial = currentAmount > 0 && currentAmount < currentDue;
    const isSecurityDeposit = Boolean(
        payment.isPendingSecurityDeposit ||
        payment.paymentTransactionType === 'security_deposit' ||
        payment.rentalStatus === 'pending',
    );

    const formattedPaymentDate = formData.paymentDate
        ? new Date(formData.paymentDate).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
          })
        : 'Today';

    const wordsAmount = numberToWords(currentAmount);

    // Split receipts: overdue/current months on OR #1, future (advance) months on OR #2
    const dueMonths = breakdown.months.filter((m) => !m.isAdvance);
    const advanceMonths = breakdown.months.filter((m) => m.isAdvance);
    const dueTotal = dueMonths.reduce((s, m) => s + m.amountAllocated, 0);
    const advanceTotal = advanceMonths.reduce(
        (s, m) => s + m.amountAllocated,
        0,
    );
    const showAdvanceReceipt = hasAdvanceSplit && reviewReceipt === 'advance';
    const receiptMonths = hasAdvanceSplit
        ? showAdvanceReceipt
            ? advanceMonths
            : dueMonths
        : breakdown.months;
    const receiptTotal = hasAdvanceSplit
        ? showAdvanceReceipt
            ? advanceTotal
            : dueTotal
        : currentAmount;
    const receiptOr = showAdvanceReceipt
        ? formData.advance_or_number || ''
        : formData.or_number || suggestedOr || '5019981 B';

    const initialAmount = (payment.balance || payment.amount || 0).toString();
    const defaultNotes =
        `Payment for ${payment.vendorName || ''} - ${payment.stallNumber || ''}`.trim();
    const todayDate = new Date().toISOString().split('T')[0];
    const currentNotes = (formData.notes ?? '').trim();

    const isFormDirty =
        step === 'review' ||
        formData.paymentMethod !== 'cash' ||
        (formData.amount ?? '') !== initialAmount ||
        (currentNotes !== defaultNotes && currentNotes !== '') ||
        (Boolean(formData.paymentDate) && formData.paymentDate !== todayDate);

    const safeClose = () => {
        if (effectiveLoading) return;
        if (isFormDirty) {
            setShowDiscardConfirm(true);
            return;
        }
        handleClose();
    };

    const handleConfirmDiscard = () => {
        setShowDiscardConfirm(false);
        handleClose();
    };

    return (
        <>
            <Dialog
                open={isOpen}
                onOpenChange={(open) => {
                    if (!open) {
                        safeClose();
                    }
                }}
            >
                <DialogContent
                    showCloseButton={false}
                    onEscapeKeyDown={(e) => {
                        if (isFormDirty) {
                            e.preventDefault();
                            safeClose();
                        }
                    }}
                    onPointerDownOutside={(e) => e.preventDefault()}
                    onInteractOutside={(e) => e.preventDefault()}
                    className={`w-[calc(100vw-1.25rem)] max-h-[90vh] overflow-hidden bg-gray-50 dark:bg-[#0B0D14] p-0 gap-0 rounded-2xl flex flex-col border border-gray-200/80 dark:border-gray-800 shadow-2xl transition-all duration-300 ${
                        step === 'review' || showReceiptPreview
                            ? 'sm:max-w-2xl lg:max-w-3xl'
                            : 'sm:max-w-md lg:max-w-lg'
                    }`}
                >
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

                    {/* Processing overlay */}
                    {effectiveLoading && (
                        <div
                            role="status"
                            aria-live="polite"
                            className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 dark:bg-black/70 backdrop-blur-sm p-4 animate-in fade-in duration-200 select-none"
                        >
                            <div className="relative w-full max-w-[280px] rounded-2xl bg-white/95 dark:bg-[#11141F]/95 backdrop-blur-xl border border-gray-200/90 dark:border-gray-800 shadow-2xl p-6 text-center animate-in zoom-in-95 duration-200 flex flex-col items-center overflow-hidden">
                                {/* Top subtle emerald gradient highlight bar */}
                                <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-600" />

                                {/* Dual-Ring Spinner with Ambient Glow and Receipt Icon */}
                                <div className="relative flex items-center justify-center mt-1">
                                    <div className="absolute w-16 h-16 rounded-full bg-emerald-500/15 dark:bg-emerald-400/20 blur-md pointer-events-none" />
                                    <div className="w-14 h-14 rounded-full border-[2.5px] border-emerald-100 dark:border-emerald-950/60" />
                                    <div className="absolute w-14 h-14 rounded-full border-[2.5px] border-transparent border-t-emerald-600 border-r-teal-500 dark:border-t-emerald-400 dark:border-r-teal-300 animate-spin" />
                                    <div className="absolute flex items-center justify-center w-8 h-8 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400">
                                        <Receipt className="w-4 h-4 animate-pulse" />
                                    </div>
                                </div>

                                <p className="mt-4 text-sm font-semibold tracking-tight text-gray-900 dark:text-white">
                                    Processing Payment
                                </p>
                                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                                    Recording transaction & issuing receipt...
                                </p>

                                {/* Amount Confirmation Pill */}
                                {currentAmount > 0 && (
                                    <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/70 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300">
                                        <span className="text-[11px] font-medium text-emerald-600/80 dark:text-emerald-400/80">
                                            Amount:
                                        </span>
                                        <span className="font-mono text-xs font-semibold">
                                            ₱
                                            {currentAmount.toLocaleString(
                                                'en-US',
                                                {
                                                    minimumFractionDigits: 2,
                                                    maximumFractionDigits: 2,
                                                },
                                            )}
                                        </span>
                                    </div>
                                )}

                                {/* Subtle Activity Micro-Dots */}
                                <div
                                    className="mt-3.5 flex items-center justify-center gap-1.5"
                                    aria-hidden="true"
                                >
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500/70 animate-bounce [animation-delay:-0.3s]" />
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500/70 animate-bounce [animation-delay:-0.15s]" />
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500/70 animate-bounce" />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* High-Contrast POS Header */}
                    <DialogHeader className="relative overflow-hidden shrink-0 z-10 px-4 sm:px-5 py-3 border-b border-emerald-500/20 bg-emerald-600 dark:bg-emerald-700 text-white">
                        <div className="relative flex items-center justify-between gap-2">
                            {/* Title & Vendor Stall Info */}
                            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                {step === 'review' ? (
                                    <button
                                        type="button"
                                        onClick={handleBackToEntry}
                                        disabled={effectiveLoading}
                                        className="p-1.5 bg-white/15 hover:bg-white/25 disabled:opacity-40 disabled:cursor-not-allowed backdrop-blur-md border border-white/20 rounded-lg text-white transition-colors cursor-pointer shrink-0"
                                        title="Back to POS Entry"
                                        aria-label="Back to POS Entry"
                                    >
                                        <ArrowLeft className="w-4 h-4" />
                                    </button>
                                ) : (
                                    <div className="p-1.5 bg-white/15 backdrop-blur-md border border-white/20 rounded-lg shadow-2xs shrink-0">
                                        <CreditCard className="w-4 h-4 text-white" />
                                    </div>
                                )}

                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2">
                                        <DialogTitle className="text-xs sm:text-sm font-bold text-white leading-tight truncate">
                                            {step === 'review'
                                                ? 'Review & Issue Official Receipt'
                                                : 'Collect Stall Payment'}
                                        </DialogTitle>
                                        <span className="shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/20 text-white uppercase tracking-wider">
                                            Stall {payment.stallNumber || 'N/A'}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-1.5 text-[11px] text-emerald-100 font-medium truncate mt-0.5">
                                        <span className="truncate font-semibold text-white">
                                            {payment.vendorName}
                                        </span>
                                        {payment.establishment && (
                                            <span className="hidden sm:inline-flex items-center gap-1.5 truncate">
                                                <span className="opacity-60">
                                                    ·
                                                </span>
                                                <span className="truncate opacity-90">
                                                    {payment.establishment}
                                                </span>
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Top Action Controls */}
                            <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                    type="button"
                                    onClick={safeClose}
                                    disabled={effectiveLoading}
                                    className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/20 disabled:opacity-40 transition-colors cursor-pointer shrink-0 ml-1"
                                    title="Close"
                                    aria-label="Close dialog"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </DialogHeader>

                    {/* 1-SCREEN POS ENTRY VIEW */}
                    {step === 'entry' && (
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                handleProceedToReview(e);
                            }}
                            className="flex flex-col flex-1 min-h-0"
                        >
                            <div className="flex-1 overflow-y-auto overscroll-contain p-3.5 sm:p-5 space-y-3 sm:space-y-4">
                                {/* Server Error Alert Banner */}
                                {serverError && (
                                    <div
                                        ref={errorAlertRef}
                                        tabIndex={-1}
                                        className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 rounded-xl text-xs font-semibold text-rose-700 dark:text-rose-300 flex items-center gap-2.5 shadow-2xs animate-in fade-in duration-200"
                                    >
                                        <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                                        <p className="flex-1 leading-normal">
                                            {serverError}
                                        </p>
                                    </div>
                                )}

                                {/* Account Dues Hero Banner (Layout A) */}
                                <div
                                    className={`rounded-xl border shadow-2xs p-3.5 sm:p-4 transition-all ${
                                        hasOverdue
                                            ? 'bg-gradient-to-br from-rose-50/80 via-amber-50/40 to-white dark:from-rose-950/25 dark:via-amber-950/15 dark:to-[#11141F] border-rose-200/80 dark:border-rose-900/40'
                                            : isSecurityDeposit
                                              ? 'bg-gradient-to-br from-amber-50/70 via-yellow-50/30 to-white dark:from-amber-950/20 dark:via-yellow-950/10 dark:to-[#11141F] border-amber-200/80 dark:border-amber-900/40'
                                              : 'bg-gradient-to-br from-emerald-50/70 via-teal-50/30 to-white dark:from-emerald-950/20 dark:via-teal-950/10 dark:to-[#11141F] border-emerald-200/80 dark:border-emerald-900/40'
                                    }`}
                                >
                                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                        {/* Left: Total to Pay */}
                                        <div className="space-y-0.5">
                                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                                                {isSecurityDeposit
                                                    ? 'Security Deposit'
                                                    : hasOverdue
                                                      ? 'Total to Pay'
                                                      : currentDue > 0
                                                        ? 'Current Rent'
                                                        : 'Total Balance'}
                                            </span>
                                            <div className="text-lg sm:text-xl font-bold font-mono tracking-tight text-slate-900 dark:text-white">
                                                ₱
                                                {currentDue.toLocaleString(
                                                    'en-PH',
                                                    {
                                                        minimumFractionDigits: 2,
                                                    },
                                                )}
                                            </div>
                                        </div>

                                        {/* Right: Badge + Rent Rate */}
                                        <div className="flex sm:flex-col sm:items-end items-center justify-between gap-1.5 shrink-0">
                                            <Badge
                                                variant="outline"
                                                className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 ${accountStatus.className}`}
                                            >
                                                {accountStatus.icon && (
                                                    <accountStatus.icon className="w-3.5 h-3.5 shrink-0" />
                                                )}
                                                <span>
                                                    {accountStatus.label}
                                                </span>
                                            </Badge>
                                            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 font-mono">
                                                ₱
                                                {monthlyRate.toLocaleString(
                                                    'en-PH',
                                                    {
                                                        minimumFractionDigits: 2,
                                                    },
                                                )}{' '}
                                                / month
                                            </span>
                                        </div>
                                    </div>

                                    {/* Bottom Subtext Note */}
                                    {accountStatus.subtext && (
                                        <div
                                            className={`mt-2.5 pt-2 border-t flex flex-wrap items-center gap-2 text-xs ${
                                                hasOverdue
                                                    ? 'border-rose-200/80 dark:border-rose-900/50'
                                                    : isSecurityDeposit
                                                      ? 'border-amber-200/80 dark:border-amber-900/50'
                                                      : 'border-slate-200/60 dark:border-slate-800/60'
                                            }`}
                                        >
                                            {accountStatus.subtextPrefix ? (
                                                <>
                                                    <span
                                                        className={`inline-flex items-center gap-1 font-bold text-[11px] uppercase tracking-wider ${
                                                            hasOverdue
                                                                ? 'text-rose-700 dark:text-rose-300'
                                                                : 'text-slate-600 dark:text-slate-400'
                                                        }`}
                                                    >
                                                        <Calendar className="w-3.5 h-3.5 shrink-0 text-rose-600 dark:text-rose-400" />
                                                        {
                                                            accountStatus.subtextPrefix
                                                        }
                                                        :
                                                    </span>
                                                    <span className="font-semibold text-xs text-rose-950 dark:text-rose-100">
                                                        {
                                                            accountStatus.highlightText
                                                        }
                                                    </span>
                                                </>
                                            ) : (
                                                <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                                                    <Info className="w-3.5 h-3.5 shrink-0 text-slate-400 dark:text-slate-500" />
                                                    <span>
                                                        {accountStatus.subtext}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* POS Amount Section & High-Contrast Presets */}
                                <section className="bg-white dark:bg-[#11141F] rounded-xl border border-gray-200 dark:border-gray-800 shadow-2xs p-3.5 sm:p-4 space-y-3">
                                    <div className="flex items-center justify-between">
                                        <label
                                            htmlFor="collection-amount"
                                            className="text-xs font-bold text-gray-900 dark:text-white flex items-center gap-1.5"
                                        >
                                            <Wallet className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                            Collection Amount
                                        </label>
                                        <span className="hidden sm:inline text-[10px] text-gray-500 font-medium">
                                            Tap preset or enter custom amount
                                        </span>
                                    </div>

                                    <div className="relative">
                                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-gray-500 dark:text-gray-400 text-xl pointer-events-none select-none">
                                            ₱
                                        </span>
                                        <input
                                            id="collection-amount"
                                            aria-label="Collection Amount"
                                            type="number"
                                            step="0.01"
                                            min="0.01"
                                            max="100000"
                                            autoFocus
                                            value={formData.amount}
                                            onChange={(e) =>
                                                handleInputChange(
                                                    'amount',
                                                    e.target.value,
                                                )
                                            }
                                            className={`w-full pl-9 pr-3 py-2.5 sm:py-2.5 text-xl font-bold font-mono border rounded-xl bg-gray-50 dark:bg-[#0B0D14] text-gray-900 dark:text-white placeholder:text-gray-400 focus:bg-white focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 outline-none transition-all ${
                                                mergedErrors.amount
                                                    ? 'border-red-500'
                                                    : 'border-gray-400 dark:border-gray-500'
                                            }`}
                                            placeholder="0.00"
                                        />
                                    </div>
                                    {mergedErrors.amount && (
                                        <p className="text-xs font-semibold text-rose-500 mt-1">
                                            {mergedErrors.amount}
                                        </p>
                                    )}

                                    {/* Smart Quick Presets */}
                                    <div>
                                        <span className="hidden sm:block text-[10px] font-semibold uppercase tracking-wider text-gray-500 mb-1.5">
                                            Quick Amount Presets
                                        </span>
                                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                                            {hasOverdue ? (
                                                <>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleInputChange(
                                                                'amount',
                                                                oldestBillRemaining.toFixed(
                                                                    2,
                                                                ),
                                                            )
                                                        }
                                                        className={`p-2 text-left rounded-lg border transition-all cursor-pointer ${
                                                            Math.abs(
                                                                currentAmount -
                                                                    oldestBillRemaining,
                                                            ) < 0.01
                                                                ? 'bg-amber-600 text-white border-amber-600 shadow-2xs ring-1 ring-amber-600'
                                                                : 'bg-amber-50/70 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200 border-amber-200 dark:border-amber-800/60 hover:bg-amber-100/80'
                                                        }`}
                                                    >
                                                        <span className="block text-[10px] font-medium opacity-85 truncate">
                                                            Oldest Due{' '}
                                                            {oldestBillLabel
                                                                ? `(${oldestBillLabel})`
                                                                : ''}
                                                        </span>
                                                        <span className="block text-xs font-bold font-mono mt-0.5">
                                                            ₱
                                                            {oldestBillRemaining.toLocaleString(
                                                                'en-PH',
                                                                {
                                                                    minimumFractionDigits: 2,
                                                                },
                                                            )}
                                                        </span>
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleInputChange(
                                                                'amount',
                                                                totalOutstandingBalance.toFixed(
                                                                    2,
                                                                ),
                                                            )
                                                        }
                                                        className={`p-2 text-left rounded-lg border transition-all cursor-pointer ${
                                                            Math.abs(
                                                                currentAmount -
                                                                    totalOutstandingBalance,
                                                            ) < 0.01
                                                                ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs ring-1 ring-emerald-600'
                                                                : 'bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200 border-emerald-200 dark:border-emerald-800/60 hover:bg-emerald-100/80'
                                                        }`}
                                                    >
                                                        <span className="block text-[10px] font-medium opacity-85">
                                                            Total Outstanding
                                                        </span>
                                                        <span className="block text-xs font-bold font-mono mt-0.5">
                                                            ₱
                                                            {totalOutstandingBalance.toLocaleString(
                                                                'en-PH',
                                                                {
                                                                    minimumFractionDigits: 2,
                                                                },
                                                            )}
                                                        </span>
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleInputChange(
                                                                'amount',
                                                                (
                                                                    oldestBillRemaining *
                                                                    0.5
                                                                ).toFixed(2),
                                                            )
                                                        }
                                                        className={`hidden sm:block col-span-2 sm:col-span-1 p-2 text-left rounded-lg border transition-all cursor-pointer ${
                                                            Math.abs(
                                                                currentAmount -
                                                                    oldestBillRemaining *
                                                                        0.5,
                                                            ) < 0.01
                                                                ? 'bg-slate-800 text-white border-slate-800 dark:bg-slate-200 dark:text-slate-900 shadow-2xs'
                                                                : 'bg-slate-50 dark:bg-slate-900/60 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100/80'
                                                        }`}
                                                    >
                                                        <span className="block text-[10px] font-medium opacity-85">
                                                            50% Partial
                                                        </span>
                                                        <span className="block text-xs font-bold font-mono mt-0.5">
                                                            ₱
                                                            {(
                                                                oldestBillRemaining *
                                                                0.5
                                                            ).toLocaleString(
                                                                'en-PH',
                                                                {
                                                                    minimumFractionDigits: 2,
                                                                },
                                                            )}
                                                        </span>
                                                    </button>
                                                </>
                                            ) : (
                                                <>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleInputChange(
                                                                'amount',
                                                                currentDue.toFixed(
                                                                    2,
                                                                ),
                                                            )
                                                        }
                                                        className={`p-2 text-left rounded-lg border transition-all cursor-pointer ${
                                                            Math.abs(
                                                                currentAmount -
                                                                    currentDue,
                                                            ) < 0.01
                                                                ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs ring-1 ring-emerald-600'
                                                                : 'bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200 border-emerald-200 dark:border-emerald-800/60 hover:bg-emerald-100/80'
                                                        }`}
                                                    >
                                                        <span className="block text-[10px] font-medium opacity-85">
                                                            Current Due
                                                        </span>
                                                        <span className="block text-xs font-bold font-mono mt-0.5">
                                                            ₱
                                                            {currentDue.toLocaleString(
                                                                'en-PH',
                                                                {
                                                                    minimumFractionDigits: 2,
                                                                },
                                                            )}
                                                        </span>
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleInputChange(
                                                                'amount',
                                                                (
                                                                    currentDue +
                                                                    monthlyRate
                                                                ).toFixed(2),
                                                            )
                                                        }
                                                        className={`p-2 text-left rounded-lg border transition-all cursor-pointer ${
                                                            Math.abs(
                                                                currentAmount -
                                                                    (currentDue +
                                                                        monthlyRate),
                                                            ) < 0.01
                                                                ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs ring-1 ring-indigo-600'
                                                                : 'bg-indigo-50/70 dark:bg-indigo-950/30 text-indigo-900 dark:text-indigo-200 border-indigo-200 dark:border-indigo-800/60 hover:bg-indigo-100/80'
                                                        }`}
                                                    >
                                                        <span className="block text-[10px] font-medium opacity-85">
                                                            +1 Mo Advance
                                                        </span>
                                                        <span className="block text-xs font-bold font-mono mt-0.5">
                                                            ₱
                                                            {(
                                                                currentDue +
                                                                monthlyRate
                                                            ).toLocaleString(
                                                                'en-PH',
                                                                {
                                                                    minimumFractionDigits: 2,
                                                                },
                                                            )}
                                                        </span>
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleInputChange(
                                                                'amount',
                                                                (
                                                                    currentDue +
                                                                    monthlyRate *
                                                                        2
                                                                ).toFixed(2),
                                                            )
                                                        }
                                                        className={`hidden sm:block p-2 text-left rounded-lg border transition-all cursor-pointer ${
                                                            Math.abs(
                                                                currentAmount -
                                                                    (currentDue +
                                                                        monthlyRate *
                                                                            2),
                                                            ) < 0.01
                                                                ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs ring-1 ring-indigo-600'
                                                                : 'bg-indigo-50/70 dark:bg-indigo-950/30 text-indigo-900 dark:text-indigo-200 border-indigo-200 dark:border-indigo-800/60 hover:bg-indigo-100/80'
                                                        }`}
                                                    >
                                                        <span className="block text-[10px] font-medium opacity-85">
                                                            +2 Mos Advance
                                                        </span>
                                                        <span className="block text-xs font-bold font-mono mt-0.5">
                                                            ₱
                                                            {(
                                                                currentDue +
                                                                monthlyRate * 2
                                                            ).toLocaleString(
                                                                'en-PH',
                                                                {
                                                                    minimumFractionDigits: 2,
                                                                },
                                                            )}
                                                        </span>
                                                    </button>
                                                </>
                                            )}
                                        </div>

                                        {mergedErrors.amount && (
                                            <p className="text-[11px] text-red-500 font-medium mt-1.5">
                                                {mergedErrors.amount}
                                            </p>
                                        )}
                                    </div>

                                    {/* Live Settlement Breakdown Card */}
                                    {currentAmount > 0 && (
                                        <div
                                            className={`rounded-xl p-2.5 sm:p-3 border space-y-2 transition-all ${
                                                hasOverdue
                                                    ? 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/50'
                                                    : isAdvance
                                                      ? 'bg-indigo-50/50 dark:bg-indigo-950/20 border-indigo-200 dark:border-indigo-900/50'
                                                      : isPartial
                                                        ? 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/50'
                                                        : 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/50'
                                            }`}
                                        >
                                            <div className="flex items-center justify-between gap-1">
                                                <Badge
                                                    variant="outline"
                                                    className={`text-[10px] px-2 py-0.5 font-bold ${
                                                        hasOverdue
                                                            ? 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-900/50 dark:text-amber-200'
                                                            : isAdvance
                                                              ? 'bg-indigo-100 text-indigo-900 border-indigo-300 dark:bg-indigo-900/50 dark:text-indigo-200'
                                                              : isPartial
                                                                ? 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-900/50 dark:text-amber-200'
                                                                : 'bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-900/50 dark:text-emerald-200'
                                                    }`}
                                                >
                                                    {hasOverdue
                                                        ? `Settling Overdue (${breakdown.months.length} Month${breakdown.months.length > 1 ? 's' : ''})`
                                                        : isAdvance
                                                          ? `Advance Payment (${breakdown.months.length} Months)`
                                                          : isPartial
                                                            ? 'Partial Installment'
                                                            : 'Full Settlement'}
                                                </Badge>
                                                <span className="text-xs font-bold text-gray-900 dark:text-white font-mono">
                                                    ₱
                                                    {currentAmount.toLocaleString(
                                                        'en-PH',
                                                        {
                                                            minimumFractionDigits: 2,
                                                        },
                                                    )}
                                                </span>
                                            </div>

                                            {/* Itemized Months List: compact overview on mobile, full breakdown on sm+ */}
                                            <div className="hidden sm:block space-y-1">
                                                {breakdown.months.map(
                                                    (m, i) => (
                                                        <div
                                                            key={i}
                                                            className="flex items-center justify-between text-[11px] py-1 px-2 rounded-lg bg-white/80 dark:bg-black/30 border border-gray-100 dark:border-gray-800/80"
                                                        >
                                                            <div className="flex items-center gap-1.5 min-w-0 truncate">
                                                                <span className="font-semibold text-gray-800 dark:text-gray-200 truncate">
                                                                    {
                                                                        m.monthName
                                                                    }
                                                                </span>
                                                                {m.isOverdue && (
                                                                    <span className="text-[8px] uppercase px-1 py-0.2 rounded bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-200 font-bold shrink-0">
                                                                        Overdue
                                                                    </span>
                                                                )}
                                                                {m.isAdvance && (
                                                                    <span className="text-[8px] uppercase px-1 py-0.2 rounded bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 font-bold shrink-0">
                                                                        Advance
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <div className="flex items-center gap-1 shrink-0 font-mono">
                                                                <span className="font-bold text-gray-900 dark:text-white">
                                                                    ₱
                                                                    {m.amountAllocated.toLocaleString(
                                                                        'en-PH',
                                                                        {
                                                                            minimumFractionDigits: 2,
                                                                        },
                                                                    )}
                                                                </span>
                                                                <span
                                                                    className={`text-[9px] font-semibold ${
                                                                        m.status ===
                                                                        'full'
                                                                            ? 'text-emerald-600 dark:text-emerald-400'
                                                                            : 'text-amber-600 dark:text-amber-400'
                                                                    }`}
                                                                >
                                                                    (
                                                                    {m.status ===
                                                                    'full'
                                                                        ? 'Full'
                                                                        : 'Partial'}
                                                                    )
                                                                </span>
                                                            </div>
                                                        </div>
                                                    ),
                                                )}
                                            </div>

                                            {/* Mobile compact summary string */}
                                            <div className="sm:hidden text-[11px] text-gray-600 dark:text-gray-400 flex items-center justify-between px-1 pt-0.5">
                                                <span className="truncate">
                                                    {breakdown.months
                                                        .map((m) => m.monthName)
                                                        .join(', ')}
                                                </span>
                                                <span className="shrink-0 font-semibold text-gray-900 dark:text-white ml-2">
                                                    {breakdown.fullMonthsCount}{' '}
                                                    full
                                                    {breakdown.hasPartialMonth
                                                        ? ' + 1 partial'
                                                        : ''}
                                                </span>
                                            </div>
                                        </div>
                                    )}
                                </section>

                                {/* Payment Method Selector */}
                                <section className="bg-white dark:bg-[#11141F] rounded-xl border border-gray-200 dark:border-gray-800 shadow-2xs p-3 sm:p-3.5 space-y-2">
                                    <label className="block text-xs font-bold text-gray-900 dark:text-white">
                                        Payment Method
                                    </label>
                                    <div className="grid grid-cols-2 gap-2">
                                        {PAYMENT_METHODS.map((method) => {
                                            const Icon = method.icon;
                                            const isSelected =
                                                formData.paymentMethod ===
                                                method.id;
                                            const isGcash =
                                                method.id === 'gcash';
                                            return (
                                                <button
                                                    key={method.id}
                                                    type="button"
                                                    onClick={() =>
                                                        handleInputChange(
                                                            'paymentMethod',
                                                            method.id,
                                                        )
                                                    }
                                                    className={`relative flex items-center gap-2.5 p-2.5 text-left rounded-xl border transition-all cursor-pointer ${
                                                        isSelected
                                                            ? isGcash
                                                                ? 'bg-blue-50/90 dark:bg-blue-950/40 border-blue-500 shadow-xs ring-2 ring-blue-500/20'
                                                                : 'bg-emerald-50/90 dark:bg-emerald-950/40 border-emerald-500 shadow-xs ring-2 ring-emerald-500/20'
                                                            : 'bg-white dark:bg-[#0B0D14] border-gray-200 dark:border-gray-800 hover:border-gray-300'
                                                    }`}
                                                >
                                                    {isSelected && (
                                                        <CheckCircle2
                                                            className={`absolute top-2 right-2 w-3.5 h-3.5 ${
                                                                isGcash
                                                                    ? 'text-blue-600 dark:text-blue-400'
                                                                    : 'text-emerald-600 dark:text-emerald-400'
                                                            }`}
                                                        />
                                                    )}
                                                    <div
                                                        className={`p-1.5 rounded-lg shrink-0 ${
                                                            isGcash
                                                                ? 'bg-blue-600 text-white shadow-xs'
                                                                : 'bg-emerald-600 text-white shadow-xs'
                                                        }`}
                                                    >
                                                        <Icon className="w-4 h-4" />
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <span className="block text-xs font-bold text-gray-900 dark:text-white">
                                                            {method.label}
                                                        </span>
                                                        <span className="hidden sm:block text-[10px] text-gray-500 dark:text-gray-400 truncate">
                                                            {method.description}
                                                        </span>
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </section>

                                {/* OR #, Payment Date & Ref Details */}
                                <section className="bg-white dark:bg-[#11141F] rounded-xl border border-gray-200 dark:border-gray-800 shadow-2xs p-3 sm:p-3.5 space-y-2.5">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                        {/* OR # is always primary & visible */}
                                        <div>
                                            <div className="flex items-center justify-between mb-1">
                                                <label
                                                    htmlFor="payment_or_number"
                                                    className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300"
                                                >
                                                    Official Receipt (OR) #
                                                </label>
                                                <div className="flex items-center gap-1">
                                                    {isCheckingOr ? (
                                                        <span className="text-[9px] font-semibold text-amber-600 animate-pulse">
                                                            Checking...
                                                        </span>
                                                    ) : isDuplicateOr ? (
                                                        <span className="text-[9px] font-bold text-rose-600 bg-rose-50 dark:bg-rose-950 px-1 py-0.2 rounded border border-rose-200 dark:border-rose-800">
                                                            Duplicate
                                                        </span>
                                                    ) : (
                                                        <span className="hidden sm:inline-block text-[9px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950 px-1 py-0.2 rounded border border-emerald-200 dark:border-emerald-800">
                                                            {formData.or_number
                                                                ? 'Ready'
                                                                : 'Auto'}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="relative">
                                                <Receipt
                                                    className={`absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 pointer-events-none ${
                                                        isDuplicateOr
                                                            ? 'text-rose-500'
                                                            : 'text-gray-400'
                                                    }`}
                                                />
                                                <input
                                                    id="payment_or_number"
                                                    aria-label="Official Receipt Number"
                                                    type="text"
                                                    value={
                                                        formData.or_number || ''
                                                    }
                                                    onChange={(e) =>
                                                        handleInputChange(
                                                            'or_number',
                                                            e.target.value.toUpperCase(),
                                                        )
                                                    }
                                                    className={`w-full pl-8 pr-2.5 py-1.5 sm:py-1.5 text-xs font-semibold font-mono border rounded-lg bg-white dark:bg-[#0B0D14] text-gray-900 dark:text-white outline-none transition-all placeholder:text-gray-400 ${
                                                        isDuplicateOr
                                                            ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20'
                                                            : 'border-gray-400 dark:border-gray-500 focus:ring-2 focus:ring-emerald-500/30'
                                                    }`}
                                                    placeholder={
                                                        suggestedOr ||
                                                        '5019986 B'
                                                    }
                                                />
                                            </div>
                                            {isDuplicateOr && (
                                                <p className="text-[10px] text-rose-600 dark:text-rose-400 font-semibold mt-1 flex items-center gap-1">
                                                    <AlertCircle className="w-3 h-3 shrink-0" />
                                                    OR # already recorded. Check
                                                    booklet.
                                                </p>
                                            )}
                                        </div>

                                        {/* Advance OR #: only when payment covers future months */}
                                        {hasAdvanceSplit && (
                                            <div className="sm:col-span-2">
                                                <label
                                                    htmlFor="payment_advance_or_number"
                                                    className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300 mb-1"
                                                >
                                                    Advance Payment OR # (future
                                                    months)
                                                </label>
                                                <div className="relative">
                                                    <Receipt
                                                        className={`absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 pointer-events-none ${
                                                            isDuplicateAdvanceOr
                                                                ? 'text-rose-500'
                                                                : 'text-gray-400'
                                                        }`}
                                                    />
                                                    <input
                                                        id="payment_advance_or_number"
                                                        aria-label="Advance Official Receipt Number"
                                                        type="text"
                                                        value={
                                                            formData.advance_or_number ||
                                                            ''
                                                        }
                                                        onChange={(e) =>
                                                            handleInputChange(
                                                                'advance_or_number',
                                                                e.target.value.toUpperCase(),
                                                            )
                                                        }
                                                        className={`w-full pl-8 pr-2.5 py-1.5 text-xs font-semibold font-mono border rounded-lg bg-white dark:bg-[#0B0D14] text-gray-900 dark:text-white outline-none transition-all placeholder:text-gray-400 ${
                                                            isDuplicateAdvanceOr ||
                                                            errors.advance_or_number
                                                                ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20'
                                                                : 'border-gray-400 dark:border-gray-500 focus:ring-2 focus:ring-emerald-500/30'
                                                        }`}
                                                    />
                                                </div>
                                                <p
                                                    className={`text-[10px] font-semibold mt-1 flex items-center gap-1 ${
                                                        isDuplicateAdvanceOr ||
                                                        errors.advance_or_number
                                                            ? 'text-rose-600 dark:text-rose-400'
                                                            : 'text-gray-500'
                                                    }`}
                                                >
                                                    {isDuplicateAdvanceOr ||
                                                    errors.advance_or_number ? (
                                                        <>
                                                            <AlertCircle className="w-3 h-3 shrink-0" />
                                                            {errors.advance_or_number ||
                                                                'OR # already recorded. Check booklet.'}
                                                        </>
                                                    ) : (
                                                        'Auto-follows the first OR (+1). Edit if the next booklet form differs.'
                                                    )}
                                                </p>
                                            </div>
                                        )}

                                        {/* Payment Date: collapsible on mobile */}
                                        <div
                                            className={`${showMoreDetails ? 'block' : 'hidden sm:block'}`}
                                        >
                                            <div className="flex items-center justify-between mb-1">
                                                <label
                                                    htmlFor="payment_date"
                                                    className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300"
                                                >
                                                    Payment Date
                                                </label>
                                            </div>
                                            <div className="relative">
                                                <Calendar
                                                    className={`absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 pointer-events-none ${
                                                        mergedErrors.paymentDate
                                                            ? 'text-red-500'
                                                            : 'text-gray-400'
                                                    }`}
                                                />
                                                <input
                                                    id="payment_date"
                                                    aria-label="Payment Date"
                                                    type="date"
                                                    max={new Date().toLocaleDateString(
                                                        'en-CA',
                                                    )}
                                                    value={formData.paymentDate}
                                                    onChange={(e) =>
                                                        handleInputChange(
                                                            'paymentDate',
                                                            e.target.value,
                                                        )
                                                    }
                                                    className={`w-full pl-8 pr-2.5 py-1.5 text-xs border rounded-lg bg-white dark:bg-[#0B0D14] text-gray-900 dark:text-white outline-none transition-all ${
                                                        mergedErrors.paymentDate
                                                            ? 'border-red-500 ring-2 ring-red-500/20 bg-red-50/20'
                                                            : 'border-gray-400 dark:border-gray-500 focus:ring-2 focus:ring-emerald-500/30'
                                                    }`}
                                                />
                                            </div>
                                            {mergedErrors.paymentDate && (
                                                <p className="text-[10px] text-red-500 font-medium mt-1">
                                                    {mergedErrors.paymentDate}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Ref / Notes: placed below so OR and Payment Date are spacious */}
                                    <div
                                        className={`${showMoreDetails ? 'block' : 'hidden sm:block'}`}
                                    >
                                        <label
                                            htmlFor="payment_notes"
                                            className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300 mb-1"
                                        >
                                            Ref / Notes (Optional)
                                        </label>
                                        <input
                                            id="payment_notes"
                                            aria-label="Reference or notes"
                                            type="text"
                                            value={formData.notes ?? ''}
                                            onChange={(e) =>
                                                handleInputChange(
                                                    'notes',
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full px-2.5 py-1.5 text-xs border border-gray-400 dark:border-gray-500 rounded-lg bg-white dark:bg-[#0B0D14] text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500/30 placeholder:text-gray-400"
                                            placeholder={
                                                formData.paymentMethod ===
                                                'cash'
                                                    ? 'Optional notes...'
                                                    : 'GCash Ref #'
                                            }
                                        />
                                    </div>

                                    {/* Mobile Toggle for Date & Notes */}
                                    <div className="sm:hidden pt-0.5">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowMoreDetails(
                                                    !showMoreDetails,
                                                )
                                            }
                                            className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 hover:text-emerald-600 flex items-center gap-1 transition-colors"
                                        >
                                            <span>
                                                {showMoreDetails
                                                    ? 'Hide additional options'
                                                    : '+ Date & Notes'}
                                            </span>
                                            {showMoreDetails ? (
                                                <ChevronUp className="w-3 h-3" />
                                            ) : (
                                                <ChevronDown className="w-3 h-3" />
                                            )}
                                        </button>
                                    </div>

                                    {/* Optional Receipt Preview Accordion: desktop/tablet only */}
                                    <div className="hidden sm:block pt-1">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowReceiptPreview(
                                                    !showReceiptPreview,
                                                )
                                            }
                                            className="text-xs font-semibold text-gray-600 dark:text-gray-400 hover:text-emerald-700 dark:hover:text-emerald-300 flex items-center gap-1.5 transition-colors cursor-pointer"
                                        >
                                            <Eye className="w-3.5 h-3.5" />
                                            <span>
                                                {showReceiptPreview
                                                    ? 'Hide Receipt Preview'
                                                    : 'Preview AF 51 Official Receipt'}
                                            </span>
                                            {showReceiptPreview ? (
                                                <ChevronUp className="w-3.5 h-3.5" />
                                            ) : (
                                                <ChevronDown className="w-3.5 h-3.5" />
                                            )}
                                        </button>

                                        {showReceiptPreview && (
                                            <div className="mt-3 p-3 rounded-xl border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/40 dark:bg-emerald-950/20 flex justify-center overflow-x-auto animate-in fade-in duration-200">
                                                <div className="bg-white p-2 rounded shadow-sm">
                                                    <OfficialReceipt
                                                        receiptNumber={
                                                            formData.or_number ||
                                                            suggestedOr ||
                                                            '5019981 B'
                                                        }
                                                        paymentDate={
                                                            formData.paymentDate
                                                                ? formatFilipinoDate(
                                                                      formData.paymentDate,
                                                                  )
                                                                : new Date().toLocaleDateString(
                                                                      'en-US',
                                                                  )
                                                        }
                                                        payorName={
                                                            payment.vendorName
                                                        }
                                                        stallInfo={
                                                            payment.stallNumber
                                                                ? `Stall #${payment.stallNumber}${payment.establishment ? ` (${payment.establishment})` : ''}`
                                                                : undefined
                                                        }
                                                        collections={[
                                                            {
                                                                natureOfCollection: `Monthly Stall Rental${payment.stallNumber ? ` (Stall ${payment.stallNumber})` : ''}`,
                                                                accountCode:
                                                                    '642-01',
                                                                amount: currentAmount,
                                                            },
                                                        ]}
                                                        totalAmount={
                                                            currentAmount
                                                        }
                                                        amountInWords={
                                                            wordsAmount
                                                        }
                                                        paymentMethod={
                                                            formData.paymentMethod
                                                        }
                                                        collectionOfficer="COLLECTING OFFICER"
                                                        officeName="OFFICE OF THE TREASURER"
                                                        locationName="Municipality of Balingasag, Misamis Oriental"
                                                    />
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </section>
                            </div>

                            {/* Sticky Action Footer */}
                            <div className="shrink-0 flex items-center justify-between gap-2 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-[#11141F] px-3.5 sm:px-4 py-2.5 sm:py-3">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={safeClose}
                                    disabled={effectiveLoading}
                                    className="h-9 px-3 text-xs font-semibold cursor-pointer rounded-xl shrink-0"
                                >
                                    Cancel
                                </Button>

                                <div className="flex items-center gap-1.5 sm:gap-2 flex-1 sm:flex-none justify-end min-w-0">
                                    <Button
                                        type="submit"
                                        disabled={
                                            effectiveLoading ||
                                            currentAmount <= 0 ||
                                            currentAmount > 100000 ||
                                            isDuplicateOr ||
                                            isDuplicateAdvanceOr ||
                                            isCheckingOr
                                        }
                                        className="h-9 px-3 sm:px-4 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer shadow-xs rounded-xl gap-1.5 flex-1 sm:flex-none justify-center min-w-0 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <FileText className="w-3.5 h-3.5 shrink-0" />
                                        <span className="truncate font-mono">
                                            Review & Collect ₱
                                            {currentAmount > 0
                                                ? currentAmount.toLocaleString(
                                                      'en-PH',
                                                      {
                                                          minimumFractionDigits: 2,
                                                      },
                                                  )
                                                : '0.00'}
                                        </span>
                                    </Button>
                                </div>
                            </div>
                        </form>
                    )}

                    {/* STEP 2: FULL PRE-SUBMISSION REVIEW & OR PREVIEW (IF REQUESTED) */}
                    {step === 'review' && (
                        <form
                            onSubmit={handleSubmit}
                            className="flex flex-col flex-1 min-h-0"
                        >
                            {/* Mobile Segmented Toggle */}
                            <div className="lg:hidden shrink-0 px-3.5 pt-3 pb-1 bg-gray-50 dark:bg-[#0B0D14]">
                                <div className="grid grid-cols-2 p-1 bg-gray-200/70 dark:bg-gray-800/70 rounded-xl">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setReviewMobileTab('summary')
                                        }
                                        className={`py-1.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                                            reviewMobileTab === 'summary'
                                                ? 'bg-white dark:bg-[#11141F] text-emerald-700 dark:text-emerald-400 shadow-xs'
                                                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900'
                                        }`}
                                    >
                                        <FileText className="w-3.5 h-3.5" />
                                        <span>Summary</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setReviewMobileTab('receipt')
                                        }
                                        className={`py-1.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                                            reviewMobileTab === 'receipt'
                                                ? 'bg-white dark:bg-[#11141F] text-emerald-700 dark:text-emerald-400 shadow-xs'
                                                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900'
                                        }`}
                                    >
                                        <Receipt className="w-3.5 h-3.5" />
                                        <span>Official Receipt</span>
                                    </button>
                                </div>
                            </div>

                            <div className="flex-1 overflow-y-auto overscroll-contain p-3.5 sm:p-5 space-y-3">
                                {serverError && (
                                    <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-xl text-xs font-semibold text-red-700 dark:text-red-300 flex items-start gap-2 shadow-2xs">
                                        <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                                        <div className="flex-1">
                                            <p className="font-bold">
                                                Payment Error
                                            </p>
                                            <p className="font-normal text-red-600 dark:text-red-300 mt-0.5 leading-relaxed">
                                                {serverError}
                                            </p>
                                        </div>
                                    </div>
                                )}

                                <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
                                    {/* LEFT COLUMN (Summary & Breakdown) */}
                                    <div
                                        className={`space-y-3 lg:col-span-5 ${reviewMobileTab === 'summary' ? 'block' : 'hidden lg:block'}`}
                                    >
                                        <div className="bg-white dark:bg-[#11141F] rounded-xl border border-gray-200 dark:border-gray-800 shadow-2xs p-3.5 space-y-3">
                                            <div className="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-gray-800">
                                                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">
                                                    Transaction Summary
                                                </h4>
                                                <Badge
                                                    variant="outline"
                                                    className={`text-[10px] px-2 py-0.5 font-bold ${
                                                        isAdvance
                                                            ? 'bg-indigo-100 text-indigo-800 border-indigo-300'
                                                            : isPartial
                                                              ? 'bg-amber-100 text-amber-800 border-amber-300'
                                                              : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                                    }`}
                                                >
                                                    {isAdvance
                                                        ? 'Advance Payment'
                                                        : isPartial
                                                          ? 'Partial'
                                                          : 'Full Payment'}
                                                </Badge>
                                            </div>

                                            <div className="space-y-2 text-xs">
                                                <div className="flex justify-between py-0.5">
                                                    <span className="text-gray-500">
                                                        Payor / Vendor
                                                    </span>
                                                    <span className="font-bold text-gray-900 dark:text-white truncate max-w-[180px] text-right">
                                                        {payment.vendorName}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between py-0.5">
                                                    <span className="text-gray-500">
                                                        Stall Assigned
                                                    </span>
                                                    <span className="font-bold text-gray-900 dark:text-white">
                                                        {payment.stallNumber
                                                            ? `Stall #${payment.stallNumber}`
                                                            : 'N/A'}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between py-0.5">
                                                    <span className="text-gray-500">
                                                        Payment Date
                                                    </span>
                                                    <span className="font-medium text-gray-900 dark:text-white">
                                                        {formattedPaymentDate}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between py-0.5">
                                                    <span className="text-gray-500">
                                                        Payment Method
                                                    </span>
                                                    <span className="font-bold text-gray-900 dark:text-white">
                                                        {formData.paymentMethod ===
                                                        'gcash'
                                                            ? 'GCash (E-Wallet)'
                                                            : 'Cash (Physical)'}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between py-1.5 border-t border-gray-100 dark:border-gray-800 text-sm">
                                                    <span className="font-bold text-gray-900 dark:text-white">
                                                        Total Amount
                                                    </span>
                                                    <span className="font-extrabold text-emerald-600 dark:text-emerald-400 font-mono">
                                                        ₱
                                                        {currentAmount.toLocaleString(
                                                            'en-PH',
                                                            {
                                                                minimumFractionDigits: 2,
                                                            },
                                                        )}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Months Allocation List */}
                                        <div className="bg-white dark:bg-[#11141F] rounded-xl border border-gray-200 dark:border-gray-800 shadow-2xs p-3.5 space-y-2.5">
                                            <div className="flex items-center justify-between">
                                                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">
                                                    Months Covered (
                                                    {breakdown.months.length})
                                                </h4>
                                                <span className="text-[11px] text-gray-500 font-medium">
                                                    {breakdown.fullMonthsCount}{' '}
                                                    Full
                                                    {breakdown.hasPartialMonth
                                                        ? ' + 1 Partial'
                                                        : ''}
                                                </span>
                                            </div>

                                            <div className="space-y-1.5 max-h-[180px] overflow-y-auto pr-1">
                                                {breakdown.months.map(
                                                    (m, idx) => (
                                                        <div
                                                            key={idx}
                                                            className="p-2 rounded-lg border border-gray-100 dark:border-gray-800 bg-gray-50/70 dark:bg-[#0B0D14] flex items-center justify-between text-xs"
                                                        >
                                                            <div className="min-w-0 pr-2">
                                                                <p className="font-bold text-gray-900 dark:text-white flex items-center gap-1.5 truncate">
                                                                    <span>
                                                                        {
                                                                            m.monthName
                                                                        }
                                                                    </span>
                                                                    {m.isAdvance && (
                                                                        <span className="text-[8px] uppercase px-1 py-0.2 rounded bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-bold border border-indigo-200 dark:border-indigo-800 shrink-0">
                                                                            Advance
                                                                        </span>
                                                                    )}
                                                                </p>
                                                                <p className="text-[10px] text-gray-500 mt-0.5">
                                                                    {m.status ===
                                                                    'full'
                                                                        ? 'Fully Settled'
                                                                        : `Partial (₱${m.remainingBalance.toFixed(2)} remaining)`}
                                                                </p>
                                                            </div>
                                                            <span className="font-bold text-gray-900 dark:text-white font-mono shrink-0">
                                                                ₱
                                                                {m.amountAllocated.toLocaleString(
                                                                    'en-PH',
                                                                    {
                                                                        minimumFractionDigits: 2,
                                                                    },
                                                                )}
                                                            </span>
                                                        </div>
                                                    ),
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* RIGHT COLUMN: Official Receipt Preview */}
                                    <div
                                        className={`lg:col-span-7 flex justify-center items-start p-2.5 sm:p-4 rounded-xl border border-emerald-200 dark:border-emerald-900/50 bg-gradient-to-b from-emerald-50/80 via-teal-50/40 to-emerald-100/30 dark:from-emerald-950/20 dark:via-transparent dark:to-emerald-950/30 overflow-x-auto select-none ${reviewMobileTab === 'receipt' ? 'block' : 'hidden lg:block'}`}
                                    >
                                        <div className="relative shadow-xl rounded-sm border border-emerald-200 bg-white transition-all mx-auto">
                                            {hasAdvanceSplit && (
                                                <div className="flex gap-1.5 p-1.5 border-b border-emerald-100">
                                                    {(
                                                        [
                                                            [
                                                                'due',
                                                                `OR #${formData.or_number || suggestedOr} · Dues (${formatCurrency(dueTotal)})`,
                                                            ],
                                                            [
                                                                'advance',
                                                                `OR #${formData.advance_or_number || '—'} · Advance (${formatCurrency(advanceTotal)})`,
                                                            ],
                                                        ] as const
                                                    ).map(([key, label]) => (
                                                        <button
                                                            key={key}
                                                            type="button"
                                                            onClick={() =>
                                                                setReviewReceipt(
                                                                    key,
                                                                )
                                                            }
                                                            className={`flex-1 text-[10px] font-bold px-2 py-1 rounded border cursor-pointer transition-colors ${
                                                                reviewReceipt ===
                                                                key
                                                                    ? 'bg-emerald-600 text-white border-emerald-600'
                                                                    : 'bg-white text-emerald-800 border-emerald-300 hover:bg-emerald-50'
                                                            }`}
                                                        >
                                                            {label}
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                            <div className="p-1 sm:p-2 bg-white rounded-xs">
                                                <OfficialReceipt
                                                    receiptNumber={receiptOr}
                                                    paymentDate={
                                                        formData.paymentDate
                                                            ? formatFilipinoDate(
                                                                  formData.paymentDate,
                                                              )
                                                            : new Date().toLocaleDateString(
                                                                  'en-US',
                                                              )
                                                    }
                                                    payorName={
                                                        payment.vendorName
                                                    }
                                                    stallInfo={
                                                        payment.stallNumber
                                                            ? `Stall #${payment.stallNumber}${payment.establishment ? ` (${payment.establishment})` : ''}`
                                                            : undefined
                                                    }
                                                    collections={
                                                        receiptMonths.length >
                                                            1 ||
                                                        (hasAdvanceSplit &&
                                                            receiptMonths.length >
                                                                0)
                                                            ? receiptMonths.map(
                                                                  (m) => ({
                                                                      natureOfCollection: `Monthly Stall Rental (${m.monthName}${m.isAdvance ? ' - Advance' : ''})`,
                                                                      accountCode:
                                                                          '642-01',
                                                                      amount: m.amountAllocated,
                                                                  }),
                                                              )
                                                            : [
                                                                  {
                                                                      natureOfCollection: `Monthly Stall Rental${payment.stallNumber ? ` (Stall ${payment.stallNumber})` : ''}`,
                                                                      accountCode:
                                                                          '642-01',
                                                                      amount: currentAmount,
                                                                  },
                                                              ]
                                                    }
                                                    totalAmount={receiptTotal}
                                                    amountInWords={numberToWords(
                                                        receiptTotal,
                                                    )}
                                                    paymentMethod={
                                                        formData.paymentMethod
                                                    }
                                                    collectionOfficer="COLLECTING OFFICER"
                                                    officeName="OFFICE OF THE TREASURER"
                                                    locationName="Municipality of Balingasag, Misamis Oriental"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Sticky Action Footer */}
                            <div className="shrink-0 flex items-center justify-between gap-2 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-[#11141F] px-3.5 sm:px-4 py-2.5 sm:py-3">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={handleBackToEntry}
                                    disabled={effectiveLoading}
                                    className="h-9 px-3 sm:px-3.5 text-xs font-semibold cursor-pointer rounded-xl gap-1 shrink-0"
                                >
                                    <ArrowLeft className="w-3.5 h-3.5" />
                                    <span>Back</span>
                                </Button>
                                <Button
                                    type="submit"
                                    onClick={handleSubmit}
                                    disabled={effectiveLoading}
                                    className="h-9 px-3.5 sm:px-4 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer shadow-md rounded-xl disabled:opacity-60 disabled:cursor-not-allowed gap-1.5 flex-1 sm:flex-none justify-center min-w-0"
                                >
                                    {effectiveLoading ? (
                                        <>
                                            <div className="animate-spin rounded-full h-3.5 w-3.5 border-2 border-white border-t-transparent shrink-0" />
                                            <span className="truncate">
                                                Recording...
                                            </span>
                                        </>
                                    ) : (
                                        <>
                                            <Receipt className="w-3.5 h-3.5 shrink-0" />
                                            <span className="truncate">
                                                Confirm & Issue OR
                                            </span>
                                        </>
                                    )}
                                </Button>
                            </div>
                        </form>
                    )}
                </DialogContent>
            </Dialog>

            {/* Discard Unsaved Changes Confirmation Modal */}
            <Dialog
                open={showDiscardConfirm}
                onOpenChange={setShowDiscardConfirm}
            >
                <DialogContent
                    showCloseButton={false}
                    className="max-w-[calc(100vw-2rem)] sm:max-w-md p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#11141F] border border-gray-200 dark:border-gray-800 shadow-2xl z-[70]"
                >
                    <div className="flex items-start gap-3.5">
                        <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200/80 dark:border-amber-800/60 text-amber-600 dark:text-amber-400 shrink-0">
                            <AlertCircle className="w-5 h-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <DialogTitle className="text-sm sm:text-base font-bold text-gray-900 dark:text-white">
                                Discard Payment Transaction?
                            </DialogTitle>
                            <DialogDescription className="mt-1.5 text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                                You have unsaved payment details. Are you sure
                                you want to discard this transaction? Any
                                entered details will be lost.
                            </DialogDescription>
                        </div>
                    </div>

                    <div className="mt-5 flex items-center justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setShowDiscardConfirm(false)}
                            className="h-8.5 px-3.5 text-xs font-semibold rounded-xl cursor-pointer"
                        >
                            Keep Editing
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={handleConfirmDiscard}
                            className="h-8.5 px-3.5 text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-xl shadow-xs cursor-pointer"
                        >
                            Discard Transaction
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
