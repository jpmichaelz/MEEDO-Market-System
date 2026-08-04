import { router } from '@inertiajs/react';
import axios from 'axios';
import { toast } from 'sonner';

import type { vendor } from '../type';

export class ApprovalHandler {
    static async approveLetter(
        vendorData: vendor,
        onProcessingChange: (isProcessing: boolean) => void,
        onSuccess?: () => void
    ): Promise<void> {
        if (!vendorData?.vendor?.letter_of_intent?.loi_id) return;

        onProcessingChange(true);
        try {
            const response = await axios.patch(
                `/market-supervisor/vendors/${vendorData.user_id}/approve`,
                {
                    loi_id: vendorData.vendor.letter_of_intent.loi_id,
                },
            );

            if (response.data.success) {
                toast.success('Letter of Intent approved successfully!');
                onSuccess?.();
                router.reload({ only: ['navigationBadges'] });
            }
        } catch (error) {
            console.error('Approval error:', error);
            toast.error('Failed to approve document. Please try again.');
        } finally {
            onProcessingChange(false);
        }
    }
}