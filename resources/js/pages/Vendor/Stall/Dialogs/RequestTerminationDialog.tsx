import { useForm } from '@inertiajs/react';
import { AlertCircle, FileText, Send } from 'lucide-react';
import React from 'react';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

interface RequestTerminationDialogProps {
    isOpen: boolean;
    onClose: () => void;
    rentalId: number | null;
    stallNumber: string | null;
}

export function RequestTerminationDialog({
    isOpen,
    onClose,
    rentalId,
    stallNumber,
}: RequestTerminationDialogProps) {
    const { data, setData, post, processing, reset, errors } = useForm({
        termination_reason: 'voluntary',
        termination_notes: '',
    });

    const handleClose = () => {
        reset();
        onClose();
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!rentalId) return;

        post(`/vendor/stall-rentals/${rentalId}/request-termination`, {
            onSuccess: () => {
                handleClose();
            },
        });
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F141C] p-0 shadow-xl overflow-hidden text-slate-900 dark:text-slate-100">
                <DialogHeader className="p-5 border-b border-slate-100 dark:border-slate-800/80 bg-gradient-to-r from-red-50 to-amber-50/50 dark:from-red-950/20 dark:to-amber-950/20 flex-row items-center gap-3 space-y-0 text-left">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 shrink-0">
                        <FileText className="h-5 w-5" />
                    </div>
                    <div>
                        <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
                            Request Contract Termination
                        </DialogTitle>
                        <DialogDescription className="text-xs text-slate-500 dark:text-slate-400">
                            Lease closure request for <strong>Stall #{stallNumber}</strong>
                        </DialogDescription>
                    </div>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="p-5 space-y-4">
                    <Alert className="border-amber-500/30 bg-amber-50/60 dark:bg-amber-950/20 text-amber-900 dark:text-amber-200 rounded-xl p-3">
                        <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                        <AlertTitle className="font-bold text-xs">Supervisor Approval Required</AlertTitle>
                        <AlertDescription className="text-[11px] text-amber-800 dark:text-amber-300 mt-0.5 leading-relaxed">
                            Your termination request will be submitted to the Market Supervisor for review. Any unpaid rental balances must be settled prior to contract closure.
                        </AlertDescription>
                    </Alert>

                    <div className="space-y-1.5">
                        <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                            Reason for Termination <span className="text-red-500">*</span>
                        </Label>
                        <Select
                            value={data.termination_reason}
                            onValueChange={(val) => setData('termination_reason', val)}
                        >
                            <SelectTrigger className="h-9 text-xs bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 rounded-lg">
                                <SelectValue placeholder="Select reason" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="voluntary">Voluntary Relinquishment</SelectItem>
                                <SelectItem value="business_closure">Business Closure</SelectItem>
                                <SelectItem value="other">Other Reason</SelectItem>
                            </SelectContent>
                        </Select>
                        {errors.termination_reason && (
                            <p className="text-xs text-red-500 font-medium">{errors.termination_reason}</p>
                        )}
                    </div>

                    <div className="space-y-1.5">
                        <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                            Additional Details / Notes (Optional)
                        </Label>
                        <textarea
                            className="w-full min-h-[75px] p-2.5 text-xs border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-red-500/20 focus:border-red-500 outline-none resize-y placeholder:text-slate-400"
                            placeholder="Provide any explanations or remarks regarding your decision to terminate..."
                            value={data.termination_notes}
                            onChange={(e) => setData('termination_notes', e.target.value)}
                        />
                    </div>

                    <DialogFooter className="pt-2 flex flex-row items-center justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={handleClose}
                            disabled={processing}
                            className="h-8 px-4 text-xs font-semibold rounded-lg border-slate-200 dark:border-slate-800"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            size="sm"
                            disabled={processing}
                            className="h-8 px-4 text-xs font-bold bg-red-600 hover:bg-red-700 text-white rounded-lg shadow-sm"
                        >
                            <Send className="h-3.5 w-3.5 mr-1.5" />
                            {processing ? 'Submitting...' : 'Submit Request'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

