import axios from 'axios';
import { useCallback } from 'react';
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

export const useDeleteVendor = (refreshVendors: () => void) => {
    const handleDeleteVendor = useCallback(async (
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
        }).then(async (result: SweetAlertResult) => {
            if (result.isConfirmed) {
                try {
                    const response = await axios.delete(destroy({ id: vendor.user_id }).url, {
                        headers: {
                            'Accept': 'application/json',
                            'Content-Type': 'application/json',
                            'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                            'X-Requested-With': 'XMLHttpRequest',
                        },
                        timeout: 10000,
                    });

                    if (response.data?.success) {
                        toast.success('Vendor deleted successfully');
                        // Trigger vendors update for real-time updates
                        refreshVendors();
                    } else {
                        toast.error(response.data?.message || 'Failed to delete vendor');
                    }
                } catch (error: unknown) {
                    console.error('Failed to delete vendor:', error);
                    let errorMessage = 'Failed to delete vendor';
                    if (error && typeof error === 'object') {
                        const axiosError = error as { response?: { data?: { message?: string }, statusText?: string }, message?: string };
                        const responseData = axiosError.response?.data as { message?: string };
                        errorMessage = responseData?.message || 
                                      axiosError.response?.statusText || 
                                      axiosError.message || 
                                      'Failed to delete vendor';
                    } else if (error && typeof error === 'string') {
                        errorMessage = error;
                    }
                    toast.error(errorMessage);
                }
            }
        });
    }, [refreshVendors]);

    return { handleDeleteVendor };
};