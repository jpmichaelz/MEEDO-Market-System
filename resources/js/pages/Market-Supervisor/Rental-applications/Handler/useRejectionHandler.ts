import { router } from '@inertiajs/react';
import { useState } from 'react';
import { toast } from 'sonner';
import { route } from 'ziggy-js';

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

interface UseRejectionHandlerProps {
    onSuccess?: () => void;
}

export function useRejectionHandler({ onSuccess }: UseRejectionHandlerProps = {}) {
    const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false);
    const [pendingRejection, setPendingRejection] = useState<RentalApplication | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [rejectionReason, setRejectionReason] = useState('');
    const [notes, setNotes] = useState('');

    const showRejectionDialog = (application: RentalApplication) => {
        setPendingRejection(application);
        setRejectionReason('');
        setNotes('');
        setIsRejectDialogOpen(true);
    };

    const hideRejectionDialog = () => {
        if (!isSubmitting) {
            setIsRejectDialogOpen(false);
            setPendingRejection(null);
            setRejectionReason('');
            setNotes('');
        }
    };

    const handleReject = async () => {
        if (!pendingRejection || !rejectionReason.trim()) {
            toast.error('Rejection reason is required');
            return;
        }

        setIsSubmitting(true);

        try {
            await router.patch(
                route('market-supervisor.rental-applications.reject', pendingRejection.application_id),
                {
                    application_status: 'rejected',
                    rejection_reason: rejectionReason.trim(),
                    notes: notes.trim() || undefined,
                },
                {
                    onSuccess: () => {
                        toast.success('Application rejected successfully');
                        hideRejectionDialog();
                        onSuccess?.();
                    },
                    onError: (errors) => {
                        console.error('Rejection failed:', errors);
                        toast.error('Failed to reject application');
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

    return {
        isRejectDialogOpen,
        pendingRejection,
        isSubmitting,
        rejectionReason,
        notes,
        showRejectionDialog,
        hideRejectionDialog,
        handleReject,
        setRejectionReason,
        setNotes,
    };
}
