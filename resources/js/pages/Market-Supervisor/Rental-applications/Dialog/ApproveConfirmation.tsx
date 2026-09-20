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
    Sparkles,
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
> = ({ open, onOpenChange, application, onConfirm, isApproving }) => {
    const [occupancyStartDate, setOccupancyStartDate] = useState<string>(
        new Date().toISOString().split('T')[0],
    );
    const [notes, setNotes] = useState<string>('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (open) {
            setOccupancyStartDate(new Date().toISOString().split('T')[0]);
            setNotes('');
            setIsSubmitting(false);
        }
    }, [open, application]);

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
            <DialogContent className="sm:max-w-[540px] p-0 overflow-hidden border border-blue-200/60 dark:border-blue-900/40 shadow-2xl rounded-2xl bg-white dark:bg-[#0E131F]">
                {/* ── Supervisor Gradient Header ── */}
                <div
                    className={`px-5 sm:px-6 py-5 relative overflow-hidden border-b ${
                        isApproving
                            ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white border-blue-700/80'
                            : 'bg-gradient-to-r from-slate-800 via-slate-900 to-rose-950 text-white border-slate-700'
                    }`}
                >
                    {/* Ambient Glow Elements */}
                    <div className="absolute -right-8 -top-8 w-36 h-36 rounded-full bg-white/10 blur-2xl pointer-events-none" />
                    <div className="absolute left-1/3 -bottom-6 w-28 h-28 rounded-full bg-indigo-400/20 blur-xl pointer-events-none" />

                    <DialogHeader className="relative z-10 space-y-0 text-left">
                        <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3.5 min-w-0">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 backdrop-blur-md border border-white/25 text-white shadow-xs">
                                    {isApproving ? (
                                        <ShieldCheck className="h-6 w-6 stroke-[2.2]" />
                                    ) : (
                                        <ShieldAlert className="h-6 w-6 stroke-[2.2]" />
                                    )}
                                </div>

                                <div className="space-y-0.5 min-w-0 flex-1">
                                    <DialogTitle className="text-base sm:text-lg font-bold text-white tracking-tight truncate">
                                        {isApproving
                                            ? 'Approve Tenancy Application'
                                            : 'Revoke Tenancy Approval'}
                                    </DialogTitle>
                                    <DialogDescription className="text-xs text-blue-100/90 dark:text-slate-300 truncate">
                                        Ref. #{String(application.application_id).padStart(4, '0')} • Submitted {formatDate(application.submitted_at)}
                                    </DialogDescription>
                                </div>
                            </div>

                            <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-md text-white border border-white/20 uppercase tracking-wider shrink-0">
                                <Sparkles className="h-3 w-3" />
                                Supervisor
                            </span>
                        </div>
                    </DialogHeader>
                </div>

                {/* ── Modal Body Content ── */}
                <div className="p-5 sm:p-6 space-y-4 max-h-[calc(82vh-130px)] overflow-y-auto bg-slate-50/50 dark:bg-transparent">
                    {/* Application & Stall Summary Card */}
                    <div className="rounded-2xl border border-blue-100 dark:border-blue-900/40 bg-gradient-to-b from-blue-50/70 via-white to-slate-50/80 dark:from-blue-950/20 dark:via-slate-900/40 dark:to-slate-900/20 p-4 space-y-3.5 shadow-2xs">
                        {/* Vendor identity & Target Stall */}
                        <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="h-11 w-11 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-bold flex items-center justify-center text-sm shadow-xs ring-2 ring-white dark:ring-slate-800 shrink-0">
                                    {initials}
                                </div>
                                <div className="min-w-0">
                                    <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 truncate">
                                        {vendorName}
                                    </h4>
                                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 truncate">
                                        {application.vendor?.contact_number && (
                                            <span className="flex items-center gap-1">
                                                <Phone className="h-3 w-3 text-blue-500 shrink-0" />
                                                {application.vendor.contact_number}
                                            </span>
                                        )}
                                        {application.vendor?.email && (
                                            <span className="hidden sm:flex items-center gap-1 truncate">
                                                <Mail className="h-3 w-3 text-blue-500 shrink-0" />
                                                {application.vendor.email}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="text-right shrink-0">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-blue-600 text-white font-bold text-xs shadow-xs">
                                    <Store className="h-3.5 w-3.5" />
                                    Stall #{stallNumber}
                                </span>
                            </div>
                        </div>

                        {/* Location & Rate Quick Strip */}
                        <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-blue-100/80 dark:border-blue-900/30 text-xs">
                            <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 shadow-2xs">
                                <div className="h-7 w-7 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                                    <Building2 className="h-4 w-4" />
                                </div>
                                <div className="min-w-0">
                                    <span className="text-[10px] text-slate-400 dark:text-slate-500 block uppercase tracking-wider font-bold">
                                        Establishment
                                    </span>
                                    <span className="font-semibold text-slate-800 dark:text-slate-200 truncate block">
                                        {establishmentName}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 shadow-2xs">
                                <div className="h-7 w-7 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                                    <PesoSign className="h-4 w-4" />
                                </div>
                                <div className="min-w-0">
                                    <span className="text-[10px] text-slate-400 dark:text-slate-500 block uppercase tracking-wider font-bold">
                                        Monthly Rate
                                    </span>
                                    <span className="font-bold text-slate-900 dark:text-slate-100 font-mono truncate block">
                                        {formattedRate}/mo
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Interactive Form Controls */}
                    {isApproving ? (
                        <div className="space-y-3.5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-4 shadow-2xs">
                            <div className="space-y-1.5">
                                <Label
                                    htmlFor="occupancy_start_date"
                                    className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5"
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
                                    className="w-full h-9 text-xs bg-slate-50/80 dark:bg-slate-950 border-slate-200 dark:border-slate-800 rounded-xl focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer disabled:opacity-50"
                                />
                                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                    Effective tenancy start date for automated recurring billing cycle.
                                </p>
                            </div>

                            <div className="space-y-1.5">
                                <div className="flex justify-between items-center">
                                    <Label
                                        htmlFor="approval_notes"
                                        className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5"
                                    >
                                        <FileText className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                                        <span>Approval Remarks / Special Terms</span>
                                        <span className="text-[11px] font-normal text-slate-400 dark:text-slate-500">(Optional)</span>
                                    </Label>
                                    <span className="text-[10px] text-slate-400 font-mono">
                                        {notes.length}/500
                                    </span>
                                </div>
                                <textarea
                                    id="approval_notes"
                                    disabled={isSubmitting}
                                    value={notes}
                                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                                        setNotes(e.target.value)
                                    }
                                    placeholder="Add any specific guidelines, stall arrangements, or agreements..."
                                    className="w-full min-h-[64px] p-2.5 text-xs bg-slate-50/80 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 resize-y placeholder:text-slate-400 text-slate-900 dark:text-slate-100 disabled:opacity-50"
                                    rows={2}
                                    maxLength={500}
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-3.5 rounded-2xl border border-rose-200/90 dark:border-rose-900/50 bg-white dark:bg-slate-900/60 p-4 shadow-2xs">
                            <div className="space-y-1.5">
                                <div className="flex justify-between items-center">
                                    <Label
                                        htmlFor="revocation_reason"
                                        className="text-xs font-bold text-rose-800 dark:text-rose-300 flex items-center gap-1.5"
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
                                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                                        setNotes(e.target.value)
                                    }
                                    placeholder="State the official reason for revoking approval (e.g., failed to pay security deposit within deadline, document discrepancy, voluntary cancellation)..."
                                    className="w-full min-h-[74px] p-2.5 text-xs bg-rose-50/30 dark:bg-slate-950 border border-rose-200 dark:border-rose-900/50 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 resize-y placeholder:text-slate-400 text-slate-900 dark:text-slate-100 disabled:opacity-50"
                                    rows={3}
                                    maxLength={500}
                                    required
                                />
                                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                    This reason will be recorded in the audit trail and sent to {vendorName} via SMS and in-app notification.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Notice Callout Box */}
                    <div
                        className={`p-3.5 rounded-xl border text-xs flex items-start gap-3 ${
                            isApproving
                                ? 'border-blue-200/80 bg-blue-50/70 dark:border-blue-900/50 dark:bg-blue-950/30 text-blue-950 dark:text-blue-200'
                                : 'border-rose-200/80 bg-rose-50/70 dark:border-rose-900/50 dark:bg-rose-950/30 text-rose-950 dark:text-rose-200'
                        }`}
                    >
                        {isApproving ? (
                            <Info className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                        ) : (
                            <AlertTriangle className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                        )}
                        <div className="space-y-0.5">
                            <p className="text-xs font-bold">
                                {isApproving ? 'Supervisor Post-Approval Workflow' : 'Revocation Effect'}
                            </p>
                            <p className="text-[11px] opacity-90 leading-relaxed">
                                {isApproving
                                    ? `Approving creates the official stall tenancy agreement, activates automated recurring billing, and transmits SMS confirmation to ${vendorName}.`
                                    : `Revoking will permanently set this application to Revoked (cannot be toggled back), terminate any pending/active tenancy, release Stall #${stallNumber} for re-assignment, and notify ${vendorName} to submit a new rental application if they wish to apply again.`}
                            </p>
                        </div>
                    </div>
                </div>

                {/* ── Footer Actions ── */}
                <DialogFooter className="px-5 sm:px-6 py-3.5 border-t border-slate-200/80 dark:border-slate-800/80 bg-slate-50 dark:bg-slate-900/50 flex flex-row items-center justify-end gap-2.5">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isSubmitting}
                        className="h-9 px-4 text-xs font-semibold rounded-xl border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer disabled:pointer-events-none disabled:opacity-50"
                        onClick={() => onOpenChange(false)}
                    >
                        Cancel
                    </Button>

                    <Button
                        type="button"
                        size="sm"
                        disabled={isSubmitting}
                        onClick={handleConfirm}
                        className={`h-9 px-5 text-xs font-bold rounded-xl shadow-md transition-all duration-200 active:scale-[0.98] flex items-center gap-1.5 cursor-pointer disabled:pointer-events-none disabled:opacity-75 ${
                            isApproving
                                ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-700 hover:to-indigo-700 text-white shadow-blue-600/25'
                                : 'bg-gradient-to-r from-rose-600 to-red-700 hover:from-rose-700 hover:to-red-800 text-white shadow-rose-600/25'
                        }`}
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                <span>{isApproving ? 'Approving...' : 'Revoking...'}</span>
                            </>
                        ) : isApproving ? (
                            <>
                                <CheckCircle2 className="h-4 w-4 stroke-[2.2]" />
                                <span>Confirm & Approve</span>
                            </>
                        ) : (
                            <>
                                <ShieldAlert className="h-4 w-4 stroke-[2.2]" />
                                <span>Confirm Revocation</span>
                            </>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};
