import { router } from '@inertiajs/react';
import { AlertTriangle, Loader2, X } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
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
            setErrorMessage('Please provide a reason with at least 5 characters explaining why this payment is being voided.');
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
                toast.success('Payment has been successfully voided and reversed.');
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
            <DialogContent className="sm:max-w-[480px] p-0 overflow-hidden border-rose-200 dark:border-rose-900/60 shadow-2xl">
                <div className="h-1.5 w-full bg-gradient-to-r from-rose-500 via-red-500 to-rose-600" />

                <DialogHeader className="p-5 pb-3 bg-rose-50/50 dark:bg-rose-950/20 border-b border-rose-100 dark:border-rose-900/40">
                    <div className="flex items-start gap-3">
                        <div className="p-2.5 rounded-xl bg-rose-100 dark:bg-rose-900/50 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800 shrink-0">
                            <AlertTriangle className="w-5 h-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <DialogTitle className="text-base font-bold text-rose-950 dark:text-rose-100">
                                Void / Cancel Payment
                            </DialogTitle>
                            <DialogDescription className="text-xs text-rose-800/80 dark:text-rose-300/80 mt-1 leading-relaxed">
                                This will cancel the transaction, release the Official Receipt (OR) number for reuse, and log an audit trail.
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <form onSubmit={handleConfirmVoid} className="p-5 space-y-4">
                    {/* Summary Info Pill */}
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-1.5 text-xs">
                        {orNumber && (
                            <div className="flex items-center justify-between">
                                <span className="text-slate-500 dark:text-slate-400 font-medium">Official Receipt:</span>
                                <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                                    {orNumber.startsWith('OR') ? orNumber : `OR #${orNumber}`}
                                </span>
                            </div>
                        )}
                        {amount !== undefined && amount !== null && (
                            <div className="flex items-center justify-between">
                                <span className="text-slate-500 dark:text-slate-400 font-medium">Amount:</span>
                                <span className="font-mono font-bold text-rose-600 dark:text-rose-400">
                                    ₱{Number(amount).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </span>
                            </div>
                        )}
                        {vendorName && (
                            <div className="flex items-center justify-between">
                                <span className="text-slate-500 dark:text-slate-400 font-medium">Vendor:</span>
                                <span className="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[240px]">
                                    {vendorName}
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Reason input */}
                    <div className="space-y-1.5">
                        <label
                            htmlFor="void-reason"
                            className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300"
                        >
                            Reason for Cancellation <span className="text-rose-500">*</span>
                        </label>
                        <Textarea
                            id="void-reason"
                            placeholder="e.g., Wrong amount encoded, check bounced, duplicate payment recorded..."
                            value={voidReason}
                            onChange={(e) => setVoidReason(e.target.value)}
                            disabled={isSubmitting}
                            rows={3}
                            className="text-xs resize-none border-slate-200 dark:border-slate-800 focus:border-rose-500 focus:ring-rose-500/20"
                            required
                        />
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            Minimum 5 characters. Stored permanently in the Revenue Clerk audit logs.
                        </p>
                    </div>

                    {/* Error Banner */}
                    {errorMessage && (
                        <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
                            <X className="w-4 h-4 shrink-0 text-rose-500" />
                            <span>{errorMessage}</span>
                        </div>
                    )}

                    <DialogFooter className="gap-2 sm:gap-0 pt-2 border-t border-slate-100 dark:border-slate-800">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={handleClose}
                            disabled={isSubmitting}
                            className="h-9 px-4 text-xs font-semibold"
                        >
                            Back / Keep Payment
                        </Button>
                        <Button
                            type="submit"
                            size="sm"
                            disabled={isSubmitting || voidReason.trim().length < 5}
                            className="h-9 px-4 text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-xs transition-colors cursor-pointer"
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                                    Voiding Payment...
                                </>
                            ) : (
                                'Confirm & Void Payment'
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
