import {
    AlertCircle,
    ArrowLeft,
    Banknote,
    Calendar,
    CheckCircle2,
    CreditCard,
    FileCheck2,
    Printer,
    QrCode,
    Receipt,
    User,
    Wallet,
} from 'lucide-react';
import { useEffect, type ComponentType } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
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
import { formatFilipinoDate } from '../utils';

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
        label: 'Cash (Physical)',
        description: 'Physical cash received at cashier',
        icon: Banknote,
    },
    {
        id: 'gcash',
        label: 'GCash (E-Wallet)',
        description: 'Direct mobile wallet QR / transfer',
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
        suggestedOr,
        isSubmitting,
        setIsSubmitting,
        handleInputChange,
        handleProceedToReview,
        handleBackToEntry,
        handleSubmit,
        handleClose,
    } = useRecordPaymentHandler({ payment, onSubmit, onClose });

    // Reset local submission state if a server error returns
    useEffect(() => {
        if (serverError) {
            setIsSubmitting(false);
        }
    }, [serverError, setIsSubmitting]);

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
    const hasOverdue = overdueBalance > 0;
    const unpaidBills = payment.unpaidBills || [];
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

    const isAdvance = currentAmount > currentDue;
    const isPartial = currentAmount > 0 && currentAmount < currentDue;
    const isExact = currentAmount === currentDue;

    const formattedPaymentDate = formData.paymentDate
        ? new Date(formData.paymentDate).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
          })
        : 'Today';

    const wordsAmount = numberToWords(currentAmount);

    const handlePrint = () => {
        window.print();
    };

    return (
        <Dialog
            open={isOpen}
            onOpenChange={(open) => {
                if (!effectiveLoading && !open) handleClose();
            }}
        >
            <DialogContent
                onPointerDownOutside={(e) => e.preventDefault()}
                onInteractOutside={(e) => e.preventDefault()}
                className={`w-[calc(100vw-1.5rem)] max-h-[94vh] sm:max-h-[92vh] overflow-hidden mx-2 sm:mx-auto bg-gray-50 dark:bg-[#0B0D14] p-0 gap-0 rounded-2xl flex flex-col transition-all duration-300 [&>button]:text-white [&>button]:hover:bg-white/20 [&>button]:hover:opacity-100 ${
                    effectiveLoading
                        ? '[&>button]:pointer-events-none [&>button]:opacity-30'
                        : ''
                } ${
                    step === 'review'
                        ? 'max-w-5xl sm:w-[94vw]'
                        : 'max-w-3xl sm:w-[92vw]'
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

                {/* Header */}
                <DialogHeader className="relative overflow-hidden shrink-0 z-10 px-4 sm:px-6 py-3.5 sm:py-4 border-b border-emerald-400/30 dark:border-emerald-800/50 bg-linear-to-r from-emerald-600 via-teal-600 to-emerald-700">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.18),transparent_40%)]" />
                    <div className="absolute -top-8 right-6 h-24 w-24 rounded-full bg-white/10 blur-2xl" />

                    <div className="relative flex items-center justify-between gap-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                            {step === 'review' ? (
                                <button
                                    type="button"
                                    onClick={handleBackToEntry}
                                    disabled={effectiveLoading}
                                    className="p-1.5 bg-white/15 hover:bg-white/25 disabled:opacity-40 disabled:cursor-not-allowed backdrop-blur-md border border-white/20 rounded-lg text-white transition-colors cursor-pointer"
                                    title="Back to Edit"
                                >
                                    <ArrowLeft className="w-4 h-4" />
                                </button>
                            ) : (
                                <div className="p-2 bg-white/15 backdrop-blur-md border border-white/20 rounded-lg shadow-2xs shrink-0">
                                    <CreditCard className="w-4 h-4 text-white" />
                                </div>
                            )}

                            <div className="min-w-0">
                                <DialogTitle className="text-sm sm:text-base font-bold text-white leading-tight flex items-center gap-2">
                                    {step === 'review'
                                        ? 'Review & Confirm Official Receipt'
                                        : 'Record Stall Rental Payment'}
                                </DialogTitle>
                                <p className="text-[11px] sm:text-xs text-emerald-100 truncate mt-0.5">
                                    {payment.vendorName}
                                    {payment.stallNumber
                                        ? ` · Stall ${payment.stallNumber}`
                                        : ''}
                                    {` · Monthly Rate: ₱${monthlyRate.toLocaleString('en-PH', { minimumFractionDigits: 2 })}`}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                            {step === 'review' && (
                                <Button
                                    type="button"
                                    size="sm"
                                    onClick={handlePrint}
                                    className="h-7 px-2.5 text-[11px] font-bold bg-white text-emerald-800 hover:bg-emerald-50 shadow-xs cursor-pointer"
                                >
                                    <Printer className="w-3.5 h-3.5 mr-1 text-emerald-700" />
                                    <span>Print OR</span>
                                </Button>
                            )}

                            <div className="bg-white/15 backdrop-blur-md border border-white/20 rounded-full px-2.5 py-1">
                                <span className="text-[10px] font-bold text-white uppercase tracking-wider">
                                    {step === 'entry'
                                        ? 'Step 1: Entry'
                                        : 'Step 2: Review'}
                                </span>
                            </div>
                        </div>
                    </div>
                </DialogHeader>

                {/* STEP 1: PAYMENT ENTRY */}
                {step === 'entry' && (
                    <form
                        onSubmit={handleProceedToReview}
                        className="flex flex-col flex-1 min-h-0"
                    >
                        <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6 space-y-4">
                            {/* Server Error Alert Banner */}
                            {serverError && (
                                <div className="p-3.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-xl text-xs font-semibold text-red-700 dark:text-red-300 flex items-start gap-2.5 shadow-2xs animate-in fade-in duration-200">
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

                            {/* Summary Card */}
                            <section className="bg-white dark:bg-[#11141F] rounded-xl border border-gray-200 dark:border-gray-800 shadow-2xs p-4 sm:p-5 space-y-3">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-1.5">
                                        <div className="p-1 bg-emerald-50 dark:bg-emerald-900/20 rounded-md">
                                            <User className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                        </div>
                                        <h3 className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-white">
                                            Account Status
                                        </h3>
                                    </div>
                                    <span className="text-[10px] sm:text-xs font-mono text-gray-500">
                                        Ref #{payment.id}
                                    </span>
                                </div>

                                <div className="grid grid-cols-3 gap-2">
                                    <div className="bg-gray-50 dark:bg-[#0B0D14] rounded-lg p-2 border border-gray-100 dark:border-gray-800/80">
                                        <p className="text-[9px] uppercase tracking-wider font-semibold text-gray-400">
                                            Vendor
                                        </p>
                                        <p className="text-xs font-bold text-gray-900 dark:text-white truncate mt-0.5">
                                            {payment.vendorName}
                                        </p>
                                    </div>
                                    <div className="bg-gray-50 dark:bg-[#0B0D14] rounded-lg p-2 border border-gray-100 dark:border-gray-800/80">
                                        <p className="text-[9px] uppercase tracking-wider font-semibold text-gray-400">
                                            Stall
                                        </p>
                                        <p className="text-xs font-bold text-gray-900 dark:text-white truncate mt-0.5">
                                            {payment.stallNumber || 'N/A'}
                                        </p>
                                    </div>
                                    <div className="bg-emerald-50/60 dark:bg-emerald-950/20 rounded-lg p-2 border border-emerald-100 dark:border-emerald-900/40">
                                        <p className="text-[9px] uppercase tracking-wider font-semibold text-emerald-700 dark:text-emerald-400">
                                            Current Due
                                        </p>
                                        <p className="text-xs font-bold text-emerald-700 dark:text-emerald-300 truncate mt-0.5">
                                            ₱
                                            {currentDue.toLocaleString(
                                                'en-PH',
                                                { minimumFractionDigits: 2 },
                                            )}
                                        </p>
                                    </div>
                                </div>
                            </section>

                            {/* Payment Entry Card */}
                            <section className="bg-white dark:bg-[#11141F] rounded-xl border border-gray-200 dark:border-gray-800 shadow-2xs p-4 sm:p-5 space-y-3.5">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-1.5">
                                        <div className="p-1 bg-emerald-50 dark:bg-emerald-900/20 rounded-md">
                                            <Wallet className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                        </div>
                                        <h3 className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-white">
                                            Payment Amount & Advance Selector
                                        </h3>
                                    </div>
                                </div>

                                {/* Amount Input & Presets */}
                                <div>
                                    <div className="flex items-center justify-between mb-1.5">
                                        <label className="text-[11px] font-semibold text-gray-700 dark:text-gray-300">
                                            Payment Amount (₱)
                                        </label>
                                        <span className="text-[10px] text-gray-400">
                                            Enter any amount or pick a quick
                                            preset
                                        </span>
                                    </div>

                                    <div className="relative mb-2">
                                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-gray-400 dark:text-gray-500 text-base pointer-events-none select-none">
                                            ₱
                                        </span>
                                        <input
                                            type="number"
                                            step="0.01"
                                            autoFocus
                                            value={formData.amount}
                                            onChange={(e) =>
                                                handleInputChange(
                                                    'amount',
                                                    e.target.value,
                                                )
                                            }
                                            className={`w-full pl-8 pr-3 py-2 text-base font-bold border rounded-lg bg-white dark:bg-[#0B0D14] text-gray-900 dark:text-white placeholder:text-gray-400 focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 outline-none transition-all ${
                                                mergedErrors.amount
                                                    ? 'border-red-500'
                                                    : 'border-gray-200 dark:border-gray-700'
                                            }`}
                                            placeholder="0.00"
                                        />
                                    </div>

                                    {/* Quick Presets (Dynamic: Overdue settlement presets vs Advance presets) */}
                                    <div className="flex flex-wrap gap-1.5">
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
                                                    className={`px-2.5 py-1 text-[11px] font-semibold rounded-md border transition-all cursor-pointer ${
                                                        Math.abs(
                                                            currentAmount -
                                                                oldestBillRemaining,
                                                        ) < 0.01
                                                            ? 'bg-amber-600 text-white border-amber-600 shadow-2xs'
                                                            : 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 border-amber-300 dark:border-amber-800 hover:bg-amber-100'
                                                    }`}
                                                    title={
                                                        oldestBillLabel
                                                            ? `Pay ${oldestBillLabel}`
                                                            : 'Pay Oldest Overdue'
                                                    }
                                                >
                                                    Pay Oldest Overdue
                                                    {oldestBillLabel
                                                        ? ` (${oldestBillLabel})`
                                                        : ''}{' '}
                                                    (₱
                                                    {oldestBillRemaining.toLocaleString(
                                                        'en-PH',
                                                        {
                                                            minimumFractionDigits: 2,
                                                        },
                                                    )}
                                                    )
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
                                                    className={`px-2.5 py-1 text-[11px] font-semibold rounded-md border transition-all cursor-pointer ${
                                                        Math.abs(
                                                            currentAmount -
                                                                totalOutstandingBalance,
                                                        ) < 0.01
                                                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                                                            : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100'
                                                    }`}
                                                >
                                                    Pay Total Balance (₱
                                                    {totalOutstandingBalance.toLocaleString(
                                                        'en-PH',
                                                        {
                                                            minimumFractionDigits: 2,
                                                        },
                                                    )}
                                                    )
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
                                                    className={`px-2 py-1 text-[11px] font-medium rounded-md border transition-all cursor-pointer ${
                                                        Math.abs(
                                                            currentAmount -
                                                                oldestBillRemaining *
                                                                    0.5,
                                                        ) < 0.01
                                                            ? 'bg-gray-800 text-white border-gray-800 dark:bg-gray-200 dark:text-gray-900 shadow-2xs'
                                                            : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-200'
                                                    }`}
                                                >
                                                    50% Partial Oldest (₱
                                                    {(
                                                        oldestBillRemaining *
                                                        0.5
                                                    ).toLocaleString('en-PH', {
                                                        minimumFractionDigits: 2,
                                                    })}
                                                    )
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
                                                    className={`px-2 py-1 text-[11px] font-semibold rounded-md border transition-all cursor-pointer ${
                                                        Math.abs(
                                                            currentAmount -
                                                                currentDue,
                                                        ) < 0.01
                                                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                                                            : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100'
                                                    }`}
                                                >
                                                    Current Due (₱
                                                    {currentDue.toLocaleString(
                                                        'en-PH',
                                                        {
                                                            minimumFractionDigits: 2,
                                                        },
                                                    )}
                                                    )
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
                                                    className={`px-2 py-1 text-[11px] font-semibold rounded-md border transition-all cursor-pointer ${
                                                        Math.abs(
                                                            currentAmount -
                                                                (currentDue +
                                                                    monthlyRate),
                                                        ) < 0.01
                                                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                                                            : 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100'
                                                    }`}
                                                >
                                                    +1 Month Advance (₱
                                                    {(
                                                        currentDue + monthlyRate
                                                    ).toLocaleString('en-PH', {
                                                        minimumFractionDigits: 2,
                                                    })}
                                                    )
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleInputChange(
                                                            'amount',
                                                            (
                                                                currentDue +
                                                                monthlyRate * 2
                                                            ).toFixed(2),
                                                        )
                                                    }
                                                    className={`px-2 py-1 text-[11px] font-semibold rounded-md border transition-all cursor-pointer ${
                                                        Math.abs(
                                                            currentAmount -
                                                                (currentDue +
                                                                    monthlyRate *
                                                                        2),
                                                        ) < 0.01
                                                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                                                            : 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100'
                                                    }`}
                                                >
                                                    +2 Months Advance (₱
                                                    {(
                                                        currentDue +
                                                        monthlyRate * 2
                                                    ).toLocaleString('en-PH', {
                                                        minimumFractionDigits: 2,
                                                    })}
                                                    )
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleInputChange(
                                                            'amount',
                                                            (
                                                                currentDue +
                                                                monthlyRate * 3
                                                            ).toFixed(2),
                                                        )
                                                    }
                                                    className={`px-2 py-1 text-[11px] font-semibold rounded-md border transition-all cursor-pointer ${
                                                        Math.abs(
                                                            currentAmount -
                                                                (currentDue +
                                                                    monthlyRate *
                                                                        3),
                                                        ) < 0.01
                                                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                                                            : 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100'
                                                    }`}
                                                >
                                                    +3 Months Advance (₱
                                                    {(
                                                        currentDue +
                                                        monthlyRate * 3
                                                    ).toLocaleString('en-PH', {
                                                        minimumFractionDigits: 2,
                                                    })}
                                                    )
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleInputChange(
                                                            'amount',
                                                            (
                                                                currentDue * 0.5
                                                            ).toFixed(2),
                                                        )
                                                    }
                                                    className={`px-2 py-1 text-[11px] font-medium rounded-md border transition-all cursor-pointer ${
                                                        Math.abs(
                                                            currentAmount -
                                                                currentDue *
                                                                    0.5,
                                                        ) < 0.01
                                                            ? 'bg-gray-800 text-white border-gray-800 dark:bg-gray-200 dark:text-gray-900 shadow-2xs'
                                                            : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-200'
                                                    }`}
                                                >
                                                    50% Partial (₱
                                                    {(
                                                        currentDue * 0.5
                                                    ).toLocaleString('en-PH', {
                                                        minimumFractionDigits: 2,
                                                    })}
                                                    )
                                                </button>
                                            </>
                                        )}
                                    </div>

                                    {mergedErrors.amount && (
                                        <p className="text-[11px] text-red-500 font-medium mt-1">
                                            {mergedErrors.amount}
                                        </p>
                                    )}
                                </div>

                                {/* Live Breakdown Preview */}
                                {currentAmount > 0 && (
                                    <div
                                        className={`rounded-lg p-3 border space-y-2 transition-all ${
                                            hasOverdue
                                                ? 'bg-amber-50/60 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/50'
                                                : isAdvance
                                                  ? 'bg-indigo-50/60 dark:bg-indigo-950/20 border-indigo-200 dark:border-indigo-900/50'
                                                  : isPartial
                                                    ? 'bg-amber-50/60 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/50'
                                                    : 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/50'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-1.5">
                                                <Badge
                                                    variant="outline"
                                                    className={
                                                        hasOverdue
                                                            ? 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-900/50 dark:text-amber-200'
                                                            : isAdvance
                                                              ? 'bg-indigo-100 text-indigo-800 border-indigo-300 dark:bg-indigo-900/50 dark:text-indigo-200'
                                                              : isPartial
                                                                ? 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-900/50 dark:text-amber-200'
                                                                : 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-900/50 dark:text-emerald-200'
                                                    }
                                                >
                                                    {hasOverdue
                                                        ? `🟠 Settling Overdue Envelopes (${breakdown.months.length} Month${breakdown.months.length > 1 ? 's' : ''})`
                                                        : isAdvance
                                                          ? `🟣 Advance Payment (${breakdown.months.length} Months Covered)`
                                                          : isPartial
                                                            ? '🟡 Partial Installment'
                                                            : '🟢 Current Month Full Settlement'}
                                                </Badge>
                                            </div>
                                            <span className="text-xs font-bold text-gray-900 dark:text-white">
                                                Total: ₱
                                                {currentAmount.toLocaleString(
                                                    'en-PH',
                                                    {
                                                        minimumFractionDigits: 2,
                                                    },
                                                )}
                                            </span>
                                        </div>

                                        {/* Itemized Months List */}
                                        <div className="space-y-1.5 pt-1">
                                            {breakdown.months.map((m, i) => (
                                                <div
                                                    key={i}
                                                    className="flex items-center justify-between text-xs py-1 px-2 rounded bg-white/70 dark:bg-black/30 border border-gray-100 dark:border-gray-800"
                                                >
                                                    <span className="font-medium text-gray-800 dark:text-gray-200 flex items-center gap-1.5">
                                                        <span>
                                                            {m.monthName}
                                                        </span>
                                                        {m.isOverdue && (
                                                            <span className="text-[9px] uppercase px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-200 font-bold">
                                                                Overdue
                                                            </span>
                                                        )}
                                                        {m.isAdvance && (
                                                            <span className="text-[9px] uppercase px-1.5 py-0.5 rounded bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 font-bold">
                                                                Advance
                                                            </span>
                                                        )}
                                                        {m.isCurrentMonth && (
                                                            <span className="text-[9px] uppercase px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-200 font-bold">
                                                                Current
                                                            </span>
                                                        )}
                                                    </span>
                                                    <span className="font-semibold text-gray-900 dark:text-white flex items-center gap-1">
                                                        <span>
                                                            ₱
                                                            {m.amountAllocated.toLocaleString(
                                                                'en-PH',
                                                                {
                                                                    minimumFractionDigits: 2,
                                                                },
                                                            )}
                                                        </span>
                                                        <span
                                                            className={`text-[10px] font-bold ${
                                                                m.status ===
                                                                'full'
                                                                    ? 'text-emerald-600'
                                                                    : 'text-amber-600'
                                                            }`}
                                                        >
                                                            (
                                                            {m.status === 'full'
                                                                ? 'Full'
                                                                : `Partial, ₱${m.remainingBalance.toFixed(2)} left`}
                                                            )
                                                        </span>
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Payment Method Cards (Cash & GCash Only) */}
                                <div>
                                    <label className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                                        Payment Method
                                    </label>
                                    <div className="grid grid-cols-2 gap-3">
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
                                                    className={`relative flex items-center gap-3 p-3 text-left rounded-xl border transition-all cursor-pointer ${
                                                        isSelected
                                                            ? isGcash
                                                                ? 'bg-blue-50/90 dark:bg-blue-950/40 border-blue-500 shadow-xs ring-2 ring-blue-500/20'
                                                                : 'bg-emerald-50/90 dark:bg-emerald-950/40 border-emerald-500 shadow-xs ring-2 ring-emerald-500/20'
                                                            : 'bg-white dark:bg-[#0B0D14] border-gray-200 dark:border-gray-800 hover:border-gray-300 hover:bg-gray-50/50 dark:hover:bg-gray-900/50'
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
                                                        className={`p-2 rounded-xl shrink-0 ${
                                                            isGcash
                                                                ? 'bg-blue-600 text-white shadow-xs'
                                                                : 'bg-emerald-600 text-white shadow-xs'
                                                        }`}
                                                    >
                                                        <Icon className="w-5 h-5" />
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <span className="block text-xs font-bold text-gray-900 dark:text-white">
                                                            {method.label}
                                                        </span>
                                                        <span className="block text-[10px] text-gray-500 dark:text-gray-400 truncate">
                                                            {method.description}
                                                        </span>
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* OR Number, Date & Notes */}
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                                    <div>
                                        <div className="flex items-center justify-between mb-1">
                                            <label className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300">
                                                Official Receipt (OR) #
                                            </label>
                                            <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950 px-1 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                                                Auto-Inc
                                            </span>
                                        </div>
                                        <div className="relative">
                                            <Receipt className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
                                            <input
                                                type="text"
                                                value={formData.or_number || ''}
                                                onChange={(e) =>
                                                    handleInputChange(
                                                        'or_number',
                                                        e.target.value,
                                                    )
                                                }
                                                className="w-full pl-8 pr-2.5 py-1.5 text-xs font-semibold border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-[#0B0D14] text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500/30 placeholder:text-gray-400"
                                                placeholder={
                                                    suggestedOr || '5019981 B'
                                                }
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <div className="flex items-center justify-between mb-1">
                                            <label className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300">
                                                Payment Date
                                            </label>
                                            <span className="text-[10px] text-gray-400 font-medium">
                                                Max: Today
                                            </span>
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
                                                        : 'border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-emerald-500/30'
                                                }`}
                                            />
                                        </div>
                                        {mergedErrors.paymentDate ? (
                                            <div className="mt-1.5 p-2 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 rounded-lg flex items-start gap-1.5 animate-in fade-in duration-150">
                                                <AlertCircle className="w-3.5 h-3.5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                                                <p className="text-[11px] leading-tight text-red-700 dark:text-red-300 font-medium">
                                                    {mergedErrors.paymentDate}
                                                </p>
                                            </div>
                                        ) : (
                                            <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-1">
                                                Valid for today or past dates
                                                only.
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300 mb-1">
                                            Ref / Notes (Optional)
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.notes}
                                            onChange={(e) =>
                                                handleInputChange(
                                                    'notes',
                                                    e.target.value,
                                                )
                                            }
                                            className="w-full px-2.5 py-1.5 text-xs border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-[#0B0D14] text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500/30 placeholder:text-gray-400"
                                            placeholder={
                                                formData.paymentMethod ===
                                                'cash'
                                                    ? 'Optional notes...'
                                                    : `Enter ${formData.paymentMethod.toUpperCase()} ref #`
                                            }
                                        />
                                    </div>
                                </div>
                            </section>
                        </div>

                        {/* Footer */}
                        <div className="shrink-0 flex items-center justify-end gap-2 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-[#0B0D14] px-4 py-3">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={handleClose}
                                disabled={loading}
                                className="h-9 text-xs font-semibold cursor-pointer"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={loading || currentAmount <= 0}
                                className="h-9 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 cursor-pointer"
                            >
                                <FileCheck2 className="w-3.5 h-3.5 mr-1" />
                                Proceed to Review & OR Preview
                            </Button>
                        </div>
                    </form>
                )}

                {/* STEP 2: PRE-SUBMISSION REVIEW & OR PREVIEW */}
                {step === 'review' && (
                    <form
                        onSubmit={handleSubmit}
                        className="flex flex-col flex-1 min-h-0"
                    >
                        <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-3">
                            {serverError && (
                                <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-xl text-xs font-semibold text-red-700 dark:text-red-300 flex items-start gap-2.5 shadow-2xs">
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

                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                                {/* LEFT COLUMN (5 cols): Summary & Month Allocation Breakdown */}
                                <div className="lg:col-span-5 space-y-3.5">
                                    <div className="bg-white dark:bg-[#11141F] rounded-xl border border-gray-200 dark:border-gray-800 shadow-2xs p-3.5 space-y-3">
                                        <div className="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-gray-800">
                                            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">
                                                Transaction Summary
                                            </h4>
                                            <Badge
                                                variant="outline"
                                                className={
                                                    isAdvance
                                                        ? 'bg-indigo-100 text-indigo-800 border-indigo-300'
                                                        : isPartial
                                                          ? 'bg-amber-100 text-amber-800 border-amber-300'
                                                          : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                                }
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
                                                <span className="font-bold text-gray-900 dark:text-white">
                                                    {payment.vendorName}
                                                </span>
                                            </div>
                                            <div className="flex justify-between py-0.5">
                                                <span className="text-gray-500">
                                                    Stall Assigned
                                                </span>
                                                <span className="font-bold text-gray-900 dark:text-white">
                                                    {payment.stallNumber}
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
                                                <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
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
                                                {breakdown.fullMonthsCount} Full
                                                {breakdown.hasPartialMonth
                                                    ? ' + 1 Partial'
                                                    : ''}
                                            </span>
                                        </div>

                                        <div className="space-y-1.5">
                                            {breakdown.months.map((m, idx) => (
                                                <div
                                                    key={idx}
                                                    className="p-2.5 rounded-lg border border-gray-100 dark:border-gray-800 bg-gray-50/70 dark:bg-[#0B0D14] flex items-center justify-between text-xs"
                                                >
                                                    <div>
                                                        <p className="font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                                                            {m.monthName}
                                                            {m.isAdvance && (
                                                                <span className="text-[9px] uppercase px-1 py-0.2 rounded bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-bold border border-indigo-200 dark:border-indigo-800">
                                                                    Advance
                                                                </span>
                                                            )}
                                                        </p>
                                                        <p className="text-[10px] text-gray-500 mt-0.5">
                                                            {m.status === 'full'
                                                                ? '🟢 Fully Settled'
                                                                : `🟡 Partial (₱${m.remainingBalance.toFixed(2)} Balance Remaining)`}
                                                        </p>
                                                    </div>
                                                    <span className="font-bold text-gray-900 dark:text-white">
                                                        ₱
                                                        {m.amountAllocated.toLocaleString(
                                                            'en-PH',
                                                            {
                                                                minimumFractionDigits: 2,
                                                            },
                                                        )}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* RIGHT COLUMN: Official Receipt (OR) Component Stage */}
                                <div className="lg:col-span-7 flex justify-center items-start p-3 sm:p-4 rounded-xl border border-emerald-200 dark:border-emerald-900/50 bg-gradient-to-b from-emerald-50/80 via-teal-50/40 to-emerald-100/30 dark:from-emerald-950/20 dark:via-transparent dark:to-emerald-950/30 overflow-x-auto select-none">
                                    <div className="relative shadow-xl rounded-sm border border-emerald-200 bg-white transition-all">
                                        <div className="p-1 sm:p-2 bg-white rounded-xs">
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
                                                payorName={payment.vendorName}
                                                stallInfo={
                                                    payment.stallNumber
                                                        ? `Stall #${payment.stallNumber}${payment.establishment ? ` (${payment.establishment})` : ''}`
                                                        : undefined
                                                }
                                                collections={
                                                    breakdown.months.length > 1
                                                        ? breakdown.months.map(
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
                                                totalAmount={currentAmount}
                                                amountInWords={wordsAmount}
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

                        {/* Footer */}
                        <div className="shrink-0 flex items-center justify-between border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-[#0B0D14] px-4 sm:px-6 py-3">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={handleBackToEntry}
                                disabled={effectiveLoading}
                                className="h-9 text-xs font-semibold cursor-pointer"
                            >
                                <ArrowLeft className="w-3.5 h-3.5 mr-1" />
                                Back to Edit
                            </Button>
                            <Button
                                type="submit"
                                onClick={handleSubmit}
                                disabled={effectiveLoading}
                                className="h-9 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 cursor-pointer shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
                            >
                                {effectiveLoading ? (
                                    <span className="flex items-center gap-1.5">
                                        <div className="animate-spin rounded-full h-3.5 w-3.5 border-2 border-white border-t-transparent" />
                                        Recording & Generating OR...
                                    </span>
                                ) : (
                                    <span className="flex items-center gap-1.5">
                                        <Receipt className="w-3.5 h-3.5 mr-1" />
                                        Confirm & Issue Official Receipt
                                    </span>
                                )}
                            </Button>
                        </div>
                    </form>
                )}
            </DialogContent>
        </Dialog>
    );
}
