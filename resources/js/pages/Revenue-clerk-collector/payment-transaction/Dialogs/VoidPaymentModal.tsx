import { router } from '@inertiajs/react';
import {
    AlertTriangle,
    CreditCard,
    Loader2,
    Receipt,
    User,
    X,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';

interface VoidPaymentModalProps {
    isOpen: boolean;
    onClose: () => void;
    paymentId: number | null;
    orNumber?: string | null;
    amount?: number | null;
    vendorName?: string | null;
    onSuccess?: () => void;
}

export default function VoidPaymentModal({
    isOpen,
    onClose,
    paymentId,
    orNumber,
    amount,
    vendorName,
    onSuccess,
}: VoidPaymentModalProps) {
    const [voidReason, setVoidReason] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const formattedOr = orNumber
        ? orNumber.startsWith('#')
            ? orNumber
            : `#${orNumber.replace(/^OR\s*#?/i, '')}`
        : null;

    const handleClose = () => {
        if (isSubmitting) return;
        setVoidReason('');
        setErrorMessage(null);
        onClose();
    };

    const handleConfirmVoid = (e: React.FormEvent) => {
        e.preventDefault();
        if (!paymentId) return;

        const trimmed = voidReason.trim();
        if (trimmed.length < 5) {
            setErrorMessage(
                'Please provide a reason with at least 5 characters explaining why this payment is being voided.',
            );
            return;
        }

        setIsSubmitting(true);
        setErrorMessage(null);

        router.delete(`/rcc/payments/${paymentId}/void`, {
            data: {
                void_reason: trimmed,
            },
            preserveScroll: true,
            preserveState: true,
            onSuccess: (page) => {
                setIsSubmitting(false);
                const flashError = (page?.props as any)?.flash?.error;
                if (flashError) {
                    setErrorMessage(flashError);
                    toast.error(flashError);
                    return;
                }
                toast.success(
                    orNumber
                        ? `Official Receipt #${orNumber} has been successfully voided and reversed in the ledger.`
                        : 'Payment receipt has been successfully voided and reversed in the ledger.',
                );
                setVoidReason('');
                setErrorMessage(null);
                onClose();
                onSuccess?.();
            },
            onError: (errors) => {
                setIsSubmitting(false);
                const msg =
                    errors.void_reason ||
                    errors.error ||
                    errors.message ||
                    'Failed to void payment. Please check the reason and try again.';
                setErrorMessage(msg);
                toast.error(msg);
            },
        });
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
            <DialogContent
                showCloseButton={false}
                className="sm:max-w-[480px] p-0 overflow-hidden rounded-2xl border border-rose-200 dark:border-rose-900/60 shadow-2xl bg-white dark:bg-slate-950"
            >
                <div className="h-1.5 w-full bg-gradient-to-r from-rose-500 via-red-500 to-rose-600" />

                <DialogHeader className="p-4 sm:p-5 bg-gradient-to-b from-rose-50/80 to-rose-50/30 dark:from-rose-950/30 dark:to-transparent border-b border-rose-100 dark:border-rose-900/40">
                    <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                            <div className="p-2.5 rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-900/60 dark:text-rose-400 border border-rose-200 dark:border-rose-800 shadow-2xs shrink-0 mt-0.5">
                                <AlertTriangle className="w-5 h-5" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <DialogTitle className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                                    Void / Cancel Payment
                                </DialogTitle>
                                <DialogDescription className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                                    This will cancel the transaction, release receipt
                                    number for reuse, and record an immutable entry in
                                    the audit trail.
                                </DialogDescription>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={isSubmitting}
                            className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-rose-100/70 dark:hover:bg-rose-900/40 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                            title="Close modal"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                </DialogHeader>

                <form onSubmit={handleConfirmVoid} className="p-4 sm:p-5 space-y-4">
                    {/* Summary Info Card */}
                    <div className="rounded-xl bg-slate-50/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 divide-y divide-slate-200/60 dark:divide-slate-800/80 text-xs overflow-hidden">
                        {formattedOr && (
                            <div className="px-3.5 py-2.5 flex items-center justify-between">
                                <span className="text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1.5">
                                    <Receipt className="w-3.5 h-3.5 text-slate-400" />
                                    <span>Official Receipt</span>
                                </span>
                                <span className="font-mono font-bold text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-800 px-2 py-0.5 rounded-md border border-slate-200/80 dark:border-slate-700">
                                    {formattedOr}
                                </span>
                            </div>
                        )}
                        {amount !== undefined && amount !== null && (
                            <div className="px-3.5 py-2.5 flex items-center justify-between">
                                <span className="text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1.5">
                                    <CreditCard className="w-3.5 h-3.5 text-slate-400" />
                                    <span>Amount</span>
                                </span>
                                <span className="font-mono font-bold text-rose-600 dark:text-rose-400 text-sm">
                                    ₱
                                    {Number(amount).toLocaleString('en-PH', {
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2,
                                    })}
                                </span>
                            </div>
                        )}
                        {vendorName && (
                            <div className="px-3.5 py-2.5 flex items-center justify-between">
                                <span className="text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1.5">
                                    <User className="w-3.5 h-3.5 text-slate-400" />
                                    <span>Vendor</span>
                                </span>
                                <span className="font-semibold text-slate-900 dark:text-slate-100 truncate max-w-[240px]">
                                    {vendorName}
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Reason input */}
                    <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                            <label
                                htmlFor="void-reason"
                                className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300"
                            >
                                Reason for Cancellation{' '}
                                <span className="text-rose-500">*</span>
                            </label>
                            {voidReason.trim().length > 0 &&
                                voidReason.trim().length < 5 && (
                                    <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400">
                                        {5 - voidReason.trim().length} more
                                        character
                                        {5 - voidReason.trim().length === 1
                                            ? ''
                                            : 's'}{' '}
                                        needed
                                    </span>
                                )}
                        </div>
                        <Textarea
                            id="void-reason"
                            placeholder="e.g., Wrong amount encoded, check bounced, duplicate payment recorded..."
                            value={voidReason}
                            onChange={(e) => setVoidReason(e.target.value)}
                            disabled={isSubmitting}
                            rows={3}
                            className="text-xs resize-none rounded-xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 shadow-2xs transition-all"
                            required
                        />
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            Minimum 5 characters. Stored permanently in the
                            Revenue Clerk audit logs.
                        </p>
                    </div>

                    {/* Error Banner */}
                    {errorMessage && (
                        <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
                            <X className="w-4 h-4 shrink-0 text-rose-500" />
                            <span>{errorMessage}</span>
                        </div>
                    )}

                    <DialogFooter className="gap-2 sm:gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end">
                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={isSubmitting}
                            className="h-9 px-4 text-xs font-semibold rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white hover:border-slate-400 dark:hover:border-slate-600 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-2xs"
                        >
                            Back / Keep Payment
                        </button>
                        <button
                            type="submit"
                            disabled={
                                isSubmitting || voidReason.trim().length < 5
                            }
                            className="h-9 px-4 text-xs font-bold rounded-xl bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white hover:text-white shadow-xs hover:shadow-md transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-rose-600 disabled:hover:shadow-xs inline-flex items-center justify-center gap-1.5"
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                                    <span>Voiding Payment...</span>
                                </>
                            ) : (
                                <span>Confirm & Void Payment</span>
                            )}
                        </button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
