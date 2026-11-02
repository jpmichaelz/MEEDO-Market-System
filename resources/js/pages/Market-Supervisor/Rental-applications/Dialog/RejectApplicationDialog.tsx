import { router } from '@inertiajs/react';
import {
    AlertTriangle,
    Ban,
    FileText,
    Loader2,
    Store,
    User,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { route } from 'ziggy-js';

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

    const vendorName = useMemo(() => {
        if (!application?.vendor) return 'Vendor';
        return `${application.vendor.first_name || ''} ${application.vendor.last_name || ''}`.trim() || 'Vendor';
    }, [application]);

    const stallNumber = application?.stall?.stall_number || 'N/A';
    const isStallOccupied = Boolean(
        application?.stall_blocked || application?.stall?.status === 'occupied',
    );

    const quickReasons = useMemo(() => {
        if (isStallOccupied) {
            return [
                {
                    label: 'Stall Already Occupied',
                    text: `Stall ${stallNumber} is currently occupied by an active vendor. Application cannot be approved.`,
                },
                {
                    label: 'Incomplete Requirements',
                    text: 'Incomplete documentary requirements submitted for stall rental application.',
                },
                {
                    label: 'Section Mismatch',
                    text: 'Proposed merchandise or trade section does not comply with market zone allocation.',
                },
            ];
        }

        return [
            {
                label: 'Incomplete Requirements',
                text: 'Incomplete documentary requirements submitted for stall rental application.',
            },
            {
                label: 'Section Mismatch',
                text: 'Proposed merchandise or trade section does not comply with market zone allocation.',
            },
            {
                label: 'Withdrawn by Applicant',
                text: 'Application cancelled or withdrawn upon request by the applicant.',
            },
        ];
    }, [isStallOccupied, stallNumber]);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!application) return;

        if (!rejectionReason.trim()) {
            toast.error('Rejection reason is required');
            return;
        }

        if (rejectionReason.trim().length < 10) {
            toast.error(
                'Please provide a detailed rejection reason (minimum 10 characters)',
            );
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
                        const message = isStallOccupied
                            ? `Application rejected successfully. Closed pending request for Stall ${stallNumber}.`
                            : `Application rejected successfully. Stall ${stallNumber} remains available for other vendors.`;

                        toast.success(message, { duration: 5000 });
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

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-[540px] max-h-[90vh] overflow-y-auto">
                <DialogHeader className="space-y-2 text-left">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600 border border-red-200 dark:bg-red-950/60 dark:border-red-900 dark:text-red-400">
                            <Ban className="h-5 w-5" />
                        </div>
                        <div>
                            <DialogTitle className="text-lg font-semibold text-red-600 dark:text-red-400">
                                Reject Rental Application
                            </DialogTitle>
                            <DialogDescription className="text-xs text-muted-foreground">
                                Ref. ID #{application.application_id} • Review
                                rejection decision
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4 pt-1">
                    {/* Summary Card */}
                    <div className="rounded-xl border border-border/80 bg-muted/30 p-3 space-y-2">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                            Application Summary
                        </div>
                        <div className="grid grid-cols-2 gap-2.5">
                            <div className="flex items-center gap-2.5 rounded-lg border border-border/60 bg-background/90 p-2.5 shadow-2xs">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                                    <User className="h-4 w-4" />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                                        Vendor
                                    </p>
                                    <p
                                        className="text-xs font-semibold text-foreground truncate"
                                        title={vendorName}
                                    >
                                        {vendorName}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2.5 rounded-lg border border-border/60 bg-background/90 p-2.5 shadow-2xs">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                                    <Store className="h-4 w-4" />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                                        Stall Number
                                    </p>
                                    <p className="text-xs font-semibold text-foreground truncate">
                                        Stall {stallNumber}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Context-Aware Warning Notice */}
                    {isStallOccupied ? (
                        <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50/90 p-3 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
                            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                            <div className="text-xs leading-relaxed">
                                <p className="font-semibold text-amber-950 dark:text-amber-100">
                                    Stall Currently Occupied by Another Vendor
                                </p>
                                <p className="mt-0.5 text-amber-800 dark:text-amber-300">
                                    Stall{' '}
                                    <span className="font-semibold text-amber-950 dark:text-amber-100">
                                        {stallNumber}
                                    </span>{' '}
                                    is currently occupied by an active tenant.
                                    Rejecting this application will close this
                                    pending request without affecting the active
                                    tenant's lease.
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50/80 p-3 text-red-900 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-200">
                            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-red-600 dark:text-red-400" />
                            <div className="text-xs leading-relaxed text-red-800 dark:text-red-300">
                                Rejecting this application will decline the
                                request. Stall{' '}
                                <span className="font-semibold text-red-950 dark:text-red-100">
                                    {stallNumber}
                                </span>{' '}
                                will remain available for other prospective
                                applicants.
                            </div>
                        </div>
                    )}

                    {/* Quick Preset Reasons */}
                    <div className="space-y-1.5">
                        <div className="text-[11px] font-medium text-muted-foreground">
                            Quick Reason Suggestions:
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                            {quickReasons.map((reason) => (
                                <button
                                    key={reason.label}
                                    type="button"
                                    onClick={() =>
                                        setRejectionReason(reason.text)
                                    }
                                    className="inline-flex items-center rounded-md border border-border/80 bg-background px-2.5 py-1 text-[11px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground hover:border-foreground/30 transition-colors cursor-pointer"
                                >
                                    + {reason.label}
                                </button>
                            ))}
                        </div>
                    </div>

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
                                    rejectionReason.length > 0 &&
                                    rejectionReason.trim().length < 10
                                        ? 'text-amber-600 dark:text-amber-400'
                                        : rejectionReason.length > 400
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
                            placeholder="Provide a clear and specific reason for rejecting this application (sent to applicant)..."
                            maxLength={500}
                            rows={3}
                            required
                            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                        />
                        {rejectionReason.length > 0 &&
                            rejectionReason.trim().length < 10 && (
                                <p className="text-[11px] text-amber-600 dark:text-amber-400">
                                    Minimum 10 characters required (
                                    {10 - rejectionReason.trim().length} more
                                    needed).
                                </p>
                            )}
                    </div>

                    {/* Additional Notes Textarea */}
                    <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                            <Label
                                htmlFor="notes"
                                className="text-xs font-medium text-muted-foreground flex items-center gap-1.5"
                            >
                                <FileText className="h-3.5 w-3.5" />
                                Internal Notes (Optional)
                            </Label>
                            <span className="text-[11px] text-muted-foreground">
                                {notes.length}/1000
                            </span>
                        </div>
                        <textarea
                            id="notes"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Internal notes or supervisor remarks (not visible to applicant)..."
                            maxLength={1000}
                            rows={2}
                            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                        />
                    </div>

                    {/* Footer Buttons - Explicit flex row right aligned */}
                    <DialogFooter className="flex flex-row items-center justify-end gap-2 pt-3 border-t">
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
                            disabled={
                                isSubmitting ||
                                rejectionReason.trim().length < 10
                            }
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
