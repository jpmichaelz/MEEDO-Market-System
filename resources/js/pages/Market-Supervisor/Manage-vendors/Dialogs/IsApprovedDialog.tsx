import { AlertCircle, FileText, ShieldAlert } from 'lucide-react';
import React, { useMemo } from 'react';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '@/components/ui/dialog';

interface IsApprovedDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    vendorName: string;
}

export const IsApprovedDialog: React.FC<IsApprovedDialogProps> = ({
    open,
    onOpenChange,
    vendorName,
}) => {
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

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[540px] md:max-w-[580px] p-0 overflow-hidden border-none shadow-2xl rounded-2xl bg-white dark:bg-slate-900 max-h-[90vh] flex flex-col">
                {/* ── Header Banner ── */}
                <div className="relative px-5 sm:px-6 py-4.5 bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 text-white border-b border-amber-700 overflow-hidden shrink-0">
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.2),transparent_40%)] pointer-events-none" />
                    <div className="absolute -bottom-8 right-10 h-24 w-24 rounded-full bg-white/10 blur-2xl pointer-events-none" />

                    <div className="relative flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-white/15 backdrop-blur-md border border-white/25 shadow-xs shrink-0">
                                <ShieldAlert className="h-6 w-6 text-white" />
                            </div>
                            <div className="min-w-0">
                                <DialogTitle className="text-base sm:text-lg font-bold leading-snug text-white truncate">
                                    Cannot Approve Vendor
                                </DialogTitle>
                                <DialogDescription className="text-xs text-white/85 mt-0.5 truncate">
                                    Letter of Intent (LOI) submission is
                                    mandatory.
                                </DialogDescription>
                            </div>
                        </div>

                        <div className="hidden xs:flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-[11px] font-semibold text-white shrink-0">
                            <span>Action Blocked</span>
                        </div>
                    </div>
                </div>

                {/* ── Body Content ── */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
                    {/* Vendor Target Card */}
                    <div className="flex items-center gap-3 p-3 rounded-xl border border-amber-200/80 dark:border-amber-900/50 bg-amber-50/50 dark:bg-amber-950/20">
                        <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-300/50 dark:border-amber-700/50 flex items-center justify-center font-bold text-xs shrink-0">
                            {initials}
                        </div>
                        <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                                    {vendorName || 'Selected Vendor'}
                                </h4>
                                <span className="inline-flex items-center gap-1 px-2 py-0.2 rounded-full text-[10px] font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300 border border-amber-300/40">
                                    <AlertCircle size={10} />
                                    <span>LOI Missing</span>
                                </span>
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                This account cannot be activated without a
                                verified Letter of Intent.
                            </p>
                        </div>
                    </div>

                    {/* Policy / Requirement Notice Box */}
                    <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/40 p-3.5 space-y-2">
                        <div className="flex items-center gap-2">
                            <div className="p-1 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
                                <FileText size={14} />
                            </div>
                            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                                Compliance Requirement
                            </h5>
                        </div>
                        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                            Vendors must upload a signed Letter of Intent (LOI)
                            verifying their intent to operate within the public
                            market before account verification can be granted.
                        </p>
                    </div>

                    {/* Next Steps Roadmap */}
                    <div className="space-y-2.5">
                        <h5 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                            <span>Required Steps to Resolve</span>
                        </h5>

                        <div className="grid gap-2">
                            {/* Step 1 */}
                            <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 shadow-2xs">
                                <div className="h-7 w-7 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 flex items-center justify-center text-xs font-bold shrink-0">
                                    1
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                                        Vendor uploads Letter of Intent
                                    </p>
                                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                        Uploaded via the vendor portal or
                                        submitted in-person to market
                                        administration.
                                    </p>
                                </div>
                            </div>

                            {/* Step 2 */}
                            <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 shadow-2xs">
                                <div className="h-7 w-7 rounded-lg bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 flex items-center justify-center text-xs font-bold shrink-0">
                                    2
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                                        Supervisor reviews document
                                    </p>
                                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                        Inspect the submitted document under the
                                        vendor's Documents tab.
                                    </p>
                                </div>
                            </div>

                            {/* Step 3 */}
                            <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 shadow-2xs">
                                <div className="h-7 w-7 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center text-xs font-bold shrink-0">
                                    3
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                                        Account approval can be granted
                                    </p>
                                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                        Toggle the approval switch to activate
                                        vendor permissions.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── Footer ── */}
                <div className="px-5 sm:px-6 py-3.5 bg-slate-50 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end shrink-0">
                    <Button
                        type="button"
                        onClick={() => onOpenChange(false)}
                        className="rounded-xl px-6 py-2 text-xs font-semibold bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white shadow-xs hover:shadow-sm transition-all cursor-pointer"
                    >
                        Understood
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
};
