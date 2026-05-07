import { router } from '@inertiajs/react';
import { AlertTriangle, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { route } from 'ziggy-js';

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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface RentalApplication {
    application_id: number;
    vendor_id: number;
    vendor: {
        first_name: string;
        last_name: string;
        email: string;
    };
    stall: {
        stall_number: string;
    };
}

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

        setIsSubmitting(true);

        try {
            await router.patch(
                route(
                    'market-supervisor.rental-applications.update',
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

                        // Provide specific error feedback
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

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-red-600">
                        <AlertTriangle className="h-5 w-5" />
                        Reject Rental Application
                    </DialogTitle>
                    <DialogDescription>
                        You are about to reject the rental application from{' '}
                        <span className="font-semibold">
                            {application?.vendor?.first_name}{' '}
                            {application?.vendor?.last_name}
                        </span>{' '}
                        for stall{' '}
                        <span className="font-semibold">
                            {application?.stall?.stall_number}
                        </span>
                        . This action cannot be undone.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <Alert className="border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30">
                        <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                        <AlertDescription className="text-amber-800 dark:text-amber-300">
                            Rejecting this application will make the stall
                            available for other vendors.
                        </AlertDescription>
                    </Alert>

                    <div className="space-y-2">
                        <Label htmlFor="rejection_reason">
                            Rejection Reason{' '}
                            <span className="text-red-500">*</span>
                        </Label>
                        <Input
                            id="rejection_reason"
                            type="text"
                            value={rejectionReason}
                            onChange={(
                                e: React.ChangeEvent<HTMLInputElement>,
                            ) => setRejectionReason(e.target.value)}
                            placeholder="Please provide a clear reason for rejecting this application..."
                            maxLength={500}
                            required
                        />
                        <div className="text-xs text-muted-foreground text-right">
                            {rejectionReason.length}/500 characters
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="notes">
                            Additional Notes (Optional)
                        </Label>
                        <Input
                            id="notes"
                            type="text"
                            value={notes}
                            onChange={(
                                e: React.ChangeEvent<HTMLInputElement>,
                            ) => setNotes(e.target.value)}
                            placeholder="Any additional information or next steps for the vendor..."
                            maxLength={1000}
                        />
                        <div className="text-xs text-muted-foreground text-right">
                            {notes.length}/1000 characters
                        </div>
                    </div>

                    <DialogFooter>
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
                            disabled={isSubmitting || !rejectionReason.trim()}
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Rejecting...
                                </>
                            ) : (
                                'Reject Application'
                            )}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
