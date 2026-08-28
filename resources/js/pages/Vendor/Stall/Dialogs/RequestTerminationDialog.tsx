import { useForm } from '@inertiajs/react';
import {
    AlertCircle,
    Building2,
    Check,
    CheckCircle2,
    Clock,
    FileText,
    HelpCircle,
    Info,
    Loader2,
    Send,
    ShieldAlert,
    Store,
    TrendingDown,
    UserX,
} from 'lucide-react';
import React, { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

interface RequestTerminationDialogProps {
    isOpen: boolean;
    onClose: () => void;
    rentalId: number | null;
    stallNumber: string | null;
    establishmentName?: string;
    monthlyRent?: number | string;
}

interface ReasonOption {
    id: string;
    title: string;
    subtitle: string;
    icon: React.ElementType;
    badge?: string;
}

const TERMINATION_REASONS: ReasonOption[] = [
    {
        id: 'voluntary',
        title: 'Voluntary Surrender',
        subtitle: 'Voluntary decision to give up the stall',
        icon: FileText,
    },
    {
        id: 'bankruptcy',
        title: 'Bankruptcy / Financial Loss',
        subtitle: 'No longer profitable or unable to pay rent and expenses',
        icon: TrendingDown,
        badge: 'Financial',
    },
    {
        id: 'business_closure',
        title: 'Closing Business',
        subtitle: 'Stopping store operations permanently',
        icon: Store,
    },
    {
        id: 'relocation',
        title: 'Moving to Another Location',
        subtitle: 'Transferring goods or stall to another place',
        icon: Building2,
    },
    {
        id: 'personal_reasons',
        title: 'Personal or Health Reasons',
        subtitle: 'Illness, family matters, or retirement',
        icon: UserX,
    },
    {
        id: 'other',
        title: 'Other Reason',
        subtitle: 'Type your own specific reason below',
        icon: HelpCircle,
        badge: 'Custom',
    },
];

export function RequestTerminationDialog({
    isOpen,
    onClose,
    rentalId,
    stallNumber,
    establishmentName,
    monthlyRent,
}: RequestTerminationDialogProps) {
    const { data, setData, post, processing, reset, errors, clearErrors } =
        useForm({
            termination_reason: 'voluntary',
            other_reason_details: '',
            termination_notes: '',
        });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmittedSuccess, setIsSubmittedSuccess] = useState(false);
    const [submittedReason, setSubmittedReason] = useState('');

    const handleClose = () => {
        reset();
        clearErrors();
        setIsSubmitting(false);
        setIsSubmittedSuccess(false);
        setSubmittedReason('');
        onClose();
    };

    const handleSelectReason = (reasonId: string) => {
        setData('termination_reason', reasonId);
        if (reasonId !== 'other') {
            setData('other_reason_details', '');
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!rentalId) return;

        setIsSubmitting(true);
        const reasonObj = TERMINATION_REASONS.find(
            (r) => r.id === data.termination_reason,
        );
        const reasonLabel =
            data.termination_reason === 'other' &&
            data.other_reason_details.trim()
                ? `Other: ${data.other_reason_details.trim()}`
                : reasonObj?.title || data.termination_reason;

        post(`/vendor/stall-rentals/${rentalId}/request-termination`, {
            onSuccess: () => {
                setIsSubmitting(false);
                setSubmittedReason(reasonLabel);
                setIsSubmittedSuccess(true);
            },
            onError: () => {
                setIsSubmitting(false);
            },
            onFinish: () => {
                setIsSubmitting(false);
            },
        });
    };

    const isOtherSelected = data.termination_reason === 'other';

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-xl rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white dark:bg-[#0C111C] p-0 shadow-2xl overflow-hidden text-slate-900 dark:text-slate-100 transition-all max-h-[92vh] flex flex-col">
                {isSubmittedSuccess ? (
                    /* ── SUCCESS STATE MODAL ── */
                    <div className="p-6 sm:p-8 flex flex-col items-center text-center animate-in fade-in zoom-in-95 duration-200">
                        {/* Success Animated Icon */}
                        <div className="relative mb-4">
                            <div className="h-16 w-16 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shadow-sm ring-8 ring-emerald-500/10">
                                <CheckCircle2 className="h-8 w-8 stroke-[2.2]" />
                            </div>
                        </div>

                        {/* Title & Summary */}
                        <DialogTitle className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                            Request Submitted Successfully!
                        </DialogTitle>
                        <DialogDescription className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-md leading-relaxed">
                            Your contract termination request for{' '}
                            <strong className="text-slate-800 dark:text-slate-200">
                                Stall #{stallNumber}
                            </strong>{' '}
                            has been transmitted and is currently{' '}
                            <strong className="text-amber-600 dark:text-amber-400">
                                waiting for the Market Supervisor's review
                            </strong>
                            .
                        </DialogDescription>

                        {/* Request Summary Card */}
                        <div className="w-full mt-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-4 text-left space-y-2.5 text-xs shadow-2xs">
                            <div className="flex items-center justify-between border-b border-slate-200/60 dark:border-slate-800 pb-2">
                                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-medium">
                                    <Store className="h-3.5 w-3.5 text-slate-400" />
                                    Stall Reference:
                                </span>
                                <span className="font-bold text-slate-900 dark:text-slate-100">
                                    Stall #{stallNumber}{' '}
                                    {establishmentName
                                        ? `• ${establishmentName}`
                                        : ''}
                                </span>
                            </div>

                            <div className="flex items-center justify-between border-b border-slate-200/60 dark:border-slate-800 pb-2">
                                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-medium">
                                    <FileText className="h-3.5 w-3.5 text-slate-400" />
                                    Reason Selected:
                                </span>
                                <span className="font-bold text-slate-900 dark:text-slate-100 truncate max-w-[220px]">
                                    {submittedReason || 'Voluntary Surrender'}
                                </span>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-medium">
                                    <Clock className="h-3.5 w-3.5 text-amber-500" />
                                    Current Status:
                                </span>
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-900/60">
                                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                                    Pending Supervisor Review
                                </span>
                            </div>
                        </div>

                        {/* What happens next box */}
                        <div className="w-full mt-4 p-3 rounded-xl bg-blue-50/60 dark:bg-blue-950/20 border border-blue-200/60 dark:border-blue-900/40 text-left flex items-start gap-2.5">
                            <Info className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                            <div className="text-[11px] text-blue-900 dark:text-blue-300/90 leading-relaxed">
                                <strong className="font-semibold block text-blue-950 dark:text-blue-200">
                                    What happens next?
                                </strong>
                                The Market Supervisor will review your clearance
                                and records. You will receive an official
                                notification once approved.
                            </div>
                        </div>

                        {/* Action Button */}
                        <div className="w-full mt-6 flex justify-end">
                            <Button
                                type="button"
                                onClick={handleClose}
                                className="w-full sm:w-auto px-6 h-9.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-xs cursor-pointer"
                            >
                                Got it, Done
                            </Button>
                        </div>
                    </div>
                ) : (
                    /* ── STANDARD FORM MODAL ── */
                    <>
                        {/* ── Ultra-Clean Modern Header ── */}
                        <div className="relative px-6 pt-5 pb-4 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/30 shrink-0">
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200/70 dark:border-rose-900/50 shadow-xs shrink-0">
                                        <ShieldAlert className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                                            Request Contract Termination
                                        </DialogTitle>
                                        <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                            Formal lease closure submission for
                                            review by Market Supervisor.
                                        </DialogDescription>
                                    </div>
                                </div>

                                {/* Stall Pill Badge */}
                                <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-2xs text-xs font-semibold text-slate-800 dark:text-slate-200">
                                    <Store className="h-3.5 w-3.5 text-rose-500" />
                                    <span>Stall #{stallNumber || 'N/A'}</span>
                                </div>
                            </div>

                            {/* Context Ribbon for Mobile / Small Screens */}
                            <div className="sm:hidden mt-3 flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 font-medium">
                                <span className="text-slate-400">Target:</span>
                                <span className="font-bold text-rose-600 dark:text-rose-400">
                                    Stall #{stallNumber}
                                </span>
                                {establishmentName && (
                                    <span>• {establishmentName}</span>
                                )}
                            </div>
                        </div>

                        {/* ── Form Body with Clean Spacing ── */}
                        <form
                            onSubmit={handleSubmit}
                            className="flex-1 overflow-y-auto px-6 py-4 space-y-4 min-h-0"
                        >
                            {/* Notice Banner */}
                            <div className="rounded-xl border border-amber-200/80 dark:border-amber-900/40 bg-amber-50/60 dark:bg-amber-950/20 p-3.5 flex items-start gap-3">
                                <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                                <div className="text-xs text-amber-900 dark:text-amber-200/90 leading-relaxed">
                                    <span className="font-bold text-amber-950 dark:text-amber-100">
                                        Important Notice:
                                    </span>{' '}
                                    Your contract termination will undergo
                                    review. Any outstanding rental dues must be
                                    settled prior to final release of clearance.
                                </div>
                            </div>

                            {/* Clean Reason Selector Cards */}
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <Label className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                                        Select Reason for Termination{' '}
                                        <span className="text-rose-500">*</span>
                                    </Label>
                                    <span className="text-[11px] text-slate-400 font-medium">
                                        Choose one option
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                    {TERMINATION_REASONS.map((option) => {
                                        const isSelected =
                                            data.termination_reason ===
                                            option.id;
                                        const Icon = option.icon;

                                        return (
                                            <button
                                                type="button"
                                                key={option.id}
                                                onClick={() =>
                                                    handleSelectReason(
                                                        option.id,
                                                    )
                                                }
                                                className={`group relative p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                                                    isSelected
                                                        ? 'bg-rose-50/60 dark:bg-rose-950/25 border-rose-500 dark:border-rose-600 ring-1 ring-rose-500/20 dark:ring-rose-500/30 shadow-2xs'
                                                        : 'bg-white dark:bg-slate-900/50 border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50/60 dark:hover:bg-slate-900'
                                                }`}
                                            >
                                                <div className="flex items-start justify-between gap-2">
                                                    <div className="flex items-center gap-2">
                                                        <div
                                                            className={`h-7 w-7 rounded-lg flex items-center justify-center transition-colors ${
                                                                isSelected
                                                                    ? 'bg-rose-600 text-white'
                                                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 group-hover:bg-slate-200 dark:group-hover:bg-slate-700'
                                                            }`}
                                                        >
                                                            <Icon className="h-3.5 w-3.5" />
                                                        </div>
                                                        <span
                                                            className={`text-xs font-bold transition-colors ${
                                                                isSelected
                                                                    ? 'text-rose-950 dark:text-rose-200'
                                                                    : 'text-slate-800 dark:text-slate-200'
                                                            }`}
                                                        >
                                                            {option.title}
                                                        </span>
                                                    </div>

                                                    {/* Selection Check Indicator */}
                                                    <div
                                                        className={`h-4 w-4 rounded-full border flex items-center justify-center shrink-0 transition-all ${
                                                            isSelected
                                                                ? 'border-rose-600 bg-rose-600 text-white shadow-2xs'
                                                                : 'border-slate-300 dark:border-slate-700'
                                                        }`}
                                                    >
                                                        {isSelected && (
                                                            <Check className="h-2.5 w-2.5 stroke-[3]" />
                                                        )}
                                                    </div>
                                                </div>

                                                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 leading-relaxed font-normal">
                                                    {option.subtitle}
                                                </p>
                                            </button>
                                        );
                                    })}
                                </div>
                                {errors.termination_reason && (
                                    <p className="text-xs text-rose-500 font-medium">
                                        {errors.termination_reason}
                                    </p>
                                )}
                            </div>

                            {/* Dynamic Specified Reason Input Box */}
                            {isOtherSelected && (
                                <div className="space-y-1.5 p-3.5 rounded-xl border border-rose-200/90 dark:border-rose-900/60 bg-rose-50/40 dark:bg-rose-950/20 animate-in fade-in slide-in-from-top-2 duration-200">
                                    <Label className="text-xs font-bold text-rose-950 dark:text-rose-200 flex items-center justify-between">
                                        <span className="flex items-center gap-1.5">
                                            <HelpCircle className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
                                            Specify Reason Details{' '}
                                            <span className="text-rose-500">
                                                *
                                            </span>
                                        </span>
                                        <span className="text-[10px] font-semibold text-rose-600 dark:text-rose-400 uppercase tracking-wider">
                                            Required
                                        </span>
                                    </Label>
                                    <Input
                                        type="text"
                                        autoFocus
                                        required
                                        placeholder="e.g., Financial liquidation, equipment breakdown, partnership dissolution..."
                                        value={data.other_reason_details}
                                        onChange={(e) =>
                                            setData(
                                                'other_reason_details',
                                                e.target.value,
                                            )
                                        }
                                        className="h-9 text-xs rounded-lg bg-white dark:bg-[#0C111C] border-rose-200 dark:border-rose-900/80 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 placeholder:text-slate-400 shadow-2xs"
                                    />
                                    {errors.other_reason_details && (
                                        <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">
                                            {errors.other_reason_details}
                                        </p>
                                    )}
                                    <p className="text-[10px] text-slate-500 dark:text-slate-400">
                                        This explanation will be highlighted for
                                        the supervisor during review.
                                    </p>
                                </div>
                            )}

                            {/* Remarks / Handover Notes */}
                            <div className="space-y-1.5">
                                <div className="flex items-center justify-between">
                                    <Label className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                                        Handover Remarks / Notes{' '}
                                        <span className="text-slate-400 normal-case font-normal">
                                            (Optional)
                                        </span>
                                    </Label>
                                    <span className="text-[10px] font-mono text-slate-400">
                                        {data.termination_notes.length}/1000
                                    </span>
                                </div>
                                <Textarea
                                    className="w-full min-h-[75px] p-3 text-xs border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-slate-900/50 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 outline-none resize-y placeholder:text-slate-400 dark:placeholder:text-slate-500 font-normal leading-relaxed shadow-2xs"
                                    placeholder="Provide any key turnover schedule, inventory clearance dates, or remarks..."
                                    value={data.termination_notes}
                                    maxLength={1000}
                                    onChange={(e) =>
                                        setData(
                                            'termination_notes',
                                            e.target.value,
                                        )
                                    }
                                />
                                {errors.termination_notes && (
                                    <p className="text-xs text-rose-500 font-medium">
                                        {errors.termination_notes}
                                    </p>
                                )}
                            </div>

                            {/* Footer Tip */}
                            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-100/60 dark:bg-slate-900/40 border border-slate-200/60 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400">
                                <Info className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                                <span>
                                    You will be notified once the Market
                                    Supervisor approves or responds to this
                                    request.
                                </span>
                            </div>

                            {/* ── Clean Actions Footer ── */}
                            <DialogFooter className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-row items-center justify-end gap-2 shrink-0">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={handleClose}
                                    disabled={processing || isSubmitting}
                                    className="h-9 px-4 text-xs font-semibold rounded-xl border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    size="sm"
                                    disabled={
                                        processing ||
                                        isSubmitting ||
                                        (isOtherSelected &&
                                            !data.other_reason_details.trim())
                                    }
                                    className="h-9 px-4 text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-xl shadow-xs gap-1.5 cursor-pointer disabled:opacity-50 transition-all"
                                >
                                    {processing || isSubmitting ? (
                                        <>
                                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                            Submitting...
                                        </>
                                    ) : (
                                        <>
                                            <Send className="h-3.5 w-3.5" />
                                            Submit Request
                                        </>
                                    )}
                                </Button>
                            </DialogFooter>
                        </form>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
}
