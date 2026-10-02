import {
    AlertCircle,
    ArrowLeft,
    Banknote,
    Calendar,
    CheckCircle2,
    CreditCard,
    FileCheck2,
    FileText,
    Printer,
    QrCode,
    Receipt,
    User,
    Wallet,
    X,
} from 'lucide-react';
import { useEffect, useState, type ComponentType } from 'react';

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
        label: 'Cash',
        description: 'Physical cash received',
        icon: Banknote,
    },
    {
        id: 'gcash',
        label: 'GCash',
        description: 'Mobile QR / transfer',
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
    const [reviewMobileTab, setReviewMobileTab] = useState<
        'summary' | 'receipt'
    >('summary');

    // Reset local submission state if a server error returns or when modal closes / finishes loading
    useEffect(() => {
        if (serverError || !isOpen || !loading) {
            setIsSubmitting(false);
        }
    }, [serverError, isOpen, loading, setIsSubmitting]);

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
                showCloseButton={false}
                onPointerDownOutside={(e) => e.preventDefault()}
                onInteractOutside={(e) => e.preventDefault()}
                className={`w-[calc(100vw-1.25rem)] max-h-[92vh] sm:max-h-[90vh] overflow-hidden bg-gray-50 dark:bg-[#0B0D14] p-0 gap-0 rounded-2xl flex flex-col border border-gray-200/80 dark:border-gray-800 shadow-2xl transition-all duration-300 ${
                    step === 'review'
                        ? 'sm:max-w-2xl lg:max-w-4xl'
                        : 'sm:max-w-lg lg:max-w-2xl'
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

                {/* Clean, Mobile-First Header */}
                <DialogHeader className="relative overflow-hidden shrink-0 z-10 px-3.5 sm:px-5 py-3 border-b border-emerald-400/30 dark:border-emerald-800/50 bg-linear-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.18),transparent_40%)] pointer-events-none" />
                    <div className="absolute -top-8 right-6 h-24 w-24 rounded-full bg-white/10 blur-2xl pointer-events-none" />

                    <div className="relative flex items-center justify-between gap-2">
                        {/* Title & Icon / Back */}
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                            {step === 'review' ? (
                                <button
                                    type="button"
                                    onClick={handleBackToEntry}
                                    disabled={effectiveLoading}
                                    className="p-1.5 bg-white/15 hover:bg-white/25 disabled:opacity-40 disabled:cursor-not-allowed backdrop-blur-md border border-white/20 rounded-lg text-white transition-colors cursor-pointer shrink-0"
                                    title="Back to Edit"
                                    aria-label="Back to Edit"
                                >
                                    <ArrowLeft className="w-4 h-4" />
                                </button>
                            ) : (
                                <div className="p-1.5 bg-white/15 backdrop-blur-md border border-white/20 rounded-lg shadow-2xs shrink-0">
                                    <CreditCard className="w-4 h-4 text-white" />
                                </div>
                            )}

                            <div className="min-w-0 flex-1">
                                <DialogTitle className="text-xs sm:text-sm font-bold text-white leading-tight truncate">
                                    {step === 'review'
                                        ? 'Review & Issue Official Receipt'
                                        : 'Record Stall Rental Payment'}
                                </DialogTitle>
                                <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] text-emerald-100 font-medium truncate mt-0.5">
                                    <span className="truncate">
                                        {payment.vendorName}
                                    </span>
                                    {payment.stallNumber && (
                                        <>
                                            <span className="opacity-60">
                                                ·
                                            </span>
                                            <span className="shrink-0">
                                                Stall {payment.stallNumber}
                                            </span>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Actions (Step badge, Print, Close) */}
                        <div className="flex items-center gap-1.5 shrink-0">
                            {step === 'review' && (
                                <Button
                                    type="button"
                                    size="sm"
                                    onClick={handlePrint}
                                    className="h-7 px-2 text-[11px] font-bold bg-white text-emerald-800 hover:bg-emerald-50 shadow-xs cursor-pointer border border-white/30"
                                >
                                    <Printer className="w-3.5 h-3.5 sm:mr-1 text-emerald-700" />
                                    <span className="hidden sm:inline">
                                        Print OR
                                    </span>
                                </Button>
                            )}

                            <div className="bg-white/15 backdrop-blur-md border border-white/20 rounded-full px-2 py-0.5">
                                <span className="text-[10px] font-bold text-white uppercase tracking-wider">
                                    {step === 'entry' ? 'Step 1/2' : 'Step 2/2'}
                                </span>
                            </div>

                            <button
                                type="button"
                                onClick={handleClose}
                                disabled={effectiveLoading}
                                className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/20 disabled:opacity-40 transition-colors cursor-pointer shrink-0 ml-0.5"
                                title="Close"
                                aria-label="Close dialog"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </DialogHeader>

                {/* STEP 1: PAYMENT ENTRY */}
                {step === 'entry' && (
                    <form
                        onSubmit={handleProceedToReview}
                        className="flex flex-col flex-1 min-h-0"
                    >
                        <div className="flex-1 overflow-y-auto overscroll-contain p-3.5 sm:p-5 space-y-3 sm:space-y-4">
                            {/* Server Error Alert Banner */}
                            {serverError && (
                                <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-xl text-xs font-semibold text-red-700 dark:text-red-300 flex items-start gap-2 shadow-2xs animate-in fade-in duration-200">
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

                            {/* Clean Account Status Card */}
                            <section className="bg-white dark:bg-[#11141F] rounded-xl border border-gray-200 dark:border-gray-800 shadow-2xs p-3 sm:p-4">
                                <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-gray-100 dark:border-gray-800/80">
                                    <div className="flex items-center gap-1.5 min-w-0">
                                        <div className="p-1 bg-emerald-50 dark:bg-emerald-900/30 rounded-md text-emerald-600 dark:text-emerald-400 shrink-0">
                                            <User className="w-3.5 h-3.5" />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-xs font-bold text-gray-900 dark:text-white truncate">
                                                {payment.vendorName}
                                            </p>
                                            <p className="text-[10px] text-gray-500 truncate">
                                                {payment.stallNumber
                                                    ? `Stall #${payment.stallNumber}`
                                                    : 'No Stall Assigned'}{' '}
                                                · Rate: ₱
                                                {monthlyRate.toLocaleString(
                                                    'en-PH',
                                                    {
                                                        minimumFractionDigits: 2,
                                                    },
                                                )}
                                                /mo
                                            </p>
                                        </div>
                                    </div>
                                    <Badge
                                        variant="outline"
                                        className={`shrink-0 text-[10px] font-semibold px-2 py-0.5 ${
                                            hasOverdue
                                                ? 'bg-amber-50 text-amber-700 border-amber-300 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800'
                                                : 'bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
                                        }`}
                                    >
                                        {hasOverdue
                                            ? 'Has Overdue'
                                            : 'Current Billing'}
                                    </Badge>
                                </div>

                                <div className="grid grid-cols-2 gap-2">
                                    <div className="bg-gray-50 dark:bg-[#0B0D14] rounded-lg p-2.5 border border-gray-100 dark:border-gray-800/80">
                                        <span className="text-[9px] uppercase tracking-wider font-semibold text-gray-400 block">
                                            Monthly Rate
                                        </span>
                                        <span className="text-xs sm:text-sm font-bold text-gray-900 dark:text-white font-mono block mt-0.5">
                                            ₱
                                            {monthlyRate.toLocaleString(
                                                'en-PH',
                                                { minimumFractionDigits: 2 },
                                            )}
                                        </span>
                                    </div>
                                    <div
                                        className={`rounded-lg p-2.5 border ${
                                            hasOverdue
                                                ? 'bg-amber-50/60 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/40 text-amber-900 dark:text-amber-200'
                                                : 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/40 text-emerald-900 dark:text-emerald-200'
                                        }`}
                                    >
                                        <span className="text-[9px] uppercase tracking-wider font-semibold opacity-80 block">
                                            {hasOverdue
                                                ? 'Total Outstanding'
                                                : 'Current Due'}
                                        </span>
                                        <span className="text-xs sm:text-sm font-bold font-mono block mt-0.5">
                                            ₱
                                            {totalOutstandingBalance.toLocaleString(
                                                'en-PH',
                                                { minimumFractionDigits: 2 },
                                            )}
                                        </span>
                                    </div>
                                </div>
                            </section>

                            {/* Clean Amount Input & Quick Preset Chips */}
                            <section className="bg-white dark:bg-[#11141F] rounded-xl border border-gray-200 dark:border-gray-800 shadow-2xs p-3 sm:p-4 space-y-3">
                                <div className="flex items-center justify-between">
                                    <label className="text-xs font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                                        <Wallet className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                        Payment Amount
                                    </label>
                                    <span className="text-[10px] text-gray-400">
                                        Tap preset or enter custom
                                    </span>
                                </div>

                                <div className="relative">
                                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-gray-400 dark:text-gray-500 text-lg pointer-events-none select-none">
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
                                        className={`w-full pl-8 pr-3 py-2 text-lg font-bold font-mono border rounded-xl bg-white dark:bg-[#0B0D14] text-gray-900 dark:text-white placeholder:text-gray-400 focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 outline-none transition-all ${
                                            mergedErrors.amount
                                                ? 'border-red-500'
                                                : 'border-gray-200 dark:border-gray-700'
                                        }`}
                                        placeholder="0.00"
                                    />
                                </div>

                                {/* Clean Quick Preset Grid */}
                                <div>
                                    <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 block mb-1.5">
                                        Quick Presets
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
                                                            ? 'bg-amber-600 text-white border-amber-600 shadow-2xs'
                                                            : 'bg-amber-50/70 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200 border-amber-200 dark:border-amber-800/60 hover:bg-amber-100/80'
                                                    }`}
                                                >
                                                    <span className="block text-[10px] font-medium opacity-80">
                                                        Oldest Overdue
                                                        {oldestBillLabel
                                                            ? ` (${oldestBillLabel})`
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
                                                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                                                            : 'bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200 border-emerald-200 dark:border-emerald-800/60 hover:bg-emerald-100/80'
                                                    }`}
                                                >
                                                    <span className="block text-[10px] font-medium opacity-80">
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
                                                    className={`col-span-2 sm:col-span-1 p-2 text-left rounded-lg border transition-all cursor-pointer ${
                                                        Math.abs(
                                                            currentAmount -
                                                                oldestBillRemaining *
                                                                    0.5,
                                                        ) < 0.01
                                                            ? 'bg-gray-800 text-white border-gray-800 dark:bg-gray-200 dark:text-gray-900 shadow-2xs'
                                                            : 'bg-gray-100/80 dark:bg-gray-800/80 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-200/70'
                                                    }`}
                                                >
                                                    <span className="block text-[10px] font-medium opacity-80">
                                                        50% Partial Oldest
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
                                                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                                                            : 'bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200 border-emerald-200 dark:border-emerald-800/60 hover:bg-emerald-100/80'
                                                    }`}
                                                >
                                                    <span className="block text-[10px] font-medium opacity-80">
                                                        Current Month Due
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
                                                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                                                            : 'bg-indigo-50/70 dark:bg-indigo-950/30 text-indigo-900 dark:text-indigo-200 border-indigo-200 dark:border-indigo-800/60 hover:bg-indigo-100/80'
                                                    }`}
                                                >
                                                    <span className="block text-[10px] font-medium opacity-80">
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
                                                                monthlyRate * 2
                                                            ).toFixed(2),
                                                        )
                                                    }
                                                    className={`p-2 text-left rounded-lg border transition-all cursor-pointer ${
                                                        Math.abs(
                                                            currentAmount -
                                                                (currentDue +
                                                                    monthlyRate *
                                                                        2),
                                                        ) < 0.01
                                                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                                                            : 'bg-indigo-50/70 dark:bg-indigo-950/30 text-indigo-900 dark:text-indigo-200 border-indigo-200 dark:border-indigo-800/60 hover:bg-indigo-100/80'
                                                    }`}
                                                >
                                                    <span className="block text-[10px] font-medium opacity-80">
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
                                                    className={`col-span-2 sm:col-span-3 p-2 text-left rounded-lg border transition-all cursor-pointer ${
                                                        Math.abs(
                                                            currentAmount -
                                                                currentDue *
                                                                    0.5,
                                                        ) < 0.01
                                                            ? 'bg-gray-800 text-white border-gray-800 dark:bg-gray-200 dark:text-gray-900 shadow-2xs'
                                                            : 'bg-gray-100/80 dark:bg-gray-800/80 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-200/70'
                                                    }`}
                                                >
                                                    <span className="block text-[10px] font-medium opacity-80">
                                                        50% Partial Installment
                                                    </span>
                                                    <span className="block text-xs font-bold font-mono mt-0.5">
                                                        ₱
                                                        {(
                                                            currentDue * 0.5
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

                                {/* Live Breakdown Preview Card */}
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
                                                className={`text-[10px] px-2 py-0.5 font-semibold ${
                                                    hasOverdue
                                                        ? 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-900/50 dark:text-amber-200'
                                                        : isAdvance
                                                          ? 'bg-indigo-100 text-indigo-800 border-indigo-300 dark:bg-indigo-900/50 dark:text-indigo-200'
                                                          : isPartial
                                                            ? 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-900/50 dark:text-amber-200'
                                                            : 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-900/50 dark:text-emerald-200'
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

                                        {/* Inline Live Allocation Explanation for Advance / Excess */}
                                        {isAdvance && (
                                            <div className="p-2 rounded-lg bg-indigo-100/70 dark:bg-indigo-950/50 border border-indigo-200/80 dark:border-indigo-800/60 text-[11px] text-indigo-950 dark:text-indigo-200 leading-relaxed font-medium">
                                                <span className="font-bold">₱{currentAmount.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span> entered for <span className="font-bold">₱{currentDue.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span> due → <span className="font-bold text-emerald-700 dark:text-emerald-300">₱{currentDue.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span> applied to Current Month, <span className="font-bold text-indigo-700 dark:text-indigo-300">₱{(currentAmount - currentDue).toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span> applied as Advance Coverage.
                                            </div>
                                        )}

                                        {/* Itemized Months List */}
                                        <div className="space-y-1">
                                            {breakdown.months.map((m, i) => (
                                                <div
                                                    key={i}
                                                    className="flex items-center justify-between text-[11px] py-1 px-2 rounded-lg bg-white/80 dark:bg-black/30 border border-gray-100 dark:border-gray-800/80"
                                                >
                                                    <div className="flex items-center gap-1.5 min-w-0 truncate">
                                                        <span className="font-semibold text-gray-800 dark:text-gray-200 truncate">
                                                            {m.monthName}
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
                                                            {m.status === 'full'
                                                                ? 'Full'
                                                                : `Partial`}
                                                            )
                                                        </span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </section>

                            {/* Clean Payment Method Selector */}
                            <section className="bg-white dark:bg-[#11141F] rounded-xl border border-gray-200 dark:border-gray-800 shadow-2xs p-3 sm:p-4 space-y-2.5">
                                <label className="block text-xs font-bold text-gray-900 dark:text-white">
                                    Payment Method
                                </label>
                                <div className="grid grid-cols-2 gap-2">
                                    {PAYMENT_METHODS.map((method) => {
                                        const Icon = method.icon;
                                        const isSelected =
                                            formData.paymentMethod ===
                                            method.id;
                                        const isGcash = method.id === 'gcash';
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
                                                    <span className="block text-[10px] text-gray-500 dark:text-gray-400 truncate">
                                                        {method.description}
                                                    </span>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </section>

                            {/* Form Details: OR #, Payment Date, Notes */}
                            <section className="bg-white dark:bg-[#11141F] rounded-xl border border-gray-200 dark:border-gray-800 shadow-2xs p-3 sm:p-4 space-y-3">
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                                    <div>
                                        <div className="flex items-center justify-between mb-1">
                                            <label className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300">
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
                                                    <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950 px-1 py-0.2 rounded border border-emerald-200 dark:border-emerald-800">
                                                        {formData.or_number ? 'Ready' : 'Auto'}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <div className="relative">
                                            <Receipt
                                                className={`absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 pointer-events-none ${
                                                    isDuplicateOr ? 'text-rose-500' : 'text-gray-400'
                                                }`}
                                            />
                                            <input
                                                type="text"
                                                value={formData.or_number || ''}
                                                onChange={(e) =>
                                                    handleInputChange(
                                                        'or_number',
                                                        e.target.value,
                                                    )
                                                }
                                                className={`w-full pl-8 pr-2.5 py-1.5 text-xs font-semibold font-mono border rounded-lg bg-white dark:bg-[#0B0D14] text-gray-900 dark:text-white outline-none transition-all placeholder:text-gray-400 ${
                                                    isDuplicateOr
                                                        ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20'
                                                        : 'border-gray-200 dark:border-gray-700 focus:ring-2 focus:ring-emerald-500/30'
                                                }`}
                                                placeholder={
                                                    suggestedOr || '5019981 B'
                                                }
                                            />
                                        </div>
                                        {isDuplicateOr && (
                                            <p className="text-[10px] text-rose-600 dark:text-rose-400 font-semibold mt-1 flex items-center gap-1">
                                                <AlertCircle className="w-3 h-3 shrink-0" />
                                                This OR # is already recorded. Please check your AF 51 booklet.
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <div className="flex items-center justify-between mb-1">
                                            <label className="block text-[11px] font-semibold text-gray-700 dark:text-gray-300">
                                                Payment Date
                                            </label>
                                            <span className="text-[9px] text-gray-400 font-medium">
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
                                        {mergedErrors.paymentDate && (
                                            <p className="text-[10px] text-red-500 font-medium mt-1">
                                                {mergedErrors.paymentDate}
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
                                                    : `Enter GCash Ref #`
                                            }
                                        />
                                    </div>
                                </div>
                            </section>
                        </div>

                        {/* Sticky Action Footer */}
                        <div className="shrink-0 flex items-center justify-between gap-2 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-[#11141F] px-4 py-3">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={handleClose}
                                disabled={loading}
                                className="h-9 px-3.5 text-xs font-semibold cursor-pointer rounded-xl"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={loading || currentAmount <= 0 || isDuplicateOr || isCheckingOr}
                                className="h-9 px-4 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer shadow-xs rounded-xl gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <FileCheck2 className="w-3.5 h-3.5" />
                                <span>Proceed to Review</span>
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
                        {/* Mobile Segmented Toggle (Visible only on screens < lg) */}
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
                                    <span>Summary & Breakdown</span>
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
                                {/* LEFT COLUMN (Summary & Breakdown) - Always shown on lg, or when mobile tab is 'summary' */}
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
                                                className={`text-[10px] px-2 py-0.5 ${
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
                                                    {payment.stallNumber ||
                                                        'N/A'}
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
                                                {breakdown.fullMonthsCount} Full
                                                {breakdown.hasPartialMonth
                                                    ? ' + 1 Partial'
                                                    : ''}
                                            </span>
                                        </div>

                                        <div className="space-y-1.5 max-h-[180px] overflow-y-auto pr-1">
                                            {breakdown.months.map((m, idx) => (
                                                <div
                                                    key={idx}
                                                    className="p-2 rounded-lg border border-gray-100 dark:border-gray-800 bg-gray-50/70 dark:bg-[#0B0D14] flex items-center justify-between text-xs"
                                                >
                                                    <div className="min-w-0 pr-2">
                                                        <p className="font-bold text-gray-900 dark:text-white flex items-center gap-1.5 truncate">
                                                            <span>
                                                                {m.monthName}
                                                            </span>
                                                            {m.isAdvance && (
                                                                <span className="text-[8px] uppercase px-1 py-0.2 rounded bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-bold border border-indigo-200 dark:border-indigo-800 shrink-0">
                                                                    Advance
                                                                </span>
                                                            )}
                                                        </p>
                                                        <p className="text-[10px] text-gray-500 mt-0.5">
                                                            {m.status === 'full'
                                                                ? '🟢 Fully Settled'
                                                                : `🟡 Partial (₱${m.remainingBalance.toFixed(2)} remaining)`}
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
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* RIGHT COLUMN: Official Receipt (OR) Preview - Always shown on lg, or when mobile tab is 'receipt' */}
                                <div
                                    className={`lg:col-span-7 flex justify-center items-start p-2.5 sm:p-4 rounded-xl border border-emerald-200 dark:border-emerald-900/50 bg-gradient-to-b from-emerald-50/80 via-teal-50/40 to-emerald-100/30 dark:from-emerald-950/20 dark:via-transparent dark:to-emerald-950/30 overflow-x-auto select-none ${reviewMobileTab === 'receipt' ? 'block' : 'hidden lg:block'}`}
                                >
                                    <div className="relative shadow-xl rounded-sm border border-emerald-200 bg-white transition-all mx-auto">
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

                        {/* Sticky Action Footer */}
                        <div className="shrink-0 flex items-center justify-between gap-2 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-[#11141F] px-4 py-3">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={handleBackToEntry}
                                disabled={effectiveLoading}
                                className="h-9 px-3.5 text-xs font-semibold cursor-pointer rounded-xl gap-1"
                            >
                                <ArrowLeft className="w-3.5 h-3.5" />
                                <span>Back</span>
                            </Button>
                            <Button
                                type="submit"
                                onClick={handleSubmit}
                                disabled={effectiveLoading}
                                className="h-9 px-4 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer shadow-md rounded-xl disabled:opacity-60 disabled:cursor-not-allowed gap-1.5"
                            >
                                {effectiveLoading ? (
                                    <>
                                        <div className="animate-spin rounded-full h-3.5 w-3.5 border-2 border-white border-t-transparent" />
                                        <span>Recording...</span>
                                    </>
                                ) : (
                                    <>
                                        <Receipt className="w-3.5 h-3.5" />
                                        <span>Confirm & Issue Receipt</span>
                                    </>
                                )}
                            </Button>
                        </div>
                    </form>
                )}
            </DialogContent>
        </Dialog>
    );
}
