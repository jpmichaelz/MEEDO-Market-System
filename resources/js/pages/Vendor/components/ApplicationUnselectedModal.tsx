import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    Building2,
    CheckCircle2,
    Info,
    Store,
    Trash2,
    XCircle,
} from 'lucide-react';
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

interface ApplicationUnselectedModalProps {
    vendor?: {
        vendor_id: number;
        first_name: string;
    };
    statusDetails?: {
        application_id: number;
        stall_number: string;
        establishment_name: string;
        application_status: string;
        rejection_reason?: string | null;
    } | null;
    onDismissAndApply: () => void;
    isDismissing?: boolean;
}

export default function ApplicationUnselectedModal({
    vendor,
    statusDetails,
    onDismissAndApply,
    isDismissing = false,
}: ApplicationUnselectedModalProps) {
    const [open, setOpen] = useState(false);

    useEffect(() => {
        if (!statusDetails) return;
        if (
            statusDetails.application_status !== 'cancelled' &&
            statusDetails.application_status !== 'rejected'
        ) {
            return;
        }

        setOpen(true);
    }, [vendor, statusDetails]);

    const handleClose = () => {
        setOpen(false);
    };

    if (
        !statusDetails ||
        (statusDetails.application_status !== 'cancelled' &&
            statusDetails.application_status !== 'rejected')
    ) {
        return null;
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="sm:max-w-[480px] p-0 overflow-hidden border-0 shadow-2xl rounded-2xl">
                {/* Header Banner - Soft Red/Rose Theme */}
                <div className="bg-gradient-to-br from-rose-600 via-red-600 to-rose-800 p-6 text-white text-center relative overflow-hidden">
                    <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/10 rounded-full blur-2xl pointer-events-none" />

                    <div className="mx-auto w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl border border-white/30 flex items-center justify-center mb-3 shadow-lg">
                        <XCircle className="w-8 h-8 text-white" />
                    </div>

                    <DialogTitle className="text-xl sm:text-2xl font-black tracking-tight drop-shadow-xs">
                        Application Update
                    </DialogTitle>
                    <DialogDescription className="text-xs sm:text-sm text-rose-100 font-medium mt-1">
                        Stall #{statusDetails.stall_number} (
                        {statusDetails.establishment_name})
                    </DialogDescription>
                </div>

                <div className="p-5 space-y-4 bg-white dark:bg-slate-900">
                    <div className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/40 p-4 space-y-2.5">
                        <div className="flex items-center gap-2">
                            <Store className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                            <span className="font-extrabold text-slate-900 dark:text-white text-xs">
                                Stall #{statusDetails.stall_number} —{' '}
                                {statusDetails.establishment_name}
                            </span>
                        </div>

                        <p className="text-xs text-rose-900/90 dark:text-rose-200/90 leading-relaxed font-medium">
                            {statusDetails.rejection_reason ||
                                'Another applicant was selected for this stall location. Your application for this stall is now closed.'}
                        </p>
                    </div>

                    <div className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 space-y-2">
                        <p className="font-bold text-slate-900 dark:text-white">
                            What can you do next?
                        </p>
                        <p className="text-slate-600 dark:text-slate-400">
                            Don't worry! You can clear this notification record and immediately apply for other available stalls in Meedo Public Market.
                        </p>
                    </div>

                    <DialogFooter className="flex-col sm:flex-row gap-2 pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleClose}
                            className="w-full sm:w-auto text-xs font-semibold"
                        >
                            Close Notice
                        </Button>
                        <Button
                            type="button"
                            disabled={isDismissing}
                            onClick={() => {
                                handleClose();
                                onDismissAndApply();
                            }}
                            className="w-full sm:w-auto bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs h-10 rounded-xl shadow-md gap-1.5 cursor-pointer"
                        >
                            <Trash2 className="w-4 h-4" />
                            <span>Dismiss & Apply Again</span>
                        </Button>
                    </DialogFooter>
                </div>
            </DialogContent>
        </Dialog>
    );
}
