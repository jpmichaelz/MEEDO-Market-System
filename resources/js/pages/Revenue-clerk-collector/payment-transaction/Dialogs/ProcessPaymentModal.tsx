import {
    Banknote,
    Building2,
    Calendar,
    CheckCircle2,
    CreditCard,
    FileText,
    QrCode,
    User,
    Wallet,
} from 'lucide-react';
import type { ComponentType } from 'react';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    type RecordPaymentData,
    type RecordPaymentErrors,
    useRecordPaymentHandler,
} from '../handler/RecordPaymentHandler';
import type { Payment } from '../payment_types';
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
    id: 'cash' | 'gcash' | 'bank_transfer';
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
        description: 'Mobile e-wallet transfer',
        icon: QrCode,
    },
    {
        id: 'bank_transfer',
        label: 'Bank Transfer',
        description: 'Online bank deposit/wire',
        icon: Building2,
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
    const { formData, errors, handleInputChange, handleSubmit, handleClose } =
        useRecordPaymentHandler({ payment, onSubmit, onClose });

    // Merge server-side error with local validation errors (server takes priority for amount)
    const mergedErrors: RecordPaymentErrors = {
        ...errors,
        ...(serverError ? { amount: serverError } : {}),
    };

    if (!isOpen || !payment) return null;

    const hasBalance = !!payment.balance && payment.balance > 0;
    const maxAmount = hasBalance ? payment.balance! : payment.amount;

    const currentAmount = parseFloat(formData.amount) || 0;
    const remainingBalance = Math.max(0, maxAmount - currentAmount);
    const isFullyPaid = currentAmount > 0 && remainingBalance === 0;

    const setPresetAmount = (percentage: number) => {
        const calculated = (maxAmount * percentage).toFixed(2);
        handleInputChange('amount', calculated);
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-xl w-[calc(100vw-1rem)] sm:w-[95vw] max-h-[94vh] sm:max-h-[88vh] overflow-hidden mx-2 sm:mx-4 bg-gray-50 dark:bg-[#0B0D14] p-0 gap-0 rounded-t-2xl sm:rounded-xl flex flex-col [&>button]:text-white [&>button]:hover:bg-white/20 [&>button]:hover:opacity-100">
                {/* Fixed Header */}
                <DialogHeader className="relative overflow-hidden shrink-0 z-10 px-3 sm:px-5 py-2.5 sm:py-3.5 border-b border-emerald-400/30 dark:border-emerald-800/50 bg-linear-to-r from-emerald-500 via-emerald-600 to-teal-600">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.18),transparent_40%)]" />
                    <div className="absolute -top-8 right-6 h-24 w-24 rounded-full bg-white/10 blur-2xl" />
                    <div className="absolute bottom-0 left-8 h-16 w-16 rounded-full bg-teal-300/15 blur-xl" />

                    <div className="relative flex items-center justify-between gap-2.5">
                        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                            <div className="p-1.5 sm:p-2 bg-white/15 backdrop-blur-md border border-white/20 rounded-lg shadow-2xs shrink-0">
                                <CreditCard className="w-4 h-4 text-white" />
                            </div>
                            <div className="min-w-0">
                                <DialogTitle className="text-sm sm:text-base font-bold text-white leading-tight">
                                    Record Payment
                                </DialogTitle>
                                <p className="text-[11px] sm:text-xs text-emerald-100 truncate mt-0.5">
                                    {payment.vendorName}
                                    {payment.stallNumber
                                        ? ` · Stall ${payment.stallNumber}`
                                        : ''}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0 bg-white/10 backdrop-blur-md border border-white/15 rounded-full px-2 sm:px-2.5 py-0.5 sm:py-1">
                            <span className="relative flex h-1.5 w-1.5">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-200 opacity-75" />
                                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-200" />
                            </span>
                            <span className="text-[10px] font-medium text-white whitespace-nowrap">
                                Recording
                            </span>
                        </div>
                    </div>
                </DialogHeader>

                <form
                    onSubmit={handleSubmit}
                    className="flex flex-col flex-1 min-h-0"
                >
                    <div className="flex-1 overflow-y-auto overscroll-contain p-2.5 sm:p-4 space-y-2.5 sm:space-y-3">
                        {/* Payment Summary Card */}
                        <section className="bg-white dark:bg-[#11141F] rounded-lg border border-gray-200 dark:border-gray-800 shadow-2xs p-2.5 sm:p-3.5 space-y-2 sm:space-y-3">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-1.5">
                                    <div className="p-1 bg-emerald-50 dark:bg-emerald-900/20 rounded-md">
                                        <User className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                    </div>
                                    <h3 className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-white">
                                        Payment Details
                                    </h3>
                                </div>
                                <span className="text-[10px] sm:text-xs font-medium text-gray-500 dark:text-gray-400">
                                    ID: #{payment.id}
                                </span>
                            </div>

                            <div className="grid grid-cols-3 gap-1.5 sm:gap-2.5">
                                <div className="bg-gray-50 dark:bg-[#0B0D14] rounded-md px-2 py-1.5 sm:px-2.5 sm:py-2 border border-gray-100 dark:border-gray-800 min-w-0">
                                    <p className="text-[9px] sm:text-[10px] uppercase tracking-wide text-gray-400 dark:text-gray-500 mb-0.5">
                                        Vendor
                                    </p>
                                    <p className="text-[11px] sm:text-xs font-medium text-gray-900 dark:text-white truncate">
                                        {payment.vendorName}
                                    </p>
                                </div>
                                <div className="bg-gray-50 dark:bg-[#0B0D14] rounded-md px-2 py-1.5 sm:px-2.5 sm:py-2 border border-gray-100 dark:border-gray-800 min-w-0">
                                    <p className="text-[9px] sm:text-[10px] uppercase tracking-wide text-gray-400 dark:text-gray-500 mb-0.5">
                                        Stall
                                    </p>
                                    <p className="text-[11px] sm:text-xs font-medium text-gray-900 dark:text-white truncate">
                                        {payment.stallNumber || 'N/A'}
                                    </p>
                                </div>
                                <div className="bg-gray-50 dark:bg-[#0B0D14] rounded-md px-2 py-1.5 sm:px-2.5 sm:py-2 border border-gray-100 dark:border-gray-800 min-w-0">
                                    <p className="text-[9px] sm:text-[10px] uppercase tracking-wide text-gray-400 dark:text-gray-500 mb-0.5 truncate">
                                        {hasBalance ? 'Balance' : 'Amount Due'}
                                    </p>
                                    <p className="text-[11px] sm:text-xs font-bold text-emerald-600 dark:text-emerald-400 truncate">
                                        ₱
                                        {maxAmount.toLocaleString('en-PH', {
                                            minimumFractionDigits: 2,
                                        })}
                                    </p>
                                </div>
                            </div>
                        </section>

                        {/* Payment Input Card */}
                        <section className="bg-white dark:bg-[#11141F] rounded-lg border border-gray-200 dark:border-gray-800 shadow-2xs p-2.5 sm:p-3.5 space-y-2.5 sm:space-y-3">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-1.5">
                                    <div className="p-1 bg-emerald-50 dark:bg-emerald-900/20 rounded-md">
                                        <Wallet className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                    </div>
                                    <h3 className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-white">
                                        Payment Entry
                                    </h3>
                                </div>
                            </div>

                            {/* Payment Amount & Presets */}
                            <div>
                                <div className="flex items-center justify-between mb-1">
                                    <label className="block text-[11px] sm:text-xs font-medium text-gray-600 dark:text-gray-400">
                                        Payment Amount
                                    </label>
                                    <div className="flex items-center gap-1">
                                        <button
                                            type="button"
                                            onClick={() => setPresetAmount(1)}
                                            className="px-1.5 py-0.5 text-[10px] font-semibold rounded bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 border border-emerald-200 dark:border-emerald-800 transition-colors"
                                        >
                                            Full (₱{maxAmount.toLocaleString()})
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setPresetAmount(0.5)}
                                            className="px-1.5 py-0.5 text-[10px] font-semibold rounded bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                                        >
                                            50%
                                        </button>
                                    </div>
                                </div>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 font-semibold text-gray-400 dark:text-gray-500 text-sm pointer-events-none select-none">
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
                                        className={`w-full pl-7 pr-3 py-1.5 sm:py-2 text-sm sm:text-base font-bold border rounded-lg bg-white dark:bg-[#0B0D14] text-gray-900 dark:text-white placeholder:text-gray-400 focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 outline-none transition-all ${
                                            mergedErrors.amount
                                                ? 'border-red-500'
                                                : 'border-gray-200 dark:border-gray-700'
                                        }`}
                                        placeholder="0.00"
                                        max={maxAmount}
                                    />
                                </div>
                                {mergedErrors.amount && (
                                    <p className="text-[11px] text-red-500 mt-0.5">
                                        {mergedErrors.amount}
                                    </p>
                                )}
                            </div>

                            {/* Visual Payment Method Cards */}
                            <div>
                                <label className="block text-[11px] sm:text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">
                                    Payment Method
                                </label>
                                <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                                    {PAYMENT_METHODS.map((method) => {
                                        const Icon = method.icon;
                                        const isSelected =
                                            formData.paymentMethod ===
                                            method.id;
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
                                                className={`relative flex flex-col items-center justify-center p-2 sm:p-2.5 text-center rounded-lg border transition-all ${
                                                    isSelected
                                                        ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-500 dark:border-emerald-500 shadow-2xs ring-1 ring-emerald-500/30'
                                                        : 'bg-white dark:bg-[#0B0D14] border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700'
                                                }`}
                                            >
                                                {isSelected && (
                                                    <CheckCircle2 className="absolute top-1.5 right-1.5 w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                                                )}
                                                <div
                                                    className={`p-1.5 rounded-md mb-1 ${
                                                        isSelected
                                                            ? 'bg-emerald-500 text-white'
                                                            : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'
                                                    }`}
                                                >
                                                    <Icon className="w-3.5 h-3.5" />
                                                </div>
                                                <span
                                                    className={`text-[11px] sm:text-xs font-semibold ${
                                                        isSelected
                                                            ? 'text-emerald-900 dark:text-emerald-200'
                                                            : 'text-gray-800 dark:text-gray-200'
                                                    }`}
                                                >
                                                    {method.label}
                                                </span>
                                                <span className="text-[9px] text-gray-400 dark:text-gray-500 hidden sm:block truncate mt-0.5">
                                                    {method.description}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                                {mergedErrors.paymentMethod && (
                                    <p className="text-[11px] text-red-500 mt-0.5 text-center">
                                        {mergedErrors.paymentMethod}
                                    </p>
                                )}
                            </div>

                            {/* Payment Date & Notes Grid on desktop, stacked on mobile */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5">
                                <div>
                                    <label className="block text-[11px] sm:text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                                        Payment Date
                                    </label>
                                    <div className="relative">
                                        <Calendar className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
                                        <input
                                            type="date"
                                            value={formData.paymentDate}
                                            onChange={(e) =>
                                                handleInputChange(
                                                    'paymentDate',
                                                    e.target.value,
                                                )
                                            }
                                            className={`w-full pl-8 pr-2.5 py-1.5 text-xs sm:text-sm border rounded-lg bg-white dark:bg-[#0B0D14] text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 outline-none transition-shadow ${
                                                mergedErrors.paymentDate
                                                    ? 'border-red-500'
                                                    : 'border-gray-200 dark:border-gray-700'
                                            }`}
                                        />
                                    </div>
                                    {mergedErrors.paymentDate && (
                                        <p className="text-[11px] text-red-500 mt-0.5">
                                            {mergedErrors.paymentDate}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="flex items-center gap-1 text-[11px] sm:text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                                        <FileText className="w-3 h-3" />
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
                                        className="w-full px-2.5 py-1.5 text-xs sm:text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-[#0B0D14] text-gray-900 dark:text-white placeholder:text-gray-400 focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 outline-none transition-shadow"
                                        placeholder={
                                            formData.paymentMethod === 'cash'
                                                ? 'Optional notes...'
                                                : `Enter ${formData.paymentMethod.toUpperCase()} ref #`
                                        }
                                    />
                                </div>
                            </div>
                        </section>

                        {/* Enhanced Dynamic Summary & Remaining Balance Strip */}
                        {currentAmount > 0 && (
                            <div className="bg-emerald-50/80 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-800/40 rounded-lg p-2.5 sm:p-3 space-y-1.5">
                                <div className="flex items-center justify-between text-xs">
                                    <span className="font-medium text-emerald-800 dark:text-emerald-300">
                                        Amount to Process
                                    </span>
                                    <span className="font-bold text-emerald-700 dark:text-emerald-400 text-xs sm:text-sm">
                                        ₱
                                        {currentAmount.toLocaleString('en-PH', {
                                            minimumFractionDigits: 2,
                                            maximumFractionDigits: 2,
                                        })}
                                    </span>
                                </div>
                                <div className="pt-1.5 border-t border-emerald-200/60 dark:border-emerald-800/40 flex items-center justify-between text-[11px]">
                                    <span className="text-gray-600 dark:text-gray-400">
                                        Remaining Balance
                                    </span>
                                    <span
                                        className={`font-semibold ${
                                            isFullyPaid
                                                ? 'text-emerald-600 dark:text-emerald-400'
                                                : 'text-amber-600 dark:text-amber-400'
                                        }`}
                                    >
                                        {isFullyPaid
                                            ? '₱0.00 (Fully Paid)'
                                            : `₱${remainingBalance.toLocaleString(
                                                  'en-PH',
                                                  {
                                                      minimumFractionDigits: 2,
                                                      maximumFractionDigits: 2,
                                                  },
                                              )}`}
                                    </span>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Form Actions */}
                    <div className="shrink-0 flex flex-row items-center justify-end gap-2 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-[#0B0D14] px-3 sm:px-5 py-2.5 sm:py-3">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleClose}
                            disabled={loading}
                            className="flex-1 sm:flex-initial h-9 sm:h-9 text-xs font-semibold"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={loading}
                            className="flex-1 sm:flex-initial h-9 sm:h-9 text-xs font-bold bg-emerald-600 hover:bg-emerald-700"
                        >
                            <CreditCard className="w-3.5 h-3.5 mr-1.5" />
                            {loading ? 'Recording...' : 'Record Payment'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
