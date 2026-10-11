import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    Building2,
    CreditCard,
    ShieldAlert,
} from 'lucide-react';
import React from 'react';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
} from '@/components/ui/dialog';

import type { StallDetails } from '../handlers/type';

interface DelinquencyWarningModalProps {
    isOpen: boolean;
    onClose: () => void;
    stall: StallDetails | null;
    vendorName?: string;
}

export function DelinquencyWarningModal({
    isOpen,
    onClose,
    stall,
    vendorName,
}: DelinquencyWarningModalProps) {
    if (!stall) return null;

    const overdueCount = stall.overdue_bills_count ?? 0;
    const stage =
        stall.overdue_stage ||
        (overdueCount >= 3 ? 'kick' : overdueCount === 2 ? 'violation' : 'warning');
    const isKick = stage === 'kick';
    const isViolation = stage === 'violation';

    const overdueBalanceFormatted = (
        stall.overdue_balance ??
        stall.outstanding_balance ??
        0
    ).toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });

    const monthlyRateFormatted = Number(stall.rental_rate || 0).toLocaleString(
        undefined,
        { minimumFractionDigits: 2, maximumFractionDigits: 2 }
    );

    const config = isKick
        ? {
              badgeVariant:
                  'bg-red-100 text-red-800 border-red-300 dark:bg-red-950/60 dark:text-red-200 dark:border-red-800',
              statusText: '3 Months Unpaid (Final Notice)',
              title: 'Your Stall May Be Replaced Soon',
              mainMessage:
                  'You have not paid your stall rent for 3 months. By market rules, if this is not paid immediately, the office will cancel your contract and reassign your stall to another vendor waiting in line.',
              btnPrimary:
                  'bg-red-600 hover:bg-red-700 active:bg-red-800 text-white dark:bg-red-600 dark:hover:bg-red-700',
              topBorder: 'border-t-4 border-t-red-600',
          }
        : isViolation
        ? {
              badgeVariant:
                  'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800',
              statusText: '2 Months Unpaid (Second Notice)',
              title: 'Reminder: Please Pay Your Overdue Rent',
              mainMessage:
                  'Your stall rent is 2 months past due. Please visit the MEEDO Office as soon as possible so we can help you arrange your payment and keep your stall safe.',
              btnPrimary:
                  'bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white dark:bg-amber-600 dark:hover:bg-amber-700',
              topBorder: 'border-t-4 border-t-amber-600',
          }
        : {
              badgeVariant:
                  'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-950/60 dark:text-blue-200 dark:border-blue-800',
              statusText: '1 Month Unpaid (Reminder)',
              title: 'Friendly Reminder: Unpaid Monthly Rent',
              mainMessage:
                  'Your rent for this month is past due. Please pay soon to avoid late penalty charges and keep your stall in good standing.',
              btnPrimary:
                  'bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white dark:bg-blue-600 dark:hover:bg-blue-700',
              topBorder: 'border-t-4 border-t-blue-600',
          };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent
                className={`max-w-lg w-[92vw] sm:w-full h-[80vh] max-h-[80vh] flex flex-col p-0 overflow-hidden rounded-2xl border border-border bg-background shadow-2xl ${config.topBorder}`}
                showCloseButton={false}
            >
                {/* Header (Clean, balanced, No X button) */}
                <div className="px-5 py-4 border-b border-border flex items-start gap-3.5 bg-card shrink-0">
                    <div
                        className={`flex h-11 w-11 items-center justify-center rounded-xl shrink-0 ${
                            isKick
                                ? 'bg-red-100 text-red-600 dark:bg-red-950/60 dark:text-red-300'
                                : isViolation
                                ? 'bg-amber-100 text-amber-600 dark:bg-amber-950/60 dark:text-amber-300'
                                : 'bg-blue-100 text-blue-600 dark:bg-blue-950/60 dark:text-blue-300'
                        }`}
                    >
                        <ShieldAlert className="h-6 w-6" />
                    </div>

                    <div className="space-y-1 min-w-0 flex-1">
                        <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${config.badgeVariant}`}
                        >
                            {config.statusText}
                        </span>
                        <DialogTitle className="text-base sm:text-lg font-bold text-foreground leading-snug">
                            {config.title}
                        </DialogTitle>
                        <DialogDescription className="sr-only">
                            {config.mainMessage}
                        </DialogDescription>
                    </div>
                </div>

                {/* Body (Scrollable, Simple, Clear Calculation) */}
                <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 text-sm bg-muted/15">
                    {/* Clear Main Message */}
                    <div className="p-3.5 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50/80 dark:bg-red-950/30 text-slate-800 dark:text-zinc-200 leading-relaxed text-sm">
                        <p>{config.mainMessage}</p>
                    </div>

                    {/* Simple Details Card with Math Breakdown */}
                    <div className="rounded-xl border border-border bg-card overflow-hidden shadow-xs divide-y divide-border">
                        <div className="p-3.5 flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-muted-foreground uppercase">
                                Stall
                            </span>
                            <span className="text-sm font-bold text-foreground">
                                Stall #{stall.stall_number || stall.stall_id}
                                {vendorName ? ` (${vendorName})` : ''}
                            </span>
                        </div>

                        <div className="p-3.5 flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-muted-foreground uppercase">
                                Monthly Rent Rate
                            </span>
                            <span className="text-sm font-bold font-mono text-foreground">
                                ₱{monthlyRateFormatted} / month
                            </span>
                        </div>

                        <div className="p-3.5 flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-muted-foreground uppercase">
                                Unpaid Months
                            </span>
                            <span className="text-sm font-extrabold text-red-600 dark:text-red-400">
                                {overdueCount}{' '}
                                {overdueCount === 1 ? 'Month' : 'Months'}{' '}
                                Unpaid
                            </span>
                        </div>

                        {/* Total Highlight with explicit math explanation */}
                        <div className="p-4 bg-muted/40 flex items-center justify-between gap-2">
                            <div>
                                <span className="block text-xs font-bold uppercase text-muted-foreground">
                                    Total Amount to Pay
                                </span>
                                <span className="text-2xl font-extrabold font-mono text-red-600 dark:text-red-400">
                                    ₱{overdueBalanceFormatted}
                                </span>
                                <span className="block text-xs font-medium text-slate-600 dark:text-zinc-400 mt-0.5">
                                    ₱{monthlyRateFormatted} × {overdueCount}{' '}
                                    months = ₱{overdueBalanceFormatted}
                                </span>
                            </div>
                            <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300 border border-red-200 dark:border-red-800">
                                Unsettled
                            </span>
                        </div>
                    </div>

                    {/* What to do next (Easy 1-2 Instruction) */}
                    <div className="p-3.5 rounded-xl border border-border bg-card space-y-2 text-xs sm:text-sm text-foreground">
                        <p className="font-bold text-foreground flex items-center gap-1.5">
                            <Building2 className="h-4 w-4 text-muted-foreground" />
                            How to keep your stall:
                        </p>
                        <ol className="list-decimal pl-4.5 space-y-1 text-muted-foreground leading-relaxed">
                            <li>
                                Go to the{' '}
                                <strong className="text-foreground">
                                    MEEDO Office
                                </strong>{' '}
                                (Ground Floor, Balingasag Municipal Hall, Mon–Fri
                                8 AM–5 PM).
                            </li>
                            <li>
                                Show your{' '}
                                <strong className="text-foreground">
                                    Stall #{stall.stall_number || stall.stall_id}
                                </strong>{' '}
                                or phone QR code, and pay your balance to the
                                cashier.
                            </li>
                        </ol>
                    </div>
                </div>

                {/* Footer (Fixed & Dismissable) */}
                <DialogFooter className="px-5 py-3.5 border-t border-border bg-card flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 shrink-0">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onClose}
                        className="w-full sm:w-auto text-sm font-medium h-10 px-4 rounded-lg cursor-pointer"
                    >
                        I Understand, Close
                    </Button>

                    <Button
                        asChild
                        className={`w-full sm:w-auto text-sm font-bold h-10 px-4 rounded-lg gap-2 cursor-pointer shadow-sm ${config.btnPrimary}`}
                    >
                        <Link
                            href="/vendor/billing"
                            onClick={onClose}
                            className="!text-white flex items-center justify-center gap-2"
                        >
                            <CreditCard className="h-4 w-4 !text-white shrink-0" />
                            <span className="!text-white font-bold">
                                View My Bills
                            </span>
                            <ArrowRight className="h-4 w-4 !text-white shrink-0" />
                        </Link>
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export default DelinquencyWarningModal;
