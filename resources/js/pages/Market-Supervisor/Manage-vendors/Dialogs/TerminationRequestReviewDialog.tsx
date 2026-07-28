import { router, useForm } from '@inertiajs/react';
import {
    AlertCircle,
    Calendar,
    CheckCircle2,
    Clock,
    FileText,
    Loader2,
    ShieldAlert,
    Store,
    User,
    XCircle,
} from 'lucide-react';
import { useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';

export interface PendingTerminationRequestItem {
    rental_id: number;
    stall_id: number;
    stall_number: string;
    vendor_name: string;
    vendor_id: number;
    requested_at: string;
    reason: string;
    notes?: string;
    outstanding_balance: number;
}

interface TerminationRequestReviewDialogProps {
    isOpen: boolean;
    onClose: () => void;
    requestItem: PendingTerminationRequestItem | null;
}

export function TerminationRequestReviewDialog({
    isOpen,
    onClose,
    requestItem,
}: TerminationRequestReviewDialogProps) {
    const [actionType, setActionType] = useState<'approve' | 'reject' | null>(
        null,
    );

    const { data, setData, processing, reset } = useForm({
        action: 'approve',
        rejection_reason: '',
        balance_override: false,
        balance_override_notes: '',
    });

    const handleClose = () => {
        reset();
        setActionType(null);
        onClose();
    };

    if (!requestItem) return null;

    const hasBalance = requestItem.outstanding_balance > 0;
    const canApprove =
        !hasBalance ||
        (data.balance_override &&
            data.balance_override_notes.trim().length > 0);

    const handleSubmit = (action: 'approve' | 'reject') => {
        router.patch(
            `/market-supervisor/stall-rentals/${requestItem.rental_id}/termination-request`,
            {
                ...data,
                action,
            },
            {
                onSuccess: () => {
                    handleClose();
                },
            },
        );
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="max-w-lg p-0 overflow-hidden border border-slate-200 dark:border-slate-800 shadow-2xl rounded-2xl bg-white dark:bg-[#161B26]">
                {/* ── Enhanced Header Banner ── */}
                <DialogHeader className="bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border-b border-amber-500/20 px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0 shadow-sm">
                                <ShieldAlert className="h-5 w-5" />
                            </div>
                            <div>
                                <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
                                    Review End of Contract Request
                                </DialogTitle>
                                <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                    Submitted for Stall{' '}
                                    <span className="font-semibold text-slate-900 dark:text-slate-200">
                                        #{requestItem.stall_number}
                                    </span>
                                </DialogDescription>
                            </div>
                        </div>
                        <Badge
                            variant="outline"
                            className="border-amber-500/30 text-amber-700 dark:text-amber-300 bg-amber-500/10 text-[11px] font-bold px-2.5 py-1 flex items-center gap-1.5 rounded-lg"
                        >
                            <Clock className="h-3 w-3 animate-pulse" />
                            Pending Review
                        </Badge>
                    </div>
                </DialogHeader>

                <div className="px-6 py-4 space-y-4 max-h-[75vh] overflow-y-auto">
                    {/* Summary Metadata Grid */}
                    <div className="border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 bg-slate-50/50 dark:bg-slate-900/40 space-y-3 text-xs">
                        <div className="grid grid-cols-2 gap-3">
                            <div className="flex items-center gap-2">
                                <User className="h-4 w-4 text-slate-400 shrink-0" />
                                <div>
                                    <span className="text-[11px] text-slate-500 block">
                                        Vendor Name
                                    </span>
                                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                                        {requestItem.vendor_name}
                                    </span>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Store className="h-4 w-4 text-slate-400 shrink-0" />
                                <div>
                                    <span className="text-[11px] text-slate-500 block">
                                        Stall Location
                                    </span>
                                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                                        Stall #{requestItem.stall_number}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200/60 dark:border-slate-800">
                            <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4 text-slate-400 shrink-0" />
                                <div>
                                    <span className="text-[11px] text-slate-500 block">
                                        Submitted Date
                                    </span>
                                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                                        {requestItem.requested_at}
                                    </span>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <FileText className="h-4 w-4 text-slate-400 shrink-0" />
                                <div>
                                    <span className="text-[11px] text-slate-500 block">
                                        Stated Reason
                                    </span>
                                    <Badge
                                        variant="outline"
                                        className="capitalize text-[10px] font-semibold border-amber-200 text-amber-700 bg-amber-50 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800"
                                    >
                                        {requestItem.reason.replace(/_/g, ' ')}
                                    </Badge>
                                </div>
                            </div>
                        </div>

                        {requestItem.notes && (
                            <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800">
                                <span className="text-[11px] font-semibold text-slate-500 block mb-1">
                                    Vendor Remarks:
                                </span>
                                <p className="italic bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-300 text-xs">
                                    "{requestItem.notes}"
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Balance Status Section */}
                    {hasBalance ? (
                        <div className="border border-red-200 dark:border-red-900/50 bg-red-50/60 dark:bg-red-950/30 rounded-xl p-4 space-y-3">
                            <div className="flex items-center justify-between font-bold text-xs text-red-900 dark:text-red-200">
                                <div className="flex items-center gap-2">
                                    <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />
                                    <span>Outstanding Balance Warning</span>
                                </div>
                                <span className="text-sm font-bold text-red-600 dark:text-red-400">
                                    ₱
                                    {Number(
                                        requestItem.outstanding_balance,
                                    ).toLocaleString('en-US', {
                                        minimumFractionDigits: 2,
                                    })}
                                </span>
                            </div>
                            <p className="text-xs text-red-700 dark:text-red-300/90 leading-relaxed">
                                Vendor has unpaid charges. Settlement or
                                supervisor override note is required prior to
                                approval.
                            </p>
                            <div className="pt-2 border-t border-red-200 dark:border-red-900/40 flex items-start gap-2.5">
                                <Checkbox
                                    id="req_balance_override"
                                    checked={data.balance_override}
                                    onCheckedChange={(checked) =>
                                        setData(
                                            'balance_override',
                                            Boolean(checked),
                                        )
                                    }
                                    className="mt-0.5 border-red-400 data-[state=checked]:bg-red-600"
                                />
                                <div className="grid gap-0.5">
                                    <label
                                        htmlFor="req_balance_override"
                                        className="text-xs font-bold cursor-pointer text-slate-900 dark:text-slate-100"
                                    >
                                        Authorize Special Supervisor Override
                                    </label>
                                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                        Check if balance was paid in
                                        cash/settled directly.
                                    </p>
                                </div>
                            </div>

                            {data.balance_override && (
                                <div className="space-y-1.5 pt-2">
                                    <Label className="text-xs font-bold text-slate-800 dark:text-slate-200">
                                        Override Justification Notes *
                                    </Label>
                                    <textarea
                                        className="w-full min-h-[60px] p-2.5 text-xs border border-red-300 dark:border-red-800/80 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-red-500/20"
                                        placeholder="Enter explicit reason for approving despite balance..."
                                        value={data.balance_override_notes}
                                        onChange={(e) =>
                                            setData(
                                                'balance_override_notes',
                                                e.target.value,
                                            )
                                        }
                                    />
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/60 dark:bg-emerald-950/30 rounded-xl p-3.5 text-xs text-emerald-900 dark:text-emerald-200 flex items-center gap-2.5 font-medium">
                            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                            <span>
                                Account balance is completely clear (₱0.00).
                                Contract can be safely terminated.
                            </span>
                        </div>
                    )}

                    {/* Rejection Reason Input Box */}
                    {actionType === 'reject' && (
                        <div className="space-y-1.5 pt-3 border-t border-slate-200 dark:border-slate-800">
                            <Label className="text-xs font-bold text-red-600 dark:text-red-400 flex items-center gap-1.5">
                                <XCircle className="h-4 w-4" />
                                Rejection Reason *
                            </Label>
                            <textarea
                                className="w-full min-h-[70px] p-3 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50/50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-red-500/20 focus:border-red-500 focus:outline-none transition-all"
                                placeholder="State reason why this termination request is rejected..."
                                value={data.rejection_reason}
                                onChange={(e) =>
                                    setData('rejection_reason', e.target.value)
                                }
                            />
                        </div>
                    )}
                </div>

                <DialogFooter className="px-6 py-4 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex flex-col-reverse sm:flex-row gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={handleClose}
                        disabled={processing}
                        className="rounded-xl text-xs h-9 font-semibold"
                    >
                        Cancel
                    </Button>

                    {actionType === null ? (
                        <>
                            <Button
                                type="button"
                                variant="outline"
                                className="rounded-xl text-xs h-9 font-semibold border-red-200 text-red-700 hover:bg-red-50 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/30"
                                onClick={() => setActionType('reject')}
                                disabled={processing}
                            >
                                <XCircle className="h-4 w-4 mr-1.5" />
                                Reject Request
                            </Button>

                            <Button
                                type="button"
                                className="rounded-xl text-xs h-9 font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
                                onClick={() => handleSubmit('approve')}
                                disabled={processing || !canApprove}
                            >
                                {processing ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin mr-1.5" />
                                        Approving...
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle2 className="h-4 w-4 mr-1.5" />
                                        Approve Termination
                                    </>
                                )}
                            </Button>
                        </>
                    ) : (
                        <div className="flex gap-2 w-full sm:w-auto">
                            <Button
                                type="button"
                                variant="ghost"
                                className="rounded-xl text-xs h-9 font-semibold"
                                onClick={() => setActionType(null)}
                                disabled={processing}
                            >
                                Back
                            </Button>
                            <Button
                                type="button"
                                variant="destructive"
                                className="rounded-xl text-xs h-9 font-semibold bg-red-600 hover:bg-red-700 shadow-sm"
                                onClick={() => handleSubmit('reject')}
                                disabled={
                                    processing ||
                                    data.rejection_reason.trim().length === 0
                                }
                            >
                                {processing ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin mr-1.5" />
                                        Rejecting...
                                    </>
                                ) : (
                                    'Confirm Rejection'
                                )}
                            </Button>
                        </div>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
