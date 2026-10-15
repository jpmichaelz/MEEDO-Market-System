import {
    AlertTriangle,
    BadgeCheck,
    Calendar,
    CheckCircle2,
    ExternalLink,
    FileText,
    Phone,
    ShieldAlert,
    ShieldCheck,
    Store,
    ZoomIn,
} from 'lucide-react';
import React, { useMemo } from 'react';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '@/components/ui/dialog';
import type { vendor } from '../type';

interface ConfirmApprovalDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    vendor: vendor | null;
    isApproving: boolean;
    onConfirm: (
        vendor: vendor,
        checked: boolean,
        onSuccess?: () => void,
        onError?: () => void,
    ) => void;
}

export const ConfirmApprovalDialog: React.FC<ConfirmApprovalDialogProps> = ({
    open,
    onOpenChange,
    vendor,
    isApproving,
    onConfirm,
}) => {
    const [isSubmitting, setIsSubmitting] = React.useState(false);

    React.useEffect(() => {
        if (!open) {
            setIsSubmitting(false);
        }
    }, [open]);

    const vendorName = useMemo(() => {
        if (!vendor) return 'Vendor';
        return (
            [
                vendor.vendor_first_name ??
                    vendor.vendor?.first_name ??
                    vendor.first_name ??
                    '',
                vendor.vendor_last_name ??
                    vendor.vendor?.last_name ??
                    vendor.last_name ??
                    '',
            ]
                .filter(Boolean)
                .join(' ')
                .trim() || 'Vendor'
        );
    }, [vendor]);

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

    if (!vendor) return null;

    const email = vendor.email || vendor.vendor?.email || '—';
    const contact =
        vendor.contact_number || vendor.vendor?.contact_number || '—';
    const stallNumber =
        vendor.stall_number || vendor.vendor?.stall_number || null;
    const establishment = vendor.establishment || 'Public Market';
    const vendorId =
        vendor.user_id ?? vendor.vendor_id ?? (vendor.vendor as any)?.vendor_id;
    const loi =
        vendor.letter_of_intent ??
        vendor.vendor?.letter_of_intent ??
        (vendor as any)?.letterOfIntent;
    const rawLoiPath = loi?.file_path;
    const streamLoiUrl =
        vendorId && loi ? `/staff/vendors/${vendorId}/loi-file` : null;
    const loiUrl =
        (loi as any)?.file_url ??
        streamLoiUrl ??
        (rawLoiPath
            ? rawLoiPath.startsWith('http') || rawLoiPath.startsWith('/')
                ? rawLoiPath
                : `/storage/${rawLoiPath}`
            : null);
    const loiUploadDate = loi?.created_at
        ? new Date(loi.created_at).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
          })
        : null;

    const registrationDate = vendor.created_at
        ? new Date(vendor.created_at).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
          })
        : null;

    const handleProceed = () => {
        setIsSubmitting(true);
        onConfirm(
            vendor,
            isApproving,
            () => {
                setIsSubmitting(false);
                onOpenChange(false);
            },
            () => {
                setIsSubmitting(false);
            },
        );
    };

    const handleOpenLoiInNewTab = () => {
        if (loiUrl) {
            window.open(loiUrl, '_blank', 'noopener,noreferrer');
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[680px] md:max-w-[800px] p-0 overflow-hidden border-none shadow-2xl rounded-2xl bg-white dark:bg-slate-900 max-h-[92vh] flex flex-col">
                {/* ── Header Banner ── */}
                <div
                    className={`relative px-5 sm:px-6 py-4.5 border-b overflow-hidden shrink-0 ${
                        isApproving
                            ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white'
                            : 'bg-gradient-to-r from-amber-600 via-orange-600 to-rose-700 text-white'
                    }`}
                >
                    {/* Ambient Glows */}
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.2),transparent_40%)] pointer-events-none" />
                    <div className="absolute -bottom-8 right-12 h-24 w-24 rounded-full bg-white/10 blur-2xl pointer-events-none" />

                    <div className="relative flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-white/15 backdrop-blur-md border border-white/25 shadow-xs shrink-0">
                                {isApproving ? (
                                    <ShieldCheck className="h-6 w-6 text-white" />
                                ) : (
                                    <ShieldAlert className="h-6 w-6 text-white" />
                                )}
                            </div>
                            <div className="min-w-0">
                                <DialogTitle className="text-base sm:text-lg font-bold leading-snug text-white truncate">
                                    {isApproving
                                        ? 'Review & Approve Vendor'
                                        : 'Confirm Approval Revocation'}
                                </DialogTitle>
                                <DialogDescription className="text-xs text-white/85 mt-0.5 truncate">
                                    {isApproving
                                        ? 'Inspect submitted documents before granting account approval.'
                                        : 'Review vendor information before restricting account access.'}
                                </DialogDescription>
                            </div>
                        </div>

                        <div className="hidden xs:flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-xs font-semibold text-white shrink-0">
                            <span>
                                ID: #{String(vendor.user_id).padStart(4, '0')}
                            </span>
                        </div>
                    </div>
                </div>

                {/* ── Main Content Body ── */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5">
                        {/* ── Left Column: Vendor Profile Details (5 cols) ── */}
                        <div className="md:col-span-5 space-y-3 flex flex-col">
                            {/* Vendor Overview Card */}
                            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-3.5 space-y-3 flex-1">
                                <div className="flex items-center gap-3 pb-3 border-b border-slate-200/80 dark:border-slate-800">
                                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500 via-blue-600 to-blue-700 text-white flex items-center justify-center font-bold text-sm shadow-xs shrink-0 ring-2 ring-white dark:ring-slate-900">
                                        {initials}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                                            {vendorName}
                                        </h4>
                                        <span className="text-[11px] text-slate-500 dark:text-slate-400 block truncate">
                                            {email}
                                        </span>
                                    </div>
                                </div>

                                <div className="space-y-2 text-xs">
                                    <div className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 shadow-2xs">
                                        <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-medium">
                                            <Phone className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                                            Phone
                                        </span>
                                        <span className="font-semibold text-slate-800 dark:text-slate-200 truncate ml-2">
                                            {contact}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 shadow-2xs">
                                        <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-medium">
                                            <Store className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                                            Stall
                                        </span>
                                        <span className="font-semibold text-slate-800 dark:text-slate-200 truncate ml-2">
                                            {stallNumber ? (
                                                <span className="text-blue-600 dark:text-blue-400">
                                                    Stall {stallNumber}
                                                </span>
                                            ) : (
                                                <span className="text-slate-400 font-normal">
                                                    Unassigned
                                                </span>
                                            )}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 shadow-2xs">
                                        <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-medium">
                                            <Calendar className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                                            Registered
                                        </span>
                                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                                            {registrationDate || '—'}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 shadow-2xs">
                                        <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-medium">
                                            <FileText className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                                            LOI Status
                                        </span>
                                        <span
                                            className={`inline-flex items-center gap-1 font-semibold text-[11px] ${
                                                loiUrl
                                                    ? 'text-emerald-600 dark:text-emerald-400'
                                                    : 'text-amber-600 dark:text-amber-400'
                                            }`}
                                        >
                                            {loiUrl ? (
                                                <>
                                                    <BadgeCheck size={12} />
                                                    <span>Uploaded</span>
                                                </>
                                            ) : (
                                                <span>Missing</span>
                                            )}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Contextual Notice */}
                            <div
                                className={`p-3 rounded-xl border text-xs leading-relaxed flex items-start gap-2.5 ${
                                    isApproving
                                        ? 'bg-blue-50 dark:bg-blue-950/30 border-blue-200/80 dark:border-blue-900/50 text-blue-900 dark:text-blue-200'
                                        : 'bg-amber-50 dark:bg-amber-950/30 border-amber-200/80 dark:border-amber-900/50 text-amber-900 dark:text-amber-200'
                                }`}
                            >
                                <AlertTriangle
                                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                                        isApproving
                                            ? 'text-blue-600 dark:text-blue-400'
                                            : 'text-amber-600 dark:text-amber-400'
                                    }`}
                                />
                                <div className="text-[11px] sm:text-xs">
                                    {isApproving ? (
                                        <span>
                                            Approving grants{' '}
                                            <strong>{vendorName}</strong>{' '}
                                            verified vendor status and activates
                                            portal privileges.
                                        </span>
                                    ) : (
                                        <span>
                                            Revoking approval will suspend{' '}
                                            <strong>{vendorName}</strong>'s
                                            access until reviewed again.
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* ── Right Column: LOI Document Preview (7 cols) ── */}
                        <div className="md:col-span-7 flex flex-col space-y-2">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-1.5">
                                    <FileText className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                                        Letter of Intent (LOI)
                                    </span>
                                </div>

                                {loiUrl && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        onClick={handleOpenLoiInNewTab}
                                        className="h-7 text-[11px] font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 px-2 rounded-lg flex items-center gap-1 cursor-pointer"
                                    >
                                        <ExternalLink className="w-3.5 h-3.5" />
                                        <span>Open Full Document</span>
                                    </Button>
                                )}
                            </div>

                            <div className="relative group flex flex-col items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-950/60 min-h-[280px] h-[320px] p-2 overflow-hidden shadow-inner">
                                {loiUrl ? (
                                    <>
                                        <div
                                            onClick={handleOpenLoiInNewTab}
                                            className="w-full h-full flex items-center justify-center overflow-hidden rounded-lg bg-white dark:bg-slate-900 shadow-sm border border-slate-200 dark:border-slate-800 cursor-pointer"
                                        >
                                            <img
                                                src={loiUrl}
                                                alt="Vendor Letter of Intent"
                                                className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                                                onError={(e) => {
                                                    if (vendorId) {
                                                        const target =
                                                            e.currentTarget;
                                                        const fallback = `/staff/vendors/${vendorId}/loi-file`;
                                                        if (
                                                            !target.src.includes(
                                                                '/staff/vendors/',
                                                            )
                                                        ) {
                                                            target.src =
                                                                fallback;
                                                        }
                                                    }
                                                }}
                                            />
                                        </div>

                                        {/* Hover Overlay Action */}
                                        <div className="absolute inset-0 bg-slate-950/50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center pointer-events-none">
                                            <button
                                                type="button"
                                                onClick={handleOpenLoiInNewTab}
                                                className="pointer-events-auto bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-4 py-2 rounded-xl shadow-lg flex items-center gap-2 transition-transform active:scale-95 cursor-pointer"
                                            >
                                                <ZoomIn className="w-4 h-4" />
                                                <span>View Full Image</span>
                                            </button>
                                        </div>

                                        {/* Date Tag */}
                                        {loiUploadDate && (
                                            <div className="absolute bottom-3 left-3 pointer-events-none">
                                                <span className="px-2 py-0.5 rounded-md bg-slate-900/80 text-white text-[10px] font-medium backdrop-blur-sm shadow-xs">
                                                    Uploaded: {loiUploadDate}
                                                </span>
                                            </div>
                                        )}
                                    </>
                                ) : (
                                    <div className="text-center py-8 px-4">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-200/60 dark:bg-slate-800 text-slate-400 dark:text-slate-500 mx-auto mb-2.5">
                                            <FileText className="w-6 h-6" />
                                        </div>
                                        <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            No Letter of Intent Uploaded
                                        </p>
                                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 max-w-[220px] mx-auto">
                                            This vendor has not attached an LOI
                                            document to their profile yet.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── Dialog Footer ── */}
                <div className="px-5 sm:px-6 py-3.5 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2.5 shrink-0">
                    <Button
                        type="button"
                        variant="outline"
                        disabled={isSubmitting}
                        onClick={() => onOpenChange(false)}
                        className="rounded-xl px-4 py-2 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 border-slate-300 dark:border-slate-700 cursor-pointer disabled:opacity-50"
                    >
                        Cancel
                    </Button>
                    <Button
                        type="button"
                        disabled={isSubmitting}
                        onClick={handleProceed}
                        className={`rounded-xl px-5 py-2 text-xs font-semibold text-white shadow-xs transition-all duration-200 hover:shadow-sm active:scale-98 cursor-pointer flex items-center gap-1.5 disabled:opacity-60 disabled:cursor-not-allowed ${
                            isApproving
                                ? 'bg-blue-600 hover:bg-blue-700'
                                : 'bg-rose-600 hover:bg-rose-700'
                        }`}
                    >
                        {isSubmitting ? (
                            <>
                                <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                <span>
                                    {isApproving
                                        ? 'Approving...'
                                        : 'Revoking...'}
                                </span>
                            </>
                        ) : isApproving ? (
                            <>
                                <CheckCircle2 className="w-4 h-4" />
                                <span>Approve Vendor</span>
                            </>
                        ) : (
                            <>
                                <ShieldAlert className="w-4 h-4" />
                                <span>Revoke Approval</span>
                            </>
                        )}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
};
