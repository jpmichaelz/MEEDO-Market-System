import { AlertTriangle, Info } from 'lucide-react';
import React from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
} from '@/components/ui/dialog';
import type { Application } from '../types';

interface PendingApplicationLimitModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    pendingApplications: Application[];
    maxLimit?: number;
}

export default function PendingApplicationLimitModal({
    open,
    onOpenChange,
    pendingApplications,
    maxLimit = 3,
}: PendingApplicationLimitModalProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[440px] p-5 sm:p-6 overflow-hidden border border-slate-200 dark:border-slate-800 shadow-xl rounded-2xl bg-white dark:bg-[#111622]">
                <div className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400 border border-amber-500/20">
                        <AlertTriangle className="h-5 w-5" />
                    </div>
                    <div className="space-y-1">
                        <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                            Application Limit Reached ({pendingApplications.length}/{maxLimit})
                        </DialogTitle>
                        <DialogDescription className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
                            You currently have {pendingApplications.length} rental application{pendingApplications.length > 1 ? 's' : ''} awaiting review. You cannot rent another stall at this time.
                        </DialogDescription>
                    </div>
                </div>

                {/* Compact List of Active Pending Submissions */}
                <div className="rounded-xl border border-slate-200/80 dark:border-slate-800/80 bg-slate-50/70 dark:bg-slate-900/50 p-3 space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-zinc-400 px-0.5">
                        <span>Your Pending Submissions</span>
                        <span className="text-amber-600 dark:text-amber-400 font-bold">
                            {pendingApplications.length} of {maxLimit} Slots Used
                        </span>
                    </div>

                    <div className="divide-y divide-slate-200/60 dark:divide-slate-800">
                        {pendingApplications.slice(0, 3).map((app) => (
                            <div
                                key={app.id}
                                className="py-1.5 first:pt-0 last:pb-0 flex items-center justify-between text-xs gap-2"
                            >
                                <div className="flex items-center gap-1.5 min-w-0">
                                    <span className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                                        Stall {app.stallNumber}
                                    </span>
                                    <span className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                                        • {app.stallLocation}
                                    </span>
                                </div>
                                <span className="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 capitalize">
                                    {app.status.replace('_', ' ')}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Helpful Note */}
                <div className="rounded-lg bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200/60 dark:border-blue-900/50 p-2.5 text-[11px] text-blue-900 dark:text-blue-200 leading-relaxed flex items-start gap-2">
                    <Info className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400 mt-0.5" />
                    <span>
                        Wait for the Market Supervisor to review your applications, or delete an existing pending application from your list if you wish to apply for another stall.
                    </span>
                </div>

                <DialogFooter className="sm:justify-end pt-1">
                    <Button
                        type="button"
                        onClick={() => onOpenChange(false)}
                        className="w-full h-9 bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900 text-xs font-semibold rounded-lg cursor-pointer transition-colors"
                    >
                        Understood, View My Applications
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

