import {
    AlertTriangle,
    Calendar,
    CheckCircle2,
    ExternalLink,
    FileText,
    Phone,
    ShieldAlert,
    Store,
} from 'lucide-react';
import React from 'react';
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
    onConfirm: (vendor: vendor, checked: boolean) => void;
}

export const ConfirmApprovalDialog: React.FC<ConfirmApprovalDialogProps> = ({
    open,
    onOpenChange,
    vendor,
    isApproving,
    onConfirm,
}) => {
    if (!vendor) return null;

    const vendorName = vendor.vendor
        ? `${vendor.vendor.first_name || ''} ${vendor.vendor.last_name || ''}`.trim() ||
          'Vendor'
        : `${vendor.first_name || ''} ${vendor.last_name || ''}`.trim() ||
          'Vendor';

    const email = vendor.email || vendor.vendor?.email || '—';
    const contact =
        vendor.contact_number || vendor.vendor?.contact_number || '—';
    const stallNumber =
        vendor.stall_number || vendor.vendor?.stall_number || 'Unassigned';
    const loi = vendor.vendor?.letter_of_intent;
    const loiUrl = loi?.file_path ? `/storage/${loi.file_path}` : null;
    const loiUploadDate = loi?.created_at
        ? new Date(loi.created_at).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
          })
        : null;

    const handleProceed = () => {
        onConfirm(vendor, isApproving);
        onOpenChange(false);
    };

    const handleOpenLoiInNewTab = () => {
        if (loiUrl) {
            window.open(loiUrl, '_blank', 'noopener,noreferrer');
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[620px] md:max-w-[700px] p-0 overflow-hidden border-none shadow-2xl rounded-2xl bg-white dark:bg-slate-900 max-h-[90vh] flex flex-col">
                {/* Header Banner */}
                <div
                    className={`px-6 py-4 border-b flex items-center justify-between shrink-0 ${
                        isApproving
                            ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white'
                            : 'bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-700 text-white'
                    }`}
                >
                    <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md border border-white/30 shrink-0">
                            {isApproving ? (
                                <CheckCircle2 className="h-5 w-5 text-white" />
                            ) : (
                                <ShieldAlert className="h-5 w-5 text-white" />
                            )}
                        </div>
                        <div>
                            <DialogTitle className="text-base sm:text-lg font-bold leading-tight text-white">
                                {isApproving
                                    ? 'Review & Approve Vendor'
                                    : 'Confirm Approval Revocation'}
                            </DialogTitle>
                            <DialogDescription className="text-xs text-white/80 mt-0.5">
                                {isApproving
                                    ? 'Inspect submitted Letter of Intent before granting access.'
                                    : 'Review vendor information before restricting access.'}
                            </DialogDescription>
                        </div>
                    </div>

                    <div className="hidden xs:flex items-center gap-1 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-xs font-semibold text-white">
                        <span>
                            #VND-{String(vendor.user_id).padStart(4, '0')}
                        </span>
                    </div>
                </div>

                {/* Content Grid: Left side metadata, Right side LOI preview */}
                <div className="flex-1 overflow-y-auto p-5 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                        {/* Vendor Information (5 cols) */}
                        <div className="md:col-span-5 space-y-3 flex flex-col">
                            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-3 flex-1">
                                <div className="flex items-center gap-3 pb-3 border-b border-slate-200/80 dark:border-slate-800">
                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 text-white flex items-center justify-center font-bold text-sm shadow-xs shrink-0">
                                        {vendorName.charAt(0).toUpperCase()}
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
                                    <div className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800">
                                        <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-medium">
                                            <Phone className="w-3.5 h-3.5 text-slate-400" />{' '}
                                            Contact
                                        </span>
                                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                                            {contact}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800">
                                        <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-medium">
                                            <Store className="w-3.5 h-3.5 text-slate-400" />{' '}
                                            Stall
                                        </span>
                                        <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                                            {stallNumber !== 'Unassigned'
                                                ? `Stall #${stallNumber}`
                                                : 'Unassigned'}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800">
                                        <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-medium">
                                            <Calendar className="w-3.5 h-3.5 text-slate-400" />{' '}
                                            Submitted LOI
                                        </span>
                                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                                            {loiUploadDate || 'No LOI Document'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Warning / Notice */}
                            <div
                                className={`p-3 rounded-xl border text-xs leading-relaxed flex items-start gap-2.5 ${
                                    isApproving
                                        ? 'bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-900/50 text-blue-900 dark:text-blue-200'
                                        : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-300'
                                }`}
                            >
                                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-blue-600 dark:text-blue-400" />
                                <div>
                                    {isApproving ? (
                                        <span>
                                            Confirming approval grants{' '}
                                            <strong>{vendorName}</strong>{' '}
                                            immediate access to vendor services.
                                        </span>
                                    ) : (
                                        <span>
                                            Revoking approval will suspend{' '}
                                            <strong>{vendorName}</strong>'s
                                            access until approved again.
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Letter of Intent Document Preview Box (7 cols) */}
                        <div className="md:col-span-7 flex flex-col space-y-2">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 uppercase tracking-wider">
                                    <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                    Letter of Intent (LOI) Preview
                                </span>
                                {loiUrl && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        onClick={handleOpenLoiInNewTab}
                                        className="h-7 text-[11px] font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 px-2 rounded-lg flex items-center gap-1"
                                    >
                                        <ExternalLink className="w-3.5 h-3.5" />{' '}
                                        Open in New Tab
                                    </Button>
                                )}
                            </div>

                            <div className="relative group flex flex-col items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950/5 dark:bg-slate-950/60 min-h-[300px] h-[340px] p-2 overflow-hidden shadow-inner">
                                {loiUrl ? (
                                    <>
                                        <a
                                            href={loiUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="w-full h-full flex items-center justify-center overflow-hidden rounded-lg bg-white dark:bg-slate-900 shadow-sm border border-slate-200 dark:border-slate-800 cursor-pointer"
                                        >
                                            <img
                                                src={loiUrl}
                                                alt="Vendor Letter of Intent"
                                                className="max-h-full max-w-full object-contain transition-transform duration-200 group-hover:scale-[1.02]"
                                            />
                                        </a>

                                        {/* Hover overlay quick action opening target="_blank" */}
                                        <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center pointer-events-none">
                                            <a
                                                href={loiUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="pointer-events-auto bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-4 py-2 rounded-xl shadow-lg flex items-center gap-2"
                                            >
                                                <ExternalLink className="w-4 h-4" />{' '}
                                                Open LOI in New Tab
                                            </a>
                                        </div>
                                    </>
                                ) : (
                                    <div className="text-center py-10 px-4">
                                        <FileText className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                                        <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                                            No Letter of Intent Submitted
                                        </p>
                                        <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1 max-w-[220px] mx-auto">
                                            This vendor has not uploaded an LOI
                                            document yet.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer Buttons */}
                <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3 shrink-0">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        className="rounded-xl px-4 py-2 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 border-slate-300 dark:border-slate-700"
                    >
                        Cancel
                    </Button>
                    <Button
                        type="button"
                        onClick={handleProceed}
                        className={`rounded-xl px-6 py-2 text-xs font-semibold text-white shadow-md transition-all duration-200 hover:shadow-lg active:scale-98 ${
                            isApproving
                                ? 'bg-blue-600 hover:bg-blue-700'
                                : 'bg-slate-700 hover:bg-slate-800'
                        }`}
                    >
                        {isApproving ? 'Approve Vendor' : 'Revoke Approval'}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
};
