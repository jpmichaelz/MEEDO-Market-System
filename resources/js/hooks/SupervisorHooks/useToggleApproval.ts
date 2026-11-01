import { router } from "@inertiajs/react";
import { toast } from "sonner";
import type { vendor } from "@/pages/Market-Supervisor/Manage-vendors/type";
import { approve } from "@/routes/market-supervisor/vendors";

// Helper function to get vendor full name
const getVendorName = (vendor: vendor) => {
    return vendor.vendor
        ? `${vendor.vendor.first_name || ''} ${vendor.vendor.last_name || ''}`.trim() ||
              'Vendor'
        : `${vendor.first_name || ''} ${vendor.last_name || ''}`.trim() || 'Vendor';
};

export const useToggleApproval = () => {
    const handleToggleApproval = (
        vendor: vendor,
        checked: boolean,
        setAllVendors: React.Dispatch<React.SetStateAction<vendor[]>>,
        setViewingVendor: React.Dispatch<React.SetStateAction<vendor | null>>,
        viewingVendor: vendor | null,
        notifyVendorApproved: (name: string, options?: Record<string, unknown>) => void,
        notifyVendorRejected: (name: string, message: string, options?: Record<string, unknown>) => void,
        onSuccessCallback?: () => void,
        onErrorCallback?: (errorMsg?: string) => void,
    ) => {
        router.patch(
            approve({ id: vendor.user_id }).url,
            { approval_status: checked ? 'approved' : 'pending' },
            {
                onSuccess: (page) => {

                    // Update local state
                    setAllVendors((prev) =>
                        prev.map((v) =>
                            v.user_id === vendor.user_id
                                ? {
                                      ...v,
                                      approval_status: checked
                                          ? 'approved'
                                          : 'pending',
                                      vendor: v.vendor
                                          ? {
                                                ...v.vendor,
                                                approval_status: checked
                                                    ? 'approved'
                                                    : 'pending',
                                            }
                                          : v.vendor,
                                  }
                                : v,
                        ),
                    );

                    // Update the viewing vendor if the modal is open
                    if (
                        viewingVendor &&
                        viewingVendor.user_id === vendor.user_id
                    ) {
                        setViewingVendor((prev) =>
                            prev
                                ? {
                                      ...prev,
                                      approval_status: checked
                                          ? 'approved'
                                          : 'pending',
                                      vendor: prev.vendor
                                          ? {
                                                ...prev.vendor,
                                                approval_status: checked
                                                    ? 'approved'
                                                    : 'pending',
                                            }
                                          : prev.vendor,
                                  }
                                : null,
                        );
                    }

                    // Show notification based on approval action
                    if (checked) {
                        notifyVendorApproved(getVendorName(vendor), {
                            description: 'Vendor can now access the system',
                        });
                    } else {
                        notifyVendorRejected(
                            getVendorName(vendor),
                            'Approval has been revoked',
                            {
                                description:
                                    'Vendor access has been temporarily suspended',
                            },
                        );
                    }
                    // Reload navigation badges
                    router.reload({ only: ['navigationBadges'] });
                    onSuccessCallback?.();
                },
                onError: (errors) => {
                    console.error('Failed to update approval status:', errors);
                    const errorMsg =
                        typeof errors === 'object' && errors !== null
                            ? Object.values(errors)[0]
                            : 'Failed to update vendor approval status.';
                    toast.error(String(errorMsg));
                    onErrorCallback?.(String(errorMsg));
                },
            },
        );
    };

    return { handleToggleApproval };
};