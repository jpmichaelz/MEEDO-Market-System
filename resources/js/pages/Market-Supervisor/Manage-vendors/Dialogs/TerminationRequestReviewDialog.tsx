import { router, useForm } from '@inertiajs/react';
import {
    AlertCircle,
    Calendar,
    CheckCircle2,
    Clock,
    FileText,
    Loader2,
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
            <DialogContent className="max-w-lg p-0 overflow-hidden border shadow-xl rounded-xl">
                {/* ── Header ── */}
                <div className="bg-indigo-500/10 border-b border-indigo-500/20 p-5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
                            <FileText className="h-5 w-5" />
                        </div>
                        <div>
                            <DialogTitle className="text-base font-bold text-indigo-950 dark:text-indigo-200">
                                Review Termination Request
                            </DialogTitle>
                            <DialogDescription className="text-xs text-indigo-800/80 dark:text-indigo-300/80 mt-0.5">
                                Termination request submitted for Stall{' '}
                                <span className="font-semibold text-indigo-950 dark:text-indigo-100">
                                    #{requestItem.stall_number}
                                </span>
                            </DialogDescription>
                        </div>
                    </div>
                    <Badge
                        variant="outline"
                        className="border-indigo-500/30 text-indigo-700 dark:text-indigo-300 bg-indigo-500/10 text-xs font-semibold px-2.5 py-1 flex items-center gap-1"
                    >
                        <Clock className="h-3 w-3" />
                        Pending Review
                    </Badge>
                </div>

                <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
                    {/* Summary Metadata Card */}
                    <div className="border rounded-xl p-3.5 bg-muted/20 space-y-2.5 text-xs">
                        <div className="flex justify-between border-b pb-2">
                            <span className="text-muted-foreground">
                                Vendor Name:
                            </span>
                            <span className="font-bold text-foreground">
                                {requestItem.vendor_name}
                            </span>
                        </div>
                        <div className="flex justify-between border-b pb-2">
                            <span className="text-muted-foreground">
                                Stall Number:
                            </span>
                            <span className="font-bold text-foreground">
                                Stall #{requestItem.stall_number}
                            </span>
                        </div>
                        <div className="flex justify-between border-b pb-2">
                            <span className="text-muted-foreground">
                                Submission Date:
                            </span>
                            <span className="font-semibold text-foreground flex items-center gap-1">
                                <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                                {requestItem.requested_at}
                            </span>
                        </div>
                        <div className="flex justify-between border-b pb-2">
                            <span className="text-muted-foreground">
                                Stated Reason:
                            </span>
                            <Badge
                                variant="outline"
                                className="capitalize text-[11px] font-semibold border-indigo-200 text-indigo-700 bg-indigo-50/50 dark:bg-indigo-950/40 dark:text-indigo-300"
                            >
                                {requestItem.reason.replace('_', ' ')}
                            </Badge>
                        </div>
                        {requestItem.notes && (
                            <div className="pt-1 text-xs">
                                <span className="text-muted-foreground font-semibold block mb-1">
                                    Vendor Remarks:
                                </span>
                                <p className="italic bg-background p-2.5 rounded-lg border text-muted-foreground">
                                    "{requestItem.notes}"
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Balance Status */}
                    {hasBalance ? (
                        <div className="border-l-4 border-l-red-500 bg-red-500/10 rounded-lg p-3.5 space-y-3">
                            <div className="flex items-center gap-2 font-bold text-xs text-red-950 dark:text-red-200">
                                <AlertCircle className="h-4 w-4 text-red-600" />
                                Outstanding Account Balance: ₱
                                {Number(
                                    requestItem.outstanding_balance,
                                ).toLocaleString('en-US', {
                                    minimumFractionDigits: 2,
                                })}
                            </div>
                            <p className="text-xs text-red-800 dark:text-red-300">
                                Stall has an unpaid balance. Approval requires
                                balance settlement or supervisor override.
                            </p>
                            <div className="pt-2 border-t border-red-500/20 flex items-start gap-2">
                                <Checkbox
                                    id="req_balance_override"
                                    checked={data.balance_override}
                                    onCheckedChange={(checked) =>
                                        setData(
                                            'balance_override',
                                            Boolean(checked),
                                        )
                                    }
                                    className="mt-0.5 border-red-400"
                                />
                                <div className="grid gap-1">
                                    <label
                                        htmlFor="req_balance_override"
                                        className="text-xs font-bold cursor-pointer text-red-950 dark:text-red-100"
                                    >
                                        Authorize Balance Override
                                    </label>
                                    <p className="text-[11px] text-red-800 dark:text-red-300">
                                        Vendor settled balance personally or
                                        special approval granted.
                                    </p>
                                </div>
                            </div>

                            {data.balance_override && (
                                <div className="space-y-1 pt-1">
                                    <Label className="text-xs font-bold text-red-950 dark:text-red-100">
                                        Override Notes *
                                    </Label>
                                    <textarea
                                        className="w-full min-h-[55px] p-2.5 text-xs border border-red-300 dark:border-red-800 rounded-md bg-background text-foreground focus:outline-none"
                                        placeholder="State override justification..."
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
                        <div className="border-l-4 border-l-emerald-500 bg-emerald-500/10 rounded-lg p-3 text-xs text-emerald-950 dark:text-emerald-200 flex items-center gap-2 font-medium">
                            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                            <span>
                                Account balance is clear (₱0.00). Contract can
                                be safely terminated.
                            </span>
                        </div>
                    )}

                    {/* Rejection reason box when rejecting */}
                    {actionType === 'reject' && (
                        <div className="space-y-1.5 pt-2 border-t border-border">
                            <Label className="text-xs font-bold text-red-600 flex items-center gap-1">
                                <XCircle className="h-4 w-4" />
                                Rejection Reason *
                            </Label>
                            <textarea
                                className="w-full min-h-[65px] p-3 text-xs border rounded-lg bg-muted/20 text-foreground focus:ring-2 focus:ring-red-500/20 focus:border-red-500 focus:outline-none transition-all"
                                placeholder="Explain why the termination request is being rejected..."
                                value={data.rejection_reason}
                                onChange={(e) =>
                                    setData('rejection_reason', e.target.value)
                                }
                            />
                        </div>
                    )}
                </div>

                <DialogFooter className="p-4 border-t bg-muted/20 flex flex-col-reverse sm:flex-row gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={handleClose}
                        disabled={processing}
                        className="rounded-lg text-xs h-9 font-semibold"
                    >
                        Cancel
                    </Button>

                    {actionType === null ? (
                        <>
                            <Button
                                type="button"
                                variant="outline"
                                className="rounded-lg text-xs h-9 font-semibold border-red-200 text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30"
                                onClick={() => setActionType('reject')}
                                disabled={processing}
                            >
                                <XCircle className="h-4 w-4 mr-1.5" />
                                Reject Request
                            </Button>

                            <Button
                                type="button"
                                className="rounded-lg text-xs h-9 font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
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
                                        Approve & Terminate
                                    </>
                                )}
                            </Button>
                        </>
                    ) : (
                        <Button
                            type="button"
                            variant="destructive"
                            className="rounded-lg text-xs h-9 font-semibold bg-red-600 hover:bg-red-700 shadow-sm"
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
                                'Confirm Request Rejection'
                            )}
                        </Button>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
