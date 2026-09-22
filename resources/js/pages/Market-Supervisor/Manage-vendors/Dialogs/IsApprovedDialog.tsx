import { AlertCircle, FileWarning, ShieldAlert } from 'lucide-react';
import React, { useMemo } from 'react';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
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
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-lg sm:max-w-xl p-0 overflow-hidden border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161B26] shadow-2xl rounded-2xl">
                {/* ── Modal Header ── */}
                <div className="px-6 py-5 border-b bg-gradient-to-r from-amber-500 via-amber-600 to-orange-600 dark:from-amber-600 dark:via-amber-700 dark:to-orange-700 text-white shadow-xs">
                    <DialogHeader className="space-y-0 text-left">
                        <div className="flex items-center gap-3.5">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/20 border border-white/30 text-white shadow-xs">
                                <ShieldAlert className="h-6 w-6 stroke-[2.2]" />
                            </div>
                            <div className="space-y-0.5 min-w-0 flex-1">
                                <DialogTitle className="text-base sm:text-lg font-bold text-white truncate">
                                    Cannot Approve Vendor
                                </DialogTitle>
                                <DialogDescription className="text-xs sm:text-sm text-amber-100/90 truncate">
                                    Letter of Intent (LOI) submission is mandatory.
                                </DialogDescription>
                            </div>
                        </div>
                    </DialogHeader>
                </div>

                {/* ── Body Content ── */}
                <div className="p-6 space-y-4 bg-slate-50/50 dark:bg-[#111620]">
                    {/* Vendor Target Card */}
                    <div className="flex items-center justify-between gap-3 p-4 rounded-xl border border-amber-200/80 dark:border-amber-900/50 bg-amber-50/60 dark:bg-amber-950/20 shadow-2xs">
                        <div className="min-w-0">
                            <span className="text-[11px] uppercase font-bold text-amber-700 dark:text-amber-400 tracking-wider block">
                                Target Vendor
                            </span>
                            <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 truncate mt-0.5">
                                {vendorName || 'Selected Vendor'}
                            </h4>
                        </div>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-500 text-white shadow-xs shrink-0">
                            <FileWarning className="w-4 h-4" />
                            <span>LOI Missing</span>
                        </span>
                    </div>

                    {/* Clear Notice Box */}
                    <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#161B26] text-xs sm:text-sm space-y-2 shadow-2xs">
                        <div className="flex items-center gap-2 font-bold text-amber-600 dark:text-amber-400 text-xs sm:text-sm">
                            <AlertCircle className="w-4.5 h-4.5 shrink-0" />
                            <span>Why is approval blocked?</span>
                        </div>
                        <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed pl-6.5">
                            Under MEEDO market regulations, vendors must submit a verified signed Letter of Intent (LOI) before their account can be approved and made eligible for stall allocation.
                        </p>
                    </div>

                    <p className="text-xs text-slate-500 dark:text-slate-400 text-center font-medium">
                        The vendor must first upload their LOI through the vendor portal or submit in-person to administration.
                    </p>
                </div>

                {/* ── Footer ── */}
                <DialogFooter className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#161B26] flex items-center justify-end">
                    <Button
                        type="button"
                        onClick={() => onOpenChange(false)}
                        className="h-9.5 px-6 text-xs sm:text-sm font-semibold rounded-xl bg-amber-600 hover:bg-amber-700 text-white transition-colors cursor-pointer shadow-xs"
                    >
                        Understood
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};
