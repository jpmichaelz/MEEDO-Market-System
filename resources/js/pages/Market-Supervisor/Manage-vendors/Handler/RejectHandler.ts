import { router } from '@inertiajs/react';
import axios from 'axios';
import { toast } from 'sonner';

import { enqueueOutboxItem, generateClientUuid } from '@/services/offlineDb';
import type { vendor } from '../type';

export class RejectHandler {
    static handleReject(onDialogOpen: () => void): void {
        onDialogOpen();
    }

    static async rejectLetter(
        vendorData: vendor,
        reason: string,
        onProcessingChange: (isProcessing: boolean) => void,
        onDialogClose: () => void,
        onSuccess?: () => void
    ): Promise<void> {
        const loiId =
            vendorData?.vendor?.letter_of_intent?.loi_id ??
            vendorData?.letter_of_intent?.loi_id;
        if (!loiId) return;

        // If currently offline, queue into IndexedDB Outbox
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
            const clientUuid = generateClientUuid();
            const vendorName = [
                vendorData.vendor?.first_name ?? vendorData.first_name ?? '',
                vendorData.vendor?.last_name ?? vendorData.last_name ?? '',
            ]
                .filter(Boolean)
                .join(' ')
                .trim() || 'Vendor';

            await enqueueOutboxItem({
                client_uuid: clientUuid,
                action_type: 'supervisor_loi_approval',
                title: `LOI Revision Request: ${vendorName}`,
                subtitle: `Reason: ${reason}`,
                payload: {
                    loi_id: loiId,
                    approval_status: 'rejected',
                    rejection_reason: reason,
                },
            });

            toast.success('Letter of Intent revision request saved offline. Queued for sync.');
            onDialogClose();
            onSuccess?.();
            return;
        }

        onProcessingChange(true);
        try {
            const response = await axios.patch(
                `/market-supervisor/vendors/${vendorData.user_id}/reject`,
                {
                    loi_id: loiId,
                    rejection_reason: reason,
                },
            );

            if (response.data.success) {
                toast.success('Letter of Intent revision requested successfully!');
                onDialogClose();
                onSuccess?.();
                router.reload({ only: ['navigationBadges'] });
            }
        } catch (error: unknown) {
            console.error('Rejection error:', error);
            
            // Type guard for axios error
            if (error && typeof error === 'object' && 'response' in error) {
                const axiosError = error as { response?: { data?: { error?: string; errors?: Record<string, string[]> } } };
                
                // Show specific error message if available
                if (axiosError.response?.data?.error) {
                    toast.error(axiosError.response.data.error);
                } else if (axiosError.response?.data?.errors) {
                    // Handle validation errors
                    const validationErrors = Object.values(axiosError.response.data.errors).flat();
                    toast.error(String(validationErrors[0] || 'Validation failed'));
                } else {
                    toast.error('Failed to request revision. Please try again.');
                }
            } else {
                toast.error('Failed to request revision. Please try again.');
            }
        } finally {
            onProcessingChange(false);
        }
    }
}
