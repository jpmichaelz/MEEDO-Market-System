import {
    AlertTriangle,
    Building2,
    Calendar,
    CheckCircle2,
    FileText,
    Info,
    Loader2,
    Mail,
    Phone,
    ShieldAlert,
    ShieldCheck,
    Store,
} from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';

import { PesoSign } from '@/components/CurrencyIcon';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

import type { RentalApplication } from '../types';

interface ApproveConfirmationDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    application: RentalApplication | null;
    initialNotes?: string;
    onConfirm: (
        application: RentalApplication,
        checked: boolean,
        occupancyStartDate?: string,
        notes?: string,
    ) => void;
    isApproving: boolean;
}

export const ApproveConfirmationDialog: React.FC<
    ApproveConfirmationDialogProps
> = ({
    open,
    onOpenChange,
    application,
    initialNotes,
    onConfirm,
    isApproving,
}) => {
    const [occupancyStartDate, setOccupancyStartDate] = useState<string>(() =>
        new Date().toISOString().split('T')[0],
    );
    const [notes, setNotes] = useState<string>(() => initialNotes || '');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [prevOpen, setPrevOpen] = useState(open);

    if (open !== prevOpen) {
        setPrevOpen(open);
        if (open) {
            setOccupancyStartDate(new Date().toISOString().split('T')[0]);
            setNotes(initialNotes || '');
            setIsSubmitting(false);
        }
    }

    const vendorName = useMemo(() => {
        if (!application?.vendor) return 'Vendor';
        return (
            `${application.vendor.first_name || ''} ${application.vendor.last_name || ''}`.trim() ||
            'Vendor'
        );
    }, [application]);

    const initials = useMemo(() => {
        return (
            vendorName
                .split(' ')
                .filter(Boolean)
                .slice(0, 2)
                .map((n) => n[0].toUpperCase())
                .join('') || 'V'
        );
    }, [vendorName]);

    const stallNumber = application?.stall?.stall_number || 'N/A';
    const establishmentRaw = application?.stall?.establishment;
    const establishmentName = useMemo(() => {
        if (!establishmentRaw) return 'Public Market';
        if (typeof establishmentRaw === 'string') {
            const map: Record<string, string> = {
                bus_terminal: 'Bus Terminal',
                public_market: 'Public Market',
                public_gymnasium: 'Public Gymnasium',
                lambago_cafe_barangay_6: 'Lambago Cafe (Brgy 6)',
                lambago_cafe_barangay_3: 'Lambago Cafe (Brgy 3)',
                memory_square: 'Memory Square',
            };
            return (
                map[establishmentRaw] ||
                establishmentRaw
                    .replace(/_/g, ' ')
                    .replace(/\b\w/g, (c) => c.toUpperCase())
            );
        }
        return (establishmentRaw as { name?: string }).name || 'Public Market';
    }, [establishmentRaw]);

    const rentalRate = application?.stall?.rental_rate;
    const formattedRate = rentalRate
        ? new Intl.NumberFormat('en-PH', {
              style: 'currency',
              currency: 'PHP',
          }).format(Number(rentalRate))
        : '—';

    const formatDate = (dateString?: string) => {
        if (!dateString) return '—';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    if (!application) return null;

    const handleConfirm = () => {
        setIsSubmitting(true);
        onConfirm(application, isApproving, occupancyStartDate, notes);
        setTimeout(() => {
            setIsSubmitting(false);
            onOpenChange(false);
        }, 120);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-lg p-0 overflow-hidden border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161B26] shadow-xl rounded-2xl">
                {/* ── Modal Header ── */}
                <div
                    className={`px-5 py-4 border-b ${
                        isApproving
                            ? 'bg-blue-300 dark:bg-blue-950/60 border-blue-200 dark:border-blue-900/60'
                            : 'bg-rose-300 dark:bg-rose-950/60 border-rose-200 dark:border-rose-900/60'
                    }`}
                >
                    <DialogHeader className="space-y-0 text-left">
                        <div className="flex items-center gap-3">
                            <div className="shrink-0 flex items-center justify-center">
                                {isApproving ? (
                                    <ShieldCheck className="h-7 w-7 text-blue-600 dark:text-blue-400 stroke-[2.2]" />
                                ) : (
                                    <ShieldAlert className="h-7 w-7 text-rose-600 dark:text-rose-500 stroke-[2.2]" />
                                )}
                            </div>

                            <div className="space-y-0.5 min-w-0 flex-1">
                                <DialogTitle
                                    className={`text-sm sm:text-base font-bold truncate ${
                                        isApproving
                                            ? 'text-slate-900 dark:text-slate-100'
                                            : 'text-slate-900 dark:text-slate-100'
                                    }`}
                                >
                                    {isApproving
                                        ? 'Approve Tenancy Application'
                                        : 'Revoke Tenancy Approval'}
                                </DialogTitle>
                                <DialogDescription
                                    className={`text-xs truncate ${
                                        isApproving
                                            ? 'text-blue-600/90 dark:text-blue-400/90'
                                            : 'text-rose-600/90 dark:text-rose-400/90'
                                    }`}
                                >
                                    Ref. #
                                    {String(
                                        application.application_id,
                                    ).padStart(4, '0')}{' '}
                                    • Submitted{' '}
                                    {formatDate(application.submitted_at)}
                                </DialogDescription>
                            </div>
                        </div>
                    </DialogHeader>
                </div>

                {/* ── Modal Body Content ── */}
                <div className="p-5 space-y-4 max-h-[calc(80vh-130px)] overflow-y-auto bg-slate-50/50 dark:bg-[#111620]">
                    {/* Application & Stall Summary Card */}
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161B26] p-3.5 space-y-3 shadow-2xs">
                        {/* Vendor identity & Target Stall */}
                        <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5 min-w-0">
                                <div className="h-9 w-9 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold flex items-center justify-center text-xs shrink-0 border border-slate-200 dark:border-slate-700">
                                    {initials}
                                </div>
                                <div className="min-w-0">
                                    <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                                        {vendorName}
                                    </h4>
                                    <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                        {application.vendor?.contact_number && (
                                            <span className="flex items-center gap-1">
                                                <Phone className="h-3 w-3 text-slate-400 shrink-0" />
                                                {
                                                    application.vendor
                                                        .contact_number
                                                }
                                            </span>
                                        )}
                                        {application.vendor?.email && (
                                            <span className="hidden sm:flex items-center gap-1 truncate">
                                                <Mail className="h-3 w-3 text-slate-400 shrink-0" />
                                                {application.vendor.email}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="text-right shrink-0">
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200/80 dark:border-blue-900/60 font-bold text-xs">
                                    <Store className="h-3.5 w-3.5" />
                                    Stall #{stallNumber}
                                </span>
                            </div>
                        </div>

                        {/* Location & Rate Quick Strip */}
                        <div className="grid grid-cols-2 gap-2 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 text-xs">
                            <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
                                <div className="h-6 w-6 rounded-md bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                                    <Building2 className="h-3.5 w-3.5" />
                                </div>
                                <div className="min-w-0">
                                    <span className="text-[10px] text-slate-400 dark:text-slate-500 block font-medium">
                                        Establishment
                                    </span>
                                    <span className="font-semibold text-slate-800 dark:text-slate-200 truncate block text-[11px]">
                                        {establishmentName}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
                                <div className="h-6 w-6 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                                    <PesoSign className="h-3.5 w-3.5" />
                                </div>
                                <div className="min-w-0">
                                    <span className="text-[10px] text-slate-400 dark:text-slate-500 block font-medium">
                                        Monthly Rate
                                    </span>
                                    <span className="font-bold text-slate-900 dark:text-slate-100 font-mono truncate block text-[11px]">
                                        {formattedRate}/mo
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Interactive Form Controls */}
                    {isApproving ? (
                        <div className="space-y-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161B26] p-3.5 shadow-2xs">
                            <div className="space-y-1">
                                <Label
                                    htmlFor="occupancy_start_date"
                                    className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5"
                                >
                                    <Calendar className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                                    <span>Occupancy Start Date</span>
                                    <span className="text-rose-500">*</span>
                                </Label>
                                <Input
                                    id="occupancy_start_date"
                                    type="date"
                                    disabled={isSubmitting}
                                    value={occupancyStartDate}
                                    onChange={(e) =>
                                        setOccupancyStartDate(e.target.value)
                                    }
                                    min={new Date().toISOString().split('T')[0]}
                                    className="w-full h-8.5 text-xs bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-lg focus-visible:ring-1 focus-visible:ring-blue-500 cursor-pointer disabled:opacity-50"
                                />
                                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                                    Effective tenancy start date for automated
                                    recurring billing cycle.
                                </p>
                            </div>

                            <div className="space-y-1">
                                <div className="flex justify-between items-center">
                                    <Label
                                        htmlFor="approval_notes"
                                        className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5"
                                    >
                                        <FileText className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                                        <span>
                                            Approval Remarks / Special Terms
                                        </span>
                                        <span className="text-[10px] font-normal text-slate-400 dark:text-slate-500">
                                            (Optional)
                                        </span>
                                    </Label>
                                    <span className="text-[10px] text-slate-400 font-mono">
                                        {notes.length}/500
                                    </span>
                                </div>
                                <textarea
                                    id="approval_notes"
                                    disabled={isSubmitting}
                                    value={notes}
                                    onChange={(
                                        e: React.ChangeEvent<HTMLTextAreaElement>,
                                    ) => setNotes(e.target.value)}
                                    placeholder="Add any specific guidelines, stall arrangements, or agreements..."
                                    className="w-full min-h-[60px] p-2.5 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500 resize-y placeholder:text-slate-400 text-slate-900 dark:text-slate-100 disabled:opacity-50"
                                    rows={2}
                                    maxLength={500}
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-3 rounded-xl border border-rose-200 dark:border-rose-900/40 bg-white dark:bg-[#161B26] p-3.5 shadow-2xs">
                            <div className="space-y-1">
                                <div className="flex justify-between items-center">
                                    <Label
                                        htmlFor="revocation_reason"
                                        className="text-xs font-semibold text-rose-800 dark:text-rose-300 flex items-center gap-1.5"
                                    >
                                        <ShieldAlert className="h-3.5 w-3.5 text-rose-600 dark:text-rose-400" />
                                        <span>Reason for Revocation</span>
                                        <span className="text-rose-500">*</span>
                                    </Label>
                                    <span className="text-[10px] text-slate-400 font-mono">
                                        {notes.length}/500
                                    </span>
                                </div>
                                <textarea
                                    id="revocation_reason"
                                    disabled={isSubmitting}
                                    value={notes}
                                    onChange={(
                                        e: React.ChangeEvent<HTMLTextAreaElement>,
                                    ) => setNotes(e.target.value)}
                                    placeholder="State the official reason for revoking approval (e.g., failed to pay security deposit within deadline, document discrepancy, voluntary cancellation)..."
                                    className="w-full min-h-[70px] p-2.5 text-xs bg-rose-50/20 dark:bg-slate-900 border border-rose-200 dark:border-rose-900/50 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-rose-500 resize-y placeholder:text-slate-400 text-slate-900 dark:text-slate-100 disabled:opacity-50"
                                    rows={3}
                                    maxLength={500}
                                    required
                                />
                                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                                    This reason will be recorded in the audit
                                    trail and sent to {vendorName} via SMS and
                                    in-app notification.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Notice Callout Box */}
                    <div
                        className={`p-3 rounded-lg border text-xs flex items-start gap-2.5 ${
                            isApproving
                                ? 'border-blue-200 bg-blue-50/60 dark:border-blue-900/40 dark:bg-blue-950/30 text-blue-950 dark:text-blue-200'
                                : 'border-amber-200 bg-amber-50/60 dark:border-amber-900/40 dark:bg-amber-950/30 text-amber-950 dark:text-amber-200'
                        }`}
                    >
                        {isApproving ? (
                            <Info className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                        ) : (
                            <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                        )}
                        <div className="space-y-0.5">
                            <p className="text-xs font-semibold">
                                {isApproving
                                    ? 'Supervisor Post-Approval Workflow'
                                    : 'Revocation Effect'}
                            </p>
                            <p className="text-[11px] opacity-85 leading-relaxed">
                                {isApproving
                                    ? `Approving creates the official stall tenancy agreement, activates automated recurring billing, and transmits SMS confirmation to ${vendorName}.`
                                    : `Revoking will permanently set this application to Revoked (cannot be toggled back), terminate any pending/active tenancy, release Stall #${stallNumber} for re-assignment, and notify ${vendorName} to submit a new rental application if they wish to apply again.`}
                            </p>
                        </div>
                    </div>
                </div>

                {/* ── Footer Actions ── */}
                <DialogFooter className="px-5 py-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#161B26] flex flex-row items-center justify-end gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isSubmitting}
                        className="h-8.5 px-3.5 text-xs font-semibold rounded-lg border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer disabled:pointer-events-none disabled:opacity-50"
                        onClick={() => onOpenChange(false)}
                    >
                        Cancel
                    </Button>

                    <Button
                        type="button"
                        size="sm"
                        disabled={isSubmitting}
                        onClick={handleConfirm}
                        className={`h-8.5 px-4 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer disabled:pointer-events-none disabled:opacity-75 ${
                            isApproving
                                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                                : 'bg-rose-600 hover:bg-rose-700 text-white'
                        }`}
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                <span>
                                    {isApproving
                                        ? 'Approving...'
                                        : 'Revoking...'}
                                </span>
                            </>
                        ) : isApproving ? (
                            <>
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                <span>Confirm & Approve</span>
                            </>
                        ) : (
                            <>
                                <ShieldAlert className="h-3.5 w-3.5" />
                                <span>Confirm Revocation</span>
                            </>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};
