import {
    Calendar,
    CreditCard,
    DollarSign,
    FileText,
    Receipt,
    User,
    Wallet,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    type RecordPaymentData,
    useRecordPaymentHandler,
} from '../handler/RecordPaymentHandler';
import type { Payment } from '../payment_types';

interface ProcessPaymentModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: RecordPaymentData) => void;
    payment: Payment | null;
    loading?: boolean;
}

const PAYMENT_METHOD_LABELS: Record<string, string> = {
    cash: 'Cash',
    gcash: 'GCash',
    bank_transfer: 'Bank Transfer',
    check: 'Check',
};

export default function ProcessPaymentModal({
    isOpen,
    onClose,
    onSubmit,
    payment,
    loading = false,
}: ProcessPaymentModalProps) {
    const { formData, errors, handleInputChange, handleSubmit, handleClose } =
        useRecordPaymentHandler({ payment, onSubmit, onClose });

    if (!isOpen || !payment) return null;

    const hasBalance = !!payment.balance && payment.balance > 0;
    const maxAmount = hasBalance ? payment.balance! : payment.amount;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl w-[calc(100vw-1.5rem)] sm:w-[95vw] max-h-[92vh] sm:max-h-[90vh] overflow-hidden mx-3 sm:mx-4 bg-gray-50 dark:bg-[#0B0D14] p-0 gap-0 rounded-xl flex flex-col [&>button]:text-white [&>button]:hover:bg-white/20 [&>button]:hover:opacity-100">
                {/* Fixed Header */}
                <DialogHeader className="relative overflow-hidden shrink-0 z-10 px-3.5 sm:px-6 py-3.5 sm:py-4 border-b border-emerald-400/30 dark:border-emerald-800/50 bg-linear-to-r from-emerald-500 via-emerald-600 to-teal-600">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.18),transparent_40%)]" />
                    <div className="absolute -top-8 right-6 h-24 w-24 rounded-full bg-white/10 blur-2xl" />
                    <div className="absolute bottom-0 left-8 h-16 w-16 rounded-full bg-teal-300/15 blur-xl" />

                    <div className="relative flex items-start sm:items-center justify-between gap-3">
                        <div className="flex items-start sm:items-center gap-2.5 sm:gap-3 min-w-0">
                            <div className="p-2 sm:p-2.5 bg-white/15 backdrop-blur-md border border-white/20 rounded-xl shadow-sm shrink-0">
                                <CreditCard className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                            </div>
                            <div className="min-w-0">
                                <DialogTitle className="text-base sm:text-xl font-semibold text-white leading-tight">
                                    Record Payment
                                </DialogTitle>
                                <p className="text-xs sm:text-sm text-emerald-100 truncate mt-0.5">
                                    {payment.vendorName}
                                    {payment.stallNumber
                                        ? ` · Stall ${payment.stallNumber}`
                                        : ''}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 bg-white/10 backdrop-blur-md border border-white/15 rounded-full px-2.5 sm:px-3 py-1 sm:py-1.5">
                            <span className="relative flex h-2 w-2">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-200 opacity-75" />
                                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-200" />
                            </span>
                            <span className="text-[10px] sm:text-[11px] font-medium text-white whitespace-nowrap">
                                Recording
                            </span>
                        </div>
                    </div>
                </DialogHeader>

                <form
                    onSubmit={handleSubmit}
                    className="flex flex-col flex-1 min-h-0"
                >
                    <div className="flex-1 overflow-y-auto overscroll-contain p-3.5 sm:p-6 space-y-3.5 sm:space-y-4">
                        {/* Payment Summary Card */}
                        <section className="bg-white dark:bg-[#11141F] rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm dark:shadow-none p-3.5 sm:p-5 space-y-3 sm:space-y-4">
                            <div className="flex items-center gap-2">
                                <div className="p-1.5 bg-emerald-50 dark:bg-emerald-900/20 rounded-md">
                                    <User className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                                </div>
                                <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                                    Payment Details
                                </h3>
                            </div>

                            <div className="grid grid-cols-2 gap-2 sm:gap-3">
                                <div className="bg-gray-50 dark:bg-[#0B0D14] rounded-lg px-2.5 sm:px-3 py-2 sm:py-2.5 border border-gray-100 dark:border-gray-800 min-w-0">
                                    <p className="text-[10px] sm:text-[11px] uppercase tracking-wide text-gray-400 dark:text-gray-500 mb-0.5">
                                        Vendor
                                    </p>
                                    <p className="text-xs sm:text-sm font-medium text-gray-900 dark:text-white truncate">
                                        {payment.vendorName}
                                    </p>
                                </div>
                                <div className="bg-gray-50 dark:bg-[#0B0D14] rounded-lg px-2.5 sm:px-3 py-2 sm:py-2.5 border border-gray-100 dark:border-gray-800 min-w-0">
                                    <p className="text-[10px] sm:text-[11px] uppercase tracking-wide text-gray-400 dark:text-gray-500 mb-0.5">
                                        Stall
                                    </p>
                                    <p className="text-xs sm:text-sm font-medium text-gray-900 dark:text-white truncate">
                                        {payment.stallNumber || 'N/A'}
                                    </p>
                                </div>
                                <div className="bg-gray-50 dark:bg-[#0B0D14] rounded-lg px-2.5 sm:px-3 py-2 sm:py-2.5 border border-gray-100 dark:border-gray-800 min-w-0">
                                    <p className="text-[10px] sm:text-[11px] uppercase tracking-wide text-gray-400 dark:text-gray-500 mb-0.5">
                                        Amount Due
                                    </p>
                                    <p className="text-xs sm:text-sm font-medium text-gray-900 dark:text-white truncate">
                                        ₱{payment.amount.toLocaleString()}
                                    </p>
                                </div>
                                {hasBalance && (
                                    <div className="bg-amber-50 dark:bg-amber-900/10 rounded-lg px-2.5 sm:px-3 py-2 sm:py-2.5 border border-amber-200 dark:border-amber-900/40 min-w-0">
                                        <p className="text-[10px] sm:text-[11px] uppercase tracking-wide text-amber-600 dark:text-amber-400 mb-0.5">
                                            Balance
                                        </p>
                                        <p className="text-xs sm:text-sm font-medium text-amber-700 dark:text-amber-400 truncate">
                                            ₱{payment.balance!.toLocaleString()}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </section>

                        {/* Payment Input Card */}
                        <section className="bg-white dark:bg-[#11141F] rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm dark:shadow-none p-3.5 sm:p-5 space-y-3 sm:space-y-4">
                            <div className="flex items-center gap-2">
                                <div className="p-1.5 bg-emerald-50 dark:bg-emerald-900/20 rounded-md">
                                    <Wallet className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                                </div>
                                <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                                    Payment Information
                                </h3>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">
                                        Payment Amount
                                    </label>
                                    <div className="relative">
                                        <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={formData.amount}
                                            onChange={(e) =>
                                                handleInputChange(
                                                    'amount',
                                                    e.target.value,
                                                )
                                            }
                                            className={`w-full pl-9 pr-3 py-2.5 sm:py-2 text-sm border rounded-lg bg-white dark:bg-[#0B0D14] text-gray-900 dark:text-white placeholder:text-gray-400 focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 outline-none transition-shadow ${
                                                errors.amount
                                                    ? 'border-red-500'
                                                    : 'border-gray-200 dark:border-gray-700'
                                            }`}
                                            placeholder="0.00"
                                            max={maxAmount}
                                        />
                                    </div>
                                    {errors.amount && (
                                        <p className="text-xs text-red-500 mt-1">
                                            {errors.amount}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">
                                        Payment Date
                                    </label>
                                    <div className="relative">
                                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
                                        <input
                                            type="date"
                                            value={formData.paymentDate}
                                            onChange={(e) =>
                                                handleInputChange(
                                                    'paymentDate',
                                                    e.target.value,
                                                )
                                            }
                                            className={`w-full pl-9 pr-3 py-2.5 sm:py-2 text-sm border rounded-lg bg-white dark:bg-[#0B0D14] text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 outline-none transition-shadow ${
                                                errors.paymentDate
                                                    ? 'border-red-500'
                                                    : 'border-gray-200 dark:border-gray-700'
                                            }`}
                                        />
                                    </div>
                                    {errors.paymentDate && (
                                        <p className="text-xs text-red-500 mt-1">
                                            {errors.paymentDate}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">
                                    Payment Method
                                </label>
                                <div className="relative">
                                    <Receipt className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
                                    <select
                                        value={formData.paymentMethod}
                                        onChange={(e) =>
                                            handleInputChange(
                                                'paymentMethod',
                                                e.target.value,
                                            )
                                        }
                                        className={`w-full pl-9 pr-3 py-2.5 sm:py-2 text-sm border rounded-lg bg-white dark:bg-[#0B0D14] text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 outline-none transition-shadow appearance-none ${
                                            errors.paymentMethod
                                                ? 'border-red-500'
                                                : 'border-gray-200 dark:border-gray-700'
                                        }`}
                                    >
                                        <option value="">Select method</option>
                                        {Object.entries(
                                            PAYMENT_METHOD_LABELS,
                                        ).map(([value, label]) => (
                                            <option key={value} value={value}>
                                                {label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                {errors.paymentMethod && (
                                    <p className="text-xs text-red-500 mt-1">
                                        {errors.paymentMethod}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="flex items-center gap-1.5 text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">
                                    <FileText className="w-3.5 h-3.5" />
                                    Notes (Optional)
                                </label>
                                <textarea
                                    value={formData.notes}
                                    onChange={(e) =>
                                        handleInputChange(
                                            'notes',
                                            e.target.value,
                                        )
                                    }
                                    rows={3}
                                    className="w-full px-3 py-2.5 sm:py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-[#0B0D14] text-gray-900 dark:text-white placeholder:text-gray-400 focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 outline-none transition-shadow resize-none"
                                    placeholder="Add notes..."
                                />
                            </div>
                        </section>

                        {/* Amount Summary Strip */}
                        {formData.amount && (
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-0 bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-200 dark:border-emerald-900/40 rounded-xl px-3.5 sm:px-4 py-2.5 sm:py-3">
                                <span className="text-xs sm:text-sm font-medium text-emerald-800 dark:text-emerald-300">
                                    Amount to Process
                                </span>
                                <span className="text-base sm:text-lg font-semibold text-emerald-700 dark:text-emerald-400">
                                    ₱
                                    {Number(formData.amount).toLocaleString(
                                        'en-PH',
                                        {
                                            minimumFractionDigits: 2,
                                            maximumFractionDigits: 2,
                                        },
                                    )}
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Form Actions */}
                    <div className="shrink-0 flex flex-col sm:flex-row justify-end gap-2 sm:gap-3 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-[#0B0D14] px-3.5 sm:px-6 py-3 sm:py-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleClose}
                            disabled={loading}
                            className="w-full sm:w-auto order-2 sm:order-1"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={loading}
                            className="w-full sm:w-auto order-1 sm:order-2 bg-emerald-600 hover:bg-emerald-700"
                        >
                            <CreditCard className="w-4 h-4 mr-2" />
                            {loading ? 'Recording...' : 'Record Payment'}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
