import { router } from "@inertiajs/react";
import { toast } from "sonner";
import Swal from "sweetalert2";
import type { SweetAlertResult } from "sweetalert2";
import type { vendor } from "@/pages/Market-Supervisor/Manage-vendors/type";
import { destroy } from "@/routes/market-supervisor/vendors";

// Helper function to get vendor full name
const getVendorName = (vendor: vendor) => {
    return vendor.vendor
        ? `${vendor.vendor.first_name || ''} ${vendor.vendor.last_name || ''}`.trim() ||
              'Vendor'
        : `${vendor.first_name || ''} ${vendor.last_name || ''}`.trim() || 'Vendor';
};

export const useDeleteVendor = () => {
    const handleDeleteVendor = async (
        vendor: vendor,
        event?: React.MouseEvent,
    ) => {
        // Prevent any default behavior
        if (event) {
            event.preventDefault();
            event.stopPropagation();
        }

        // Show modern confirmation dialog with SweetAlert2
        Swal.fire({
            title: 'Are you sure?',
            text: `You are about to delete ${getVendorName(vendor)}. This action cannot be undone.`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#dc2626', // red-600
            cancelButtonColor: '#6b7280', // gray-500
            confirmButtonText: 'Yes, delete it!',
        }).then((result: SweetAlertResult) => {
            if (result.isConfirmed) {
                router.delete(destroy({ id: vendor.user_id }).url, {
                    preserveScroll: true,
                    onSuccess: () => {
                        // Show modern success message with Sonner
                        toast.success('Vendor deleted successfully');
                    },
                    onError: (errors) => {
                        toast.error('Failed to delete vendor');
                        console.error(errors);
                    },
                });
            }
        });
    };

    return { handleDeleteVendor };
};