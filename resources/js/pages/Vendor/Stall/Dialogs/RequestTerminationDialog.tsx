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
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <FileText className="h-5 w-5 text-primary" />
                        Request Contract Termination
                    </DialogTitle>
                    <DialogDescription>
                        Submit a formal request to terminate your lease contract for <strong>Stall {stallNumber}</strong>.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4 py-2">
                    <Alert className="border-amber-500 bg-amber-50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200">
                        <AlertCircle className="h-4 w-4 text-amber-600" />
                        <AlertTitle className="font-semibold text-xs">Approval Required</AlertTitle>
                        <AlertDescription className="text-xs text-amber-800 dark:text-amber-300 mt-1">
                            Your termination request will be submitted to the Market Supervisor for review. Any unpaid rental balances must be settled prior to contract closure.
                        </AlertDescription>
                    </Alert>

                    <div className="space-y-2">
                        <Label className="text-xs font-semibold">Reason for Termination *</Label>
                        <Select
                            value={data.termination_reason}
                            onValueChange={(val) => setData('termination_reason', val)}
                        >
                            <SelectTrigger>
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

                    <div className="space-y-2">
                        <Label className="text-xs font-semibold">Additional Details / Notes (Optional)</Label>
                        <textarea
                            className="w-full min-h-[70px] p-2 text-xs border rounded-md bg-background focus:ring-2 focus:ring-primary focus:outline-none"
                            placeholder="Provide any explanations or remarks regarding your decision to terminate..."
                            value={data.termination_notes}
                            onChange={(e) => setData('termination_notes', e.target.value)}
                        />
                    </div>

                    <DialogFooter className="pt-2">
                        <Button type="button" variant="outline" onClick={handleClose} disabled={processing}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={processing}>
                            <Send className="h-3.5 w-3.5 mr-1.5" />
                            {processing ? 'Submitting...' : 'Submit Request'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
