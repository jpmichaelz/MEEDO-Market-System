import { router, useForm } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowLeft,
    Calendar,
    CheckCircle2,
    Clock,
    FileText,
    Loader2,
    MessageSquare,
    ShieldAlert,
    Store,
    User,
    XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { enqueueOutboxItem, generateClientUuid } from '@/services/offlineDb';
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

    const handleSubmit = async (action: 'approve' | 'reject') => {
        // If currently offline, queue into IndexedDB Outbox
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
            const clientUuid = generateClientUuid();
            await enqueueOutboxItem({
                client_uuid: clientUuid,
                action_type: 'supervisor_termination_approval',
                title: `Termination ${action === 'approve' ? 'Approved' : 'Rejected'}: Stall #${requestItem.stall_number}`,
                subtitle: `Vendor: ${requestItem.vendor_name}`,
                payload: {
                    rental_id: requestItem.rental_id,
                    action: action,
                    rejection_reason: data.rejection_reason,
                    termination_reason: requestItem.reason,
                },
            });

            toast.success(
                `Termination ${action === 'approve' ? 'approval' : 'rejection'} saved offline. Queued for sync.`,
            );
            handleClose();
            return;
        }

        router.patch(
            `/market-supervisor/stall-rentals/${requestItem.rental_id}/termination-request`,
            {
                ...data,
                action,
            },
            {
                onSuccess: () => {
                    if (action === 'approve') {
                        toast.success(
                            `Stall #${requestItem.stall_number} contract termination approved successfully.`,
                        );
                    } else {
                        toast.success(
                            `Stall #${requestItem.stall_number} termination request rejected.`,
                        );
                    }
                    handleClose();
                },
                onError: (errors) => {
                    const firstError = Object.values(errors)[0];
                    toast.error(
                        typeof firstError === 'string'
                            ? firstError
                            : 'Failed to process termination request.',
                    );
                },
            },
        );
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-PH', {
            style: 'currency',
            currency: 'PHP',
            minimumFractionDigits: 2,
        }).format(amount);
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="max-w-lg p-0 overflow-hidden border border-slate-200 dark:border-slate-800 shadow-2xl rounded-2xl bg-white dark:bg-[#0F172A] transition-all max-h-[80vh] flex flex-col">
                {/* ── Header Banner ── */}
                <DialogHeader className="bg-gradient-to-r from-amber-500/15 via-amber-500/5 to-transparent border-b border-amber-500/20 px-6 py-4 shrink-0">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3.5">
                            <div className="h-10 w-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0 shadow-sm ring-4 ring-amber-500/5">
                                <ShieldAlert className="h-5 w-5" />
                            </div>
                            <div>
                                <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                                    Contract Termination Review
                                </DialogTitle>
                                <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1.5">
                                    <span>Requested for</span>
                                    <span className="inline-flex items-center gap-1 font-semibold text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                                        <Store className="h-3 w-3 text-slate-500" />
                                        Stall #{requestItem.stall_number}
                                    </span>
                                </DialogDescription>
                            </div>
                        </div>
                        <Badge
                            variant="outline"
                            className="border-amber-500/30 text-amber-700 dark:text-amber-300 bg-amber-500/10 text-[11px] font-bold px-2.5 py-1 flex items-center gap-1.5 rounded-xl shadow-xs"
                        >
                            <Clock className="h-3 w-3 animate-pulse text-amber-500" />
                            Pending Review
                        </Badge>
                    </div>
                </DialogHeader>

                <div className="px-6 py-4 space-y-4 flex-1 overflow-y-auto min-h-0">
                    {/* Summary Card */}
                    <div className="border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 bg-slate-50/50 dark:bg-slate-900/50 space-y-3.5 text-xs shadow-xs">
                        <div className="grid grid-cols-2 gap-3">
                            <div className="flex items-center gap-2.5 p-2 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/60 dark:border-slate-800">
                                <div className="p-2 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
                                    <User className="h-4 w-4" />
                                </div>
                                <div className="truncate">
                                    <span className="text-[10px] uppercase tracking-wider font-medium text-slate-400 block">
                                        Vendor
                                    </span>
                                    <span className="font-semibold text-slate-900 dark:text-slate-100 truncate block">
                                        {requestItem.vendor_name}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center gap-2.5 p-2 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/60 dark:border-slate-800">
                                <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                                    <Store className="h-4 w-4" />
                                </div>
                                <div className="truncate">
                                    <span className="text-[10px] uppercase tracking-wider font-medium text-slate-400 block">
                                        Stall Number
                                    </span>
                                    <span className="font-semibold text-slate-900 dark:text-slate-100 truncate block">
                                        Stall #{requestItem.stall_number}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="flex items-center gap-2.5 p-2 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/60 dark:border-slate-800">
                                <div className="p-2 rounded-lg bg-slate-500/10 text-slate-600 dark:text-slate-400">
                                    <Calendar className="h-4 w-4" />
                                </div>
                                <div className="truncate">
                                    <span className="text-[10px] uppercase tracking-wider font-medium text-slate-400 block">
                                        Date Submitted
                                    </span>
                                    <span className="font-semibold text-slate-800 dark:text-slate-200 truncate block">
                                        {requestItem.requested_at}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center gap-2.5 p-2 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/60 dark:border-slate-800">
                                <div className="p-2 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
                                    <FileText className="h-4 w-4" />
                                </div>
                                <div className="truncate">
                                    <span className="text-[10px] uppercase tracking-wider font-medium text-slate-400 block">
                                        Reason
                                    </span>
                                    <Badge
                                        variant="outline"
                                        className="capitalize text-[10px] font-bold border-amber-200 text-amber-700 bg-amber-50 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800 rounded-md px-1.5 py-0 mt-0.5"
                                    >
                                        {requestItem.reason.replace(/_/g, ' ')}
                                    </Badge>
                                </div>
                            </div>
                        </div>

                        {requestItem.notes && (
                            <div className="pt-1">
                                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                                    <MessageSquare className="h-3.5 w-3.5 text-slate-400" />
                                    <span>Vendor Remarks:</span>
                                </div>
                                <div className="relative pl-3.5 pr-3 py-2.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs italic leading-relaxed">
                                    <div className="absolute left-0 top-2 bottom-2 w-1 bg-amber-500/60 rounded-r-full" />
                                    "{requestItem.notes}"
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Balance Status Section */}
                    {hasBalance ? (
                        <div className="border border-rose-200 dark:border-rose-900/60 bg-rose-50/50 dark:bg-rose-950/20 rounded-2xl p-4 space-y-3.5 shadow-xs">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2 text-rose-900 dark:text-rose-200 font-bold text-xs">
                                    <div className="p-1.5 rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-400">
                                        <AlertTriangle className="h-4 w-4" />
                                    </div>
                                    <span>Outstanding Balance Detected</span>
                                </div>
                                <Badge className="bg-rose-600 dark:bg-rose-500 hover:bg-rose-600 text-white font-extrabold text-xs px-2.5 py-1 rounded-xl shadow-xs">
                                    {formatCurrency(
                                        requestItem.outstanding_balance,
                                    )}
                                </Badge>
                            </div>

                            <p className="text-xs text-rose-700 dark:text-rose-300/90 leading-relaxed bg-white/60 dark:bg-rose-950/40 p-2.5 rounded-xl border border-rose-200/60 dark:border-rose-900/40">
                                Vendor has unpaid dues. Approval requires
                                settlement or an explicit supervisor override
                                note.
                            </p>

                            <div className="pt-2 border-t border-rose-200/80 dark:border-rose-900/50">
                                <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-rose-200 dark:border-rose-900/50 space-y-3">
                                    <div className="flex items-start gap-2.5">
                                        <Checkbox
                                            id="req_balance_override"
                                            checked={data.balance_override}
                                            onCheckedChange={(checked) =>
                                                setData(
                                                    'balance_override',
                                                    Boolean(checked),
                                                )
                                            }
                                            className="mt-0.5 border-rose-300 data-[state=checked]:bg-rose-600 data-[state=checked]:border-rose-600"
                                        />
                                        <div className="grid gap-0.5">
                                            <label
                                                htmlFor="req_balance_override"
                                                className="text-xs font-bold cursor-pointer text-slate-900 dark:text-slate-100 flex items-center gap-1.5"
                                            >
                                                <span>
                                                    Authorize Supervisor
                                                    Override
                                                </span>
                                                <Badge
                                                    variant="outline"
                                                    className="text-[9px] px-1.5 py-0 border-amber-300 text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50"
                                                >
                                                    Required if unpaid
                                                </Badge>
                                            </label>
                                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                                Check if the balance was settled
                                                out-of-system or explicitly
                                                waived.
                                            </p>
                                        </div>
                                    </div>

                                    {data.balance_override && (
                                        <div className="space-y-1.5 pt-1 animate-in fade-in slide-in-from-top-1 duration-200">
                                            <Label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center justify-between">
                                                <span>
                                                    Override Justification Notes
                                                    *
                                                </span>
                                                <span className="text-[10px] font-normal text-slate-400">
                                                    {
                                                        data
                                                            .balance_override_notes
                                                            .length
                                                    }{' '}
                                                    chars
                                                </span>
                                            </Label>
                                            <textarea
                                                className="w-full min-h-[70px] p-3 text-xs border border-rose-300 dark:border-rose-900/80 rounded-xl bg-slate-50/50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition-all placeholder:text-slate-400"
                                                placeholder="Provide detailed justification for approving despite the unpaid balance..."
                                                value={
                                                    data.balance_override_notes
                                                }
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
                            </div>
                        </div>
                    ) : (
                        <div className="border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20 rounded-2xl p-3.5 text-xs text-emerald-900 dark:text-emerald-200 flex items-center gap-3 font-medium shadow-xs">
                            <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 shrink-0">
                                <CheckCircle2 className="h-4 w-4" />
                            </div>
                            <div>
                                <div className="font-bold text-emerald-900 dark:text-emerald-100">
                                    Account Clear (₱0.00 Outstanding)
                                </div>
                                <div className="text-[11px] text-emerald-700 dark:text-emerald-300/80 mt-0.5">
                                    No pending charges detected. Contract
                                    termination can proceed smoothly.
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Rejection Reason Input Box */}
                    {actionType === 'reject' && (
                        <div className="space-y-2 pt-3 border-t border-slate-200 dark:border-slate-800 animate-in fade-in slide-in-from-top-2 duration-200">
                            <div className="flex items-center justify-between">
                                <Label className="text-xs font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                                    <XCircle className="h-4 w-4" />
                                    Rejection Reason *
                                </Label>
                                <span className="text-[10px] text-slate-400">
                                    Vendor will receive this reason
                                </span>
                            </div>
                            <textarea
                                className="w-full min-h-[80px] p-3 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50/50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 focus:outline-none transition-all placeholder:text-slate-400"
                                placeholder="State clearly why this contract termination request is being rejected..."
                                value={data.rejection_reason}
                                onChange={(e) =>
                                    setData('rejection_reason', e.target.value)
                                }
                            />
                        </div>
                    )}
                </div>

                <DialogFooter className="px-6 py-4 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 flex flex-col-reverse sm:flex-row gap-2 shrink-0">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={handleClose}
                        disabled={processing}
                        className="rounded-xl text-xs h-9 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                        Cancel
                    </Button>

                    {actionType === null ? (
                        <>
                            <Button
                                type="button"
                                variant="outline"
                                className="rounded-xl text-xs h-9 font-semibold border-rose-200 text-rose-700 hover:bg-rose-50 dark:border-rose-900/50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                                onClick={() => setActionType('reject')}
                                disabled={processing}
                            >
                                <XCircle className="h-4 w-4 mr-1.5 text-rose-500" />
                                Reject Request
                            </Button>

                            <Button
                                type="button"
                                className="rounded-xl text-xs h-9 font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm disabled:opacity-50"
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
                        <div className="flex items-center gap-2 w-full sm:w-auto">
                            <Button
                                type="button"
                                variant="ghost"
                                className="rounded-xl text-xs h-9 font-semibold flex items-center gap-1"
                                onClick={() => setActionType(null)}
                                disabled={processing}
                            >
                                <ArrowLeft className="h-3.5 w-3.5" />
                                Back
                            </Button>
                            <Button
                                type="button"
                                variant="destructive"
                                className="rounded-xl text-xs h-9 font-semibold bg-rose-600 hover:bg-rose-700 shadow-sm"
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
