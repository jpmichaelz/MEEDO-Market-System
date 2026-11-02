import type { vendor } from '@/pages/Market-Supervisor/Manage-vendors/type';

export const useLoiUploaded = () => {
    /**
     * Check if a vendor has uploaded a Letter of Intent
     * @param vendor - The vendor object to check
     * @returns boolean - true if LOI is uploaded, false otherwise
     */
    const hasLetterOfIntent = (vendor: vendor): boolean => {
        return !!(
            vendor.letter_of_intent?.file_path ||
            vendor.vendor?.letter_of_intent?.file_path ||
            (vendor as any)?.letterOfIntent?.file_path
        );
    };

    /**
     * Get vendor name for display purposes
     * @param vendor - The vendor object
     * @returns string - Formatted vendor name
     */
    const getVendorName = (vendor: vendor): string => {
        return vendor.vendor
            ? `${vendor.vendor.first_name || ''} ${vendor.vendor.last_name || ''}`.trim()
            : `${vendor.first_name || ''} ${vendor.last_name || ''}`.trim();
    };

    /**
     * Handle approval toggle with LOI validation
     * @param vendor - The vendor to check
     * @param checked - The desired approval state
     * @param onShowDialog - Callback to show the LOI validation dialog
     * @param onProceed - Callback to proceed with normal approval flow
     */
    const handleApprovalWithLoiCheck = (
        vendor: vendor,
        checked: boolean,
        onShowDialog: (vendor: vendor) => void,
        onProceed: (vendor: vendor, checked: boolean) => void,
    ) => {
        // If trying to approve without LOI, show validation dialog
        if (checked && !hasLetterOfIntent(vendor)) {
            onShowDialog(vendor);
            return;
        }

        // Proceed with normal approval flow
        onProceed(vendor, checked);
    };

    return {
        hasLetterOfIntent,
        getVendorName,
        handleApprovalWithLoiCheck,
    };
};
