import { ArrowRight, CheckCircle2, Receipt, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
} from '@/components/ui/dialog';

interface PaymentReceivedCelebrationModalProps {
    vendorId?: number;
    billingSummary?: {
        total_paid: number;
        current_balance: number;
    };
}

const shouldShowCelebration = (
    vendorId?: number,
    billingSummary?: { total_paid: number },
) => {
    if (!vendorId || !billingSummary || typeof window === 'undefined') {
        return false;
    }
    try {
        const storageKey = `meedo_last_total_paid_vendor_${vendorId}`;
        const previousTotal = localStorage.getItem(storageKey);
        if (previousTotal !== null) {
            const prevNum = parseFloat(previousTotal);
            return billingSummary.total_paid > prevNum;
        }
    } catch {
        /* ignore localStorage read errors */
    }
    return false;
};

export default function PaymentReceivedCelebrationModal({
    vendorId,
    billingSummary,
}: PaymentReceivedCelebrationModalProps) {
    const [open, setOpen] = useState(() =>
        shouldShowCelebration(vendorId, billingSummary),
    );

    useEffect(() => {
        if (!vendorId || !billingSummary) return;

        try {
            const storageKey = `meedo_last_total_paid_vendor_${vendorId}`;
            localStorage.setItem(
                storageKey,
                billingSummary.total_paid.toString(),
            );
        } catch {
            /* ignore localStorage write errors */
        }
    }, [vendorId, billingSummary?.total_paid]);

    const handleDismiss = () => {
        setOpen(false);
    };

    if (!billingSummary) return null;

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="sm:max-w-[480px] p-0 overflow-hidden border-0 shadow-2xl rounded-2xl">
                {/* Header Banner */}
                <div className="bg-gradient-to-br from-emerald-600 via-teal-600 to-emerald-800 p-6 text-white text-center relative overflow-hidden">
                    <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/10 rounded-full blur-2xl pointer-events-none" />
                    <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-emerald-400/20 rounded-full blur-2xl pointer-events-none" />

                    <div className="mx-auto w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl border border-white/30 flex items-center justify-center mb-3 shadow-lg transform rotate-2">
                        <CheckCircle2 className="w-8 h-8 text-emerald-200 animate-pulse" />
                    </div>

                    <DialogTitle className="text-xl sm:text-2xl font-black tracking-tight drop-shadow-xs">
                        Payment Recorded! 🎉
                    </DialogTitle>
                    <DialogDescription className="text-xs sm:text-sm text-emerald-100 font-medium mt-1">
                        Your payment has been successfully received & verified
                        by the Revenue Collector.
                    </DialogDescription>
                </div>

                <div className="p-5 space-y-4 bg-white dark:bg-slate-900">
                    <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/40 p-4 space-y-3">
                        <div className="flex items-center justify-between pb-2 border-b border-emerald-200/80 dark:border-emerald-900/50">
                            <div className="flex items-center gap-2">
                                <Receipt className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
                                <span className="font-extrabold text-slate-900 dark:text-white text-sm">
                                    Official Market Receipt
                                </span>
                            </div>
                            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-900/50 px-2 py-0.5 rounded-md">
                                Verified
                            </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                            <div>
                                <span className="text-slate-500 dark:text-slate-400 block text-[11px]">
                                    Total Paid To Date:
                                </span>
                                <strong className="text-emerald-700 dark:text-emerald-400 font-bold text-sm">
                                    ₱
                                    {billingSummary.total_paid.toLocaleString(
                                        'en-PH',
                                        { minimumFractionDigits: 2 },
                                    )}
                                </strong>
                            </div>
                            <div>
                                <span className="text-slate-500 dark:text-slate-400 block text-[11px]">
                                    Current Remaining Balance:
                                </span>
                                <strong className="text-slate-900 dark:text-white font-bold text-sm">
                                    ₱
                                    {billingSummary.current_balance.toLocaleString(
                                        'en-PH',
                                        { minimumFractionDigits: 2 },
                                    )}
                                </strong>
                            </div>
                        </div>
                    </div>

                    <div className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 space-y-1.5 font-medium">
                        <p className="flex items-start gap-2">
                            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            <span>
                                Your account status and stall lease record have
                                been updated in real-time.
                            </span>
                        </p>
                    </div>

                    <DialogFooter className="pt-2">
                        <Button
                            onClick={handleDismiss}
                            className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-xs h-10 rounded-xl shadow-md gap-2"
                        >
                            <span>Acknowledge & Continue</span>
                            <ArrowRight className="w-4 h-4" />
                        </Button>
                    </DialogFooter>
                </div>
            </DialogContent>
        </Dialog>
    );
}
