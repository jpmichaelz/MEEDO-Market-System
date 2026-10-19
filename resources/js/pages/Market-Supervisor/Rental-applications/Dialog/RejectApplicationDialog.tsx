import { router } from '@inertiajs/react';
import {
    AlertTriangle,
    Ban,
    FileText,
    Loader2,
    Store,
    User,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { route } from 'ziggy-js';

import { DetailRow } from '@/components/DetailRow';
import { Alert, AlertDescription } from '@/components/ui/alert';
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
import type { RentalApplication } from '../types';

interface RejectApplicationDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    application: RentalApplication | null;
    onSuccess?: () => void;
}

export function RejectApplicationDialog({
    open,
    onOpenChange,
    application,
    onSuccess,
}: RejectApplicationDialogProps) {
    const [rejectionReason, setRejectionReason] = useState('');
    const [notes, setNotes] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!application) return;

        if (!rejectionReason.trim()) {
            toast.error('Rejection reason is required');
            return;
        }

        if (rejectionReason.trim().length < 10) {
            toast.error('Please provide a detailed rejection reason (minimum 10 characters)');
            return;
        }

        setIsSubmitting(true);

        try {
            await router.patch(
                route(
                    'market-supervisor.rental-applications.reject',
                    application.application_id,
                ),
                {
                    application_status: 'rejected',
                    rejection_reason: rejectionReason.trim(),
                    notes: notes.trim() || undefined,
                },
                {
                    onSuccess: () => {
                        toast.success(
                            `Application rejected successfully. Stall ${application?.stall?.stall_number} is now available for other vendors.`,
                            { duration: 5000 },
                        );
                        setRejectionReason('');
                        setNotes('');
                        onOpenChange(false);
                        onSuccess?.();
                    },
                    onError: (errors) => {
                        console.error('Rejection failed:', errors);

                        if (errors?.rejection_reason) {
                            toast.error(
                                `Rejection reason error: ${errors.rejection_reason}`,
                            );
                        } else if (errors?.application_status) {
                            toast.error(
                                `Status update error: ${errors.application_status}`,
                            );
                        } else if (errors?.network) {
                            toast.error(
                                'Network error. Please check your connection and try again.',
                            );
                        } else {
                            toast.error(
                                'Failed to reject application. Please try again or contact support.',
                            );
                        }
                    },
                    onFinish: () => {
                        setIsSubmitting(false);
                    },
                },
            );
        } catch (error) {
            console.error('Unexpected error:', error);
            toast.error('An unexpected error occurred');
            setIsSubmitting(false);
        }
    };

    const handleClose = () => {
        if (!isSubmitting) {
            setRejectionReason('');
            setNotes('');
            onOpenChange(false);
        }
    };

    if (!application) return null;

    const vendorName = `${application.vendor.first_name} ${application.vendor.last_name}`;
    const stallNumber = application.stall.stall_number;

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-[540px]">
                <DialogHeader className="space-y-3">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100 text-red-600 border border-red-200 dark:bg-red-950/60 dark:border-red-900 dark:text-red-400">
                            <Ban className="h-5 w-5" />
                        </div>
                        <div>
                            <DialogTitle className="text-xl text-red-600 dark:text-red-400">
                                Reject Rental Application
                            </DialogTitle>
                            <DialogDescription className="text-xs">
                                Ref. ID #{application.application_id}
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4 pt-1">
                    {/* Summary Card */}
                    <div className="rounded-xl border border-border/80 bg-muted/30 p-3.5 space-y-2">
                        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                            Application Summary
                        </div>
                        <div className="grid grid-cols-2 gap-3 text-sm">
                            <DetailRow
                                icon={
                                    <User className="h-4 w-4 text-muted-foreground" />
                                }
                                label="Vendor"
                                value={vendorName}
                            />
                            <DetailRow
                                icon={
                                    <Store className="h-4 w-4 text-muted-foreground" />
                                }
                                label="Stall Number"
                                value={stallNumber}
                            />
                        </div>
                    </div>

                    {/* Warning Notice */}
                    <Alert className="border-red-200 bg-red-50/70 dark:border-red-900/50 dark:bg-red-950/30">
                        <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-400" />
                        <AlertDescription className="text-xs text-red-800 dark:text-red-300">
                            Rejecting this application will release Stall{' '}
                            <span className="font-semibold">{stallNumber}</span>{' '}
                            back to available status for other prospective
                            vendors.
                        </AlertDescription>
                    </Alert>

                    {/* Rejection Reason Textarea */}
                    <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                            <Label
                                htmlFor="rejection_reason"
                                className="text-xs font-semibold"
                            >
                                Rejection Reason{' '}
                                <span className="text-red-500">*</span>
                            </Label>
                            <span
                                className={`text-[11px] font-medium ${
                                    rejectionReason.length > 400
                                        ? 'text-amber-500'
                                        : 'text-muted-foreground'
                                }`}
                            >
                                {rejectionReason.length}/500
                            </span>
                        </div>
                        <textarea
                            id="rejection_reason"
                            value={rejectionReason}
                            onChange={(e) => setRejectionReason(e.target.value)}
                            placeholder="Provide a clear and specific reason for rejecting this application..."
                            maxLength={500}
                            rows={3}
                            required
                            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                        />
                    </div>

                    {/* Additional Notes Textarea */}
                    <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                            <Label
                                htmlFor="notes"
                                className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5"
                            >
                                <FileText className="h-3.5 w-3.5" />
                                Additional Notes (Optional)
                            </Label>
                            <span className="text-[11px] text-muted-foreground">
                                {notes.length}/1000
                            </span>
                        </div>
                        <textarea
                            id="notes"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Internal comments or guidance notes..."
                            maxLength={1000}
                            rows={2}
                            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                        />
                    </div>

                    <DialogFooter className="pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleClose}
                            disabled={isSubmitting}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="destructive"
                            disabled={isSubmitting || rejectionReason.trim().length < 10}
                            className="bg-red-600 hover:bg-red-700 font-medium"
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Rejecting...
                                </>
                            ) : (
                                <>
                                    <Ban className="mr-1.5 h-4 w-4" />
                                    Confirm Rejection
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
