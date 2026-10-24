import { router } from '@inertiajs/react';
import {
    Banknote,
    Calendar,
    CheckCircle2,
    CreditCard,
    QrCode,
    Receipt,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useConnectionState } from '@/hooks/useOnlineStatus';
import { enqueueOutboxItem, generateClientUuid } from '@/services/offlineDb';
import type { Payment } from '../payment_types';
import { formatCurrency } from '../utils';

interface ProcessSecurityDepositModalProps {
    isOpen: boolean;
    onClose: () => void;
    payment: Payment | null;
    onSuccess?: (
        payment: Payment,
        amount: number,
        method: string,
        date: string,
        notes?: string,
        orNumber?: string,
    ) => void;
}

export default function ProcessSecurityDepositModal({
    isOpen,
    onClose,
    payment,
    onSuccess,
}: ProcessSecurityDepositModalProps) {
    const { isOnline } = useConnectionState();
    const today = new Date().toISOString().split('T')[0];

    const [paymentDate, setPaymentDate] = useState(today);
    const [paymentMethod, setPaymentMethod] = useState<'cash' | 'gcash'>(
        'cash',
    );
    const [orNumber, setOrNumber] = useState('');
    const [suggestedOr, setSuggestedOr] = useState('5019981 B');
    const [isDuplicateOr, setIsDuplicateOr] = useState(false);
    const [isCheckingOr, setIsCheckingOr] = useState(false);
    const [notes, setNotes] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isReviewStep, setIsReviewStep] = useState(false);

    // Fetch next sequential OR number
    useEffect(() => {
        if (isOpen && typeof navigator !== 'undefined' && navigator.onLine) {
            fetch('/rcc/payment-transaction/next-or-number')
                .then((res) => (res.ok ? res.json() : null))
                .then((data) => {
                    if (data?.next_or_number) {
                        setSuggestedOr(data.next_or_number);
                        setOrNumber((prev) => prev || data.next_or_number);
                    }
                })
                .catch(() => {});
        }
    }, [isOpen]);

    // Debounced check for duplicate OR
    useEffect(() => {
        const trimmed = orNumber?.trim();
        if (
            !trimmed ||
            (typeof navigator !== 'undefined' && !navigator.onLine)
        ) {
            setIsDuplicateOr(false);
            setIsCheckingOr(false);
            return;
        }

        setIsCheckingOr(true);
        const timer = setTimeout(async () => {
            try {
                const res = await fetch(
                    `/rcc/payment-transaction/check-or-number?or_number=${encodeURIComponent(trimmed)}`,
                );
                if (res.ok) {
                    const data = await res.json();
                    setIsDuplicateOr(Boolean(data.is_taken));
                }
            } catch {
                // Ignore network issues
            } finally {
                setIsCheckingOr(false);
            }
        }, 350);

        return () => clearTimeout(timer);
    }, [orNumber]);

    if (!isOpen || !payment) return null;

    const handleProceedToReview = (e: React.FormEvent) => {
        e.preventDefault();
        if (isDuplicateOr || isCheckingOr) {
            toast.error('Please resolve OR number issues before reviewing.');
            return;
        }
        setIsReviewStep(true);
    };

    const handleConfirmFinal = async () => {
        setIsSubmitting(true);

        const currentPayment = payment;
        const effectiveOrNumber = orNumber || suggestedOr;

        if (!isOnline) {
            const clientUuid = generateClientUuid();
            const todayStr = new Date()
                .toISOString()
                .slice(0, 10)
                .replace(/-/g, '');
            const fallbackRef =
                effectiveOrNumber ||
                `DEP-OFF-${todayStr}-${clientUuid.slice(0, 4).toUpperCase()}`;

            await enqueueOutboxItem({
                client_uuid: clientUuid,
                action_type: 'rcc_security_deposit',
                entity_key: `rental:${currentPayment.id}`,
                title: `Deposit: ₱${currentPayment.amount.toLocaleString()} - ${currentPayment.vendorName}`,
                subtitle: `Stall ${currentPayment.stallNumber || 'N/A'} • Ref: ${fallbackRef}`,
                payload: {
                    rental_id: currentPayment.id,
                    amount: currentPayment.amount,
                    payment_method: paymentMethod,
                    payment_date: paymentDate,
                    or_number: effectiveOrNumber || null,
                    notes:
                        notes ||
                        'Security deposit payment for stall occupancy.',
                    payment_tracking_number: fallbackRef,
                },
            });

            setIsSubmitting(false);
            toast.success(
                'Security deposit queued offline! Temporary acknowledgment receipt ready.',
            );
            setIsReviewStep(false);
            onClose();
            if (onSuccess) {
                onSuccess(
                    currentPayment,
                    currentPayment.amount,
                    paymentMethod,
                    paymentDate,
                    notes,
                    fallbackRef,
                );
            }
            return;
        }

        router.post(
            `/rcc/vendors/${payment.vendorId}/record-security-deposit`,
            {
                rental_id: payment.id,
                occupancy_start_date: payment.intendedStartDate || today,
                payment_date: paymentDate,
                payment_method: paymentMethod,
                or_number: effectiveOrNumber,
                notes: notes,
            },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    toast.success('Security deposit recorded successfully!');
                    setIsReviewStep(false);
                    onClose();
                    if (onSuccess) {
                        onSuccess(
                            currentPayment,
                            currentPayment.amount,
                            paymentMethod,
                            paymentDate,
                            notes,
                            effectiveOrNumber,
                        );
                    }
                },
                onError: (errors) => {
                    console.error('Security deposit submission error:', errors);
                    toast.error(
                        'Failed to record security deposit. Please check inputs.',
                    );
                },
                onFinish: () => setIsSubmitting(false),
            },
        );
    };

    return (
        <Dialog
            open={isOpen}
            onOpenChange={(open) => {
                if (!open) {
                    setIsReviewStep(false);
                    onClose();
                }
            }}
        >
            <DialogContent className="max-w-xl w-[calc(100vw-1rem)] sm:w-[95vw] max-h-[94vh] sm:max-h-[88vh] overflow-hidden mx-auto bg-gray-50 dark:bg-[#0B0D14] p-0 gap-0 border border-emerald-200 dark:border-emerald-900/40 rounded-t-2xl sm:rounded-2xl flex flex-col shadow-2xl [&>button]:text-white [&>button]:hover:bg-white/20">
                {/* Header Banner */}
                <DialogHeader className="relative overflow-hidden shrink-0 z-10 px-4 sm:px-6 py-3.5 sm:py-4 border-b border-emerald-400/30 dark:border-emerald-800/50 bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-600">
                    <div className="flex items-center gap-2.5 sm:gap-3">
                        <div className="p-2 sm:p-2.5 bg-white/15 backdrop-blur-md border border-white/20 rounded-xl shadow-xs shrink-0">
                            <CreditCard className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                        </div>
                        <div className="min-w-0">
                            <DialogTitle className="text-base sm:text-lg font-bold text-white truncate">
                                {isReviewStep
                                    ? 'Review & Confirm Security Deposit'
                                    : 'Record Security Deposit Payment'}
                            </DialogTitle>
                            <p className="text-[11px] sm:text-xs text-emerald-100 mt-0.5 truncate">
                                {isReviewStep
                                    ? 'Step 2 of 2: Please verify payment details before recording'
                                    : 'Step 1 of 2: Required 1-month deposit to activate stall tenancy'}
                            </p>
                        </div>
                    </div>
                </DialogHeader>

                {isReviewStep ? (
                    <div className="p-4 sm:p-6 space-y-4 sm:space-y-5 overflow-y-auto max-h-[75vh]">
                        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 text-amber-900 dark:text-amber-200 text-xs">
                            <p className="font-semibold mb-1">
                                ⚠️ Final Legal & Financial Verification
                            </p>
                            <p className="text-amber-800 dark:text-amber-300">
                                This action will permanently post the 1-month
                                security deposit into the treasury ledger and
                                mark the stall as ready for occupancy.
                            </p>
                        </div>

                        {/* Review Summary Card */}
                        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-[#11141F] p-4 space-y-3">
                            <div className="flex justify-between items-center py-1.5 border-b border-gray-100 dark:border-gray-800/60">
                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                    Vendor Name
                                </span>
                                <span className="text-xs font-bold text-gray-900 dark:text-white">
                                    {payment.vendorName}
                                </span>
                            </div>
                            <div className="flex justify-between items-center py-1.5 border-b border-gray-100 dark:border-gray-800/60">
                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                    Stall & Section
                                </span>
                                <span className="text-xs font-bold text-gray-900 dark:text-white">
                                    Stall #{payment.stallNumber} (
                                    {payment.establishment})
                                </span>
                            </div>
                            <div className="flex justify-between items-center py-1.5 border-b border-gray-100 dark:border-gray-800/60">
                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                    Official Receipt (OR) #
                                </span>
                                <span className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400">
                                    {orNumber || suggestedOr}
                                </span>
                            </div>
                            <div className="flex justify-between items-center py-1.5 border-b border-gray-100 dark:border-gray-800/60">
                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                    Payment Method
                                </span>
                                <span className="text-xs font-bold text-gray-900 dark:text-white uppercase">
                                    {paymentMethod}
                                </span>
                            </div>
                            <div className="flex justify-between items-center py-1.5 border-b border-gray-100 dark:border-gray-800/60">
                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                    Payment Date
                                </span>
                                <span className="text-xs font-medium text-gray-900 dark:text-white">
                                    {paymentDate}
                                </span>
                            </div>
                            <div className="flex justify-between items-center pt-2">
                                <span className="text-xs font-bold text-gray-900 dark:text-white">
                                    Deposit Amount
                                </span>
                                <span className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
                                    {formatCurrency(payment.amount)}
                                </span>
                            </div>
                        </div>

                        {/* Review Actions */}
                        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-gray-200 dark:border-gray-800">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setIsReviewStep(false)}
                                disabled={isSubmitting}
                                className="border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 text-xs font-semibold cursor-pointer"
                            >
                                ← Back & Edit
                            </Button>
                            <Button
                                type="button"
                                onClick={handleConfirmFinal}
                                disabled={isSubmitting}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-5 text-xs shadow-xs cursor-pointer disabled:opacity-50"
                            >
                                {isSubmitting ? (
                                    <span className="flex items-center gap-1.5">
                                        <div className="animate-spin rounded-full h-3.5 w-3.5 border-2 border-white border-t-transparent" />
                                        Recording...
                                    </span>
                                ) : (
                                    <span className="flex items-center gap-1.5">
                                        <CheckCircle2 className="w-4 h-4 mr-1" />
                                        Confirm & Record Deposit
                                    </span>
                                )}
                            </Button>
                        </div>
                    </div>
                ) : (
                    <form
                        onSubmit={handleProceedToReview}
                        className="p-4 sm:p-6 space-y-4 sm:space-y-5 overflow-y-auto max-h-[75vh]"
                    >
                        {/* Info Card with Supervisor Approved Occupancy Date */}
                        <div className="p-3.5 rounded-xl bg-white dark:bg-[#11141F] border border-gray-200 dark:border-gray-800 shadow-2xs grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                            <div>
                                <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                                    Vendor
                                </span>
                                <p className="text-sm font-bold text-gray-900 dark:text-white mt-0.5 truncate">
                                    {payment.vendorName}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                    {payment.vendorContact}
                                </p>
                            </div>
                            <div>
                                <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                                    Stall & Section
                                </span>
                                <p className="text-sm font-bold text-gray-900 dark:text-white mt-0.5">
                                    Stall #{payment.stallNumber}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                    {payment.establishment}
                                </p>
                            </div>
                            <div>
                                <span className="text-xs text-gray-500 dark:text-gray-400 font-medium flex items-center gap-1">
                                    <Calendar className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                    Approved Occupancy Date
                                </span>
                                <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400 mt-0.5">
                                    {payment.intendedStartDate ||
                                        'Effective Upon Payment'}
                                </p>
                                <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-600/80 dark:text-emerald-400/80 bg-emerald-50 dark:bg-emerald-950/50 px-1.5 py-0.5 rounded border border-emerald-200/60 dark:border-emerald-800/40">
                                    Set by Market Supervisor
                                </span>
                            </div>
                        </div>

                        {/* Deposit Amount Banner */}
                        <div className="p-3.5 sm:p-4 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/40 flex items-center justify-between">
                            <div>
                                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">
                                    Required Security Deposit (Fixed)
                                </span>
                                <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-300 mt-0.5">
                                    {formatCurrency(payment.amount)}
                                </p>
                                <p className="text-[11px] text-emerald-700/80 dark:text-emerald-300/80 mt-0.5">
                                    Equivalent to 1-month stall rental rate
                                </p>
                            </div>
                            {typeof payment.daysRemaining === 'number' &&
                                !isNaN(payment.daysRemaining) && (
                                    <div className="text-right">
                                        <span className="text-xs text-gray-500 dark:text-gray-400">
                                            Deposit Window
                                        </span>
                                        <p
                                            className={`text-xs font-bold mt-0.5 ${payment.daysRemaining <= 2 ? 'text-rose-600 dark:text-rose-400' : 'text-amber-600 dark:text-amber-400'}`}
                                        >
                                            ⏳ {payment.daysRemaining} Day(s)
                                            Left
                                        </p>
                                    </div>
                                )}
                        </div>

                        {/* Cashier Payment Inputs */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <div className="flex items-center justify-between min-h-[18px]">
                                    <Label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                                        Official Receipt (OR) #
                                    </Label>
                                    <div className="flex items-center gap-1">
                                        {isCheckingOr ? (
                                            <span className="text-[9px] font-semibold text-amber-600 animate-pulse">
                                                Checking...
                                            </span>
                                        ) : isDuplicateOr ? (
                                            <span className="text-[9px] font-bold text-rose-600 bg-rose-50 dark:bg-rose-950 px-1 py-0.5 rounded border border-rose-200 dark:border-rose-800">
                                                Duplicate
                                            </span>
                                        ) : (
                                            <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950 px-1 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                                                {orNumber
                                                    ? 'Ready'
                                                    : 'Auto-Inc'}
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div className="relative">
                                    <Receipt className="w-4 h-4 text-gray-400 absolute left-3 top-2.5 pointer-events-none" />
                                    <Input
                                        type="text"
                                        value={orNumber}
                                        onChange={(e) =>
                                            setOrNumber(
                                                e.target.value.toUpperCase(),
                                            )
                                        }
                                        placeholder={suggestedOr || '5019986 B'}
                                        className={`bg-white dark:bg-[#0B0D14] text-gray-900 dark:text-white text-sm font-mono pl-9 ${
                                            isDuplicateOr
                                                ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20'
                                                : 'border-gray-400 dark:border-gray-500'
                                        }`}
                                    />
                                </div>
                                {isDuplicateOr ? (
                                    <p className="text-[11px] text-rose-600 dark:text-rose-400 font-semibold">
                                        ⚠️ This OR # is already recorded. Please
                                        check your physical AF 51 booklet.
                                    </p>
                                ) : (
                                    <p className="text-[11px] text-gray-500 dark:text-gray-400">
                                        Official Receipt reference number
                                    </p>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <div className="flex items-center justify-between min-h-[18px]">
                                    <Label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                                        Payment Date{' '}
                                        <span className="text-rose-500">*</span>
                                    </Label>
                                </div>
                                <div className="relative">
                                    <Input
                                        type="date"
                                        value={paymentDate}
                                        onChange={(e) =>
                                            setPaymentDate(e.target.value)
                                        }
                                        required
                                        className="bg-white dark:bg-[#0B0D14] border-gray-400 dark:border-gray-500 text-gray-900 dark:text-white text-sm pl-9"
                                    />
                                    <Calendar className="w-4 h-4 text-gray-400 absolute left-3 top-2.5 pointer-events-none" />
                                </div>
                                <p className="text-[11px] text-gray-500 dark:text-gray-400">
                                    Date payment is collected at cashier
                                </p>
                            </div>
                        </div>

                        {/* Payment Method (Cash & GCash Only) */}
                        <div className="space-y-2">
                            <Label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                                Payment Method{' '}
                                <span className="text-rose-500">*</span>
                            </Label>
                            <div className="grid grid-cols-2 gap-3">
                                {[
                                    {
                                        id: 'cash',
                                        label: 'Cash (Physical)',
                                        description: 'Cash payment at cashier',
                                        icon: Banknote,
                                    },
                                    {
                                        id: 'gcash',
                                        label: 'GCash (E-Wallet)',
                                        description: 'Direct mobile wallet QR',
                                        icon: QrCode,
                                    },
                                ].map(
                                    ({
                                        id,
                                        label,
                                        description,
                                        icon: Icon,
                                    }) => {
                                        const isGcash = id === 'gcash';
                                        const isSelected = paymentMethod === id;
                                        return (
                                            <button
                                                key={id}
                                                type="button"
                                                onClick={() =>
                                                    setPaymentMethod(
                                                        id as 'cash' | 'gcash',
                                                    )
                                                }
                                                className={`relative flex items-center gap-3 p-3 text-left rounded-xl border transition-all cursor-pointer ${
                                                    isSelected
                                                        ? isGcash
                                                            ? 'border-blue-500 bg-blue-50/90 text-blue-900 dark:bg-blue-950/40 dark:text-blue-200 dark:border-blue-500 shadow-xs ring-2 ring-blue-500/20'
                                                            : 'border-emerald-600 bg-emerald-50/90 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200 dark:border-emerald-500 shadow-xs ring-2 ring-emerald-500/20'
                                                        : 'border-gray-200 bg-white dark:bg-[#0B0D14] text-gray-700 hover:border-gray-300 hover:bg-gray-50/50 dark:border-gray-700 dark:text-gray-300'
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
                                                        {label}
                                                    </span>
                                                    <span className="block text-[10px] text-gray-500 dark:text-gray-400 truncate">
                                                        {description}
                                                    </span>
                                                </div>
                                            </button>
                                        );
                                    },
                                )}
                            </div>
                        </div>

                        {/* Notes */}
                        <div className="space-y-1.5">
                            <Label className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                                Notes / Official Receipt Reference (Optional)
                            </Label>
                            <textarea
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="Enter OR number or additional notes..."
                                className="w-full rounded-lg p-2.5 bg-white dark:bg-[#0B0D14] border border-gray-400 dark:border-gray-500 text-gray-900 dark:text-white text-xs min-h-[60px] focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
                            />
                        </div>

                        {/* Actions */}
                        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-gray-200 dark:border-gray-800">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={onClose}
                                disabled={isSubmitting}
                                className="border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 text-xs font-semibold cursor-pointer"
                            >
                                Cancel
                            </Button>

                            <Button
                                type="submit"
                                disabled={
                                    isSubmitting ||
                                    isDuplicateOr ||
                                    isCheckingOr
                                }
                                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-5 text-xs shadow-xs cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <span className="flex items-center gap-1.5">
                                    Review Deposit Details →
                                </span>
                            </Button>
                        </div>
                    </form>
                )}
            </DialogContent>
        </Dialog>
    );
}
