import { router } from '@inertiajs/react';
import axios from 'axios';
import { toast } from 'sonner';

import { enqueueOutboxItem, generateClientUuid } from '@/services/offlineDb';
import type { vendor } from '../type';

export class ApprovalHandler {
    static async approveLetter(
        vendorData: vendor,
        onProcessingChange: (isProcessing: boolean) => void,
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
                title: `LOI Approval: ${vendorName}`,
                subtitle: `Vendor ID: ${vendorData.vendor_id || vendorData.user_id}`,
                payload: {
                    loi_id: loiId,
                    approval_status: 'approved',
                },
            });

            toast.success('Letter of Intent approval saved offline. Queued for sync.');
            onSuccess?.();
            return;
        }

        onProcessingChange(true);
        try {
            const response = await axios.patch(
                `/market-supervisor/vendors/${vendorData.user_id}/approve`,
                {
                    approval_status: 'approved',
                    loi_id: loiId,
                },
            );

            if (response.data.success) {
                toast.success('Letter of Intent approved successfully!');
                onSuccess?.();
                router.reload({ only: ['navigationBadges'] });
            }
        } catch (error: any) {
            console.error('Approval error:', error);
            const msg =
                error?.response?.data?.message ||
                'Failed to approve document. Please try again.';
            toast.error(msg);
        } finally {
            onProcessingChange(false);
        }
    }
}