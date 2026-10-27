import { AlertTriangle, Calendar, Dices, ShieldAlert } from 'lucide-react';
import React, { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

interface EarlyManualSelectionWarningDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    stallNumber: string;
    establishment: string;
    scheduledDate: string | null;
    onConfirmProceed: (justification: string) => void;
}

export const EarlyManualSelectionWarningDialog: React.FC<
    EarlyManualSelectionWarningDialogProps
> = ({
    open,
    onOpenChange,
    stallNumber,
    establishment,
    scheduledDate,
    onConfirmProceed,
}) => {
    const [justification, setJustification] = useState('');
    const [prevOpen, setPrevOpen] = useState(open);

    if (open !== prevOpen) {
        setPrevOpen(open);
        if (open) {
            setJustification('');
        }
    }

    const formattedDate = scheduledDate
        ? new Date(scheduledDate).toLocaleString('en-US', {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
              year: 'numeric',
              hour: 'numeric',
              minute: '2-digit',
          })
        : 'N/A';

    const trimmedLength = justification.trim().length;
    const isJustificationValid = trimmedLength >= 15;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader className="space-y-3">
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-700 border border-amber-200 dark:bg-amber-950/70 dark:border-amber-800 dark:text-amber-300">
                            <AlertTriangle className="h-5 w-5" />
                        </div>
                        <div>
                            <DialogTitle className="text-lg font-extrabold text-amber-950 dark:text-amber-200">
                                Digital Raffle Currently Scheduled
                            </DialogTitle>
                            <DialogDescription className="text-xs font-medium text-amber-900/80 dark:text-amber-300/80">
                                Manual winner selection ahead of scheduled draw date
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <div className="space-y-4 py-2">
                    {/* Scheduled Date Info Card */}
                    <div className="rounded-xl border border-amber-200/90 bg-amber-50/80 p-3.5 dark:border-amber-900/60 dark:bg-amber-950/40 space-y-2">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                                <Dices className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                                Stall #{stallNumber} ({establishment})
                            </span>
                            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-amber-200/80 text-amber-900 dark:bg-amber-900/80 dark:text-amber-200 border border-amber-300/60">
                                Scheduled Draw
                            </span>
                        </div>

                        <div className="flex items-center gap-2 pt-1 border-t border-amber-200/70 dark:border-amber-900/40 text-xs font-bold text-amber-950 dark:text-amber-100">
                            <Calendar className="w-4 h-4 text-amber-700 dark:text-amber-300 shrink-0" />
                            <span>{formattedDate}</span>
                        </div>
                    </div>

                    <div className="space-y-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        <p>
                            A digital raffle has already been scheduled and announced for this stall location.
                        </p>
                        <p className="font-semibold text-amber-900 dark:text-amber-200">
                            Selecting a winner manually before the scheduled date will cancel the automatic draw and send non-selection SMS notifications to competing applicants.
                        </p>
                    </div>

                    {/* Mandatory Justification Textarea */}
                    <div className="space-y-1.5 pt-1 border-t border-slate-200/80 dark:border-slate-800">
                        <div className="flex items-center justify-between">
                            <label
                                htmlFor="early-raffle-justification"
                                className="text-xs font-bold text-slate-800 dark:text-slate-200"
                            >
                                Administrative Justification <span className="text-red-500">*</span>
                            </label>
                            <span
                                className={`text-[10px] font-semibold ${
                                    isJustificationValid
                                        ? 'text-emerald-600 dark:text-emerald-400'
                                        : 'text-amber-700 dark:text-amber-400'
                                }`}
                            >
                                {trimmedLength}/15 characters minimum
                            </span>
                        </div>
                        <textarea
                            id="early-raffle-justification"
                            value={justification}
                            onChange={(e) => setJustification(e.target.value)}
                            placeholder="State reason for manual winner selection ahead of the digital raffle (e.g. In-person emergency allotment directive)..."
                            rows={3}
                            className="w-full text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50 resize-y"
                        />
                        <p className="text-[10px] text-muted-foreground">
                            This justification will be permanently recorded in the system audit log.
                        </p>
                    </div>
                </div>

                <DialogFooter className="gap-2 sm:gap-0">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        className="text-xs font-semibold"
                    >
                        Keep Scheduled Raffle
                    </Button>
                    <Button
                        type="button"
                        disabled={!isJustificationValid}
                        onClick={() => {
                            onOpenChange(false);
                            onConfirmProceed(justification.trim());
                        }}
                        className="bg-amber-600 hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold gap-1.5 cursor-pointer"
                    >
                        <ShieldAlert className="w-3.5 h-3.5" />
                        Proceed to Manual Selection
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

