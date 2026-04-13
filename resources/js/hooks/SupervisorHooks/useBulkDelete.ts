import axios from 'axios';
import type { AxiosError } from 'axios';
import { useCallback } from 'react';
import { toast } from 'sonner';
import Swal from 'sweetalert2';
import { destroy } from '@/routes/market-supervisor/vendors';
import type { vendor } from '../../pages/Market-Supervisor/Manage-vendors/type';

interface UseBulkDeleteProps {
    onUpdateVendors?: () => void;
}

export const useBulkDelete = ({ onUpdateVendors }: UseBulkDeleteProps = {}) => {
    const handleBulkDelete = useCallback(
        (selectedRows: vendor[], onClearSelection: () => void) => {
            // Get all vendor IDs first
            const vendorIds = selectedRows.map(vendor => vendor.user_id);
            const totalVendors = vendorIds.length;
            
            // Early return for empty selection
            if (totalVendors === 0) {
                toast.warning('No vendors selected');
                return;
            }

            // Show confirmation with count
            Swal.fire({
                title: 'Delete Selected Vendors?',
                text: `Are you sure you want to delete ${totalVendors} selected vendor(s)? This action cannot be undone.`,
                icon: 'error',
                showCancelButton: true,
                confirmButtonColor: '#ef4444',
                cancelButtonColor: '#6b7280',
                confirmButtonText: 'Yes, delete all',
            }).then(async (result) => {
                if (result.isConfirmed) {
                    let successCount = 0;
                    let errorCount = 0;
                    let processedCount = 0;

                    // Show progress dialog
                    Swal.fire({
                        title: 'Deleting Vendors...',
                        html: `<div class="progress-container">
                            <div class="progress-bar">
                                <div class="progress-fill" style="width: 0%"></div>
                            </div>
                            <p>Processing: 0/${totalVendors} vendors</p>
                        </div>`,
                        icon: 'info',
                        showConfirmButton: false,
                        allowOutsideClick: false,
                        allowEscapeKey: false,
                    });

                    // Process vendors in batches of 5 for better performance
                    const batchSize = 5;
                    for (let i = 0; i < vendorIds.length; i += batchSize) {
                        const batch = vendorIds.slice(i, i + batchSize);
                        
                        // Process batch concurrently
                        const batchPromises = batch.map(async (vendorId) => {
                            try {
                                const response = await axios.delete(destroy({ id: vendorId }).url, {
                                    headers: {
                                        'Accept': 'application/json',
                                        'Content-Type': 'application/json',
                                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
                                        'X-Requested-With': 'XMLHttpRequest',
                                    },
                                    timeout: 10000, // 10 second timeout
                                });
                                
                                // Check if the response indicates success
                                if (response.data?.success) {
                                    return { success: true, vendorId };
                                } else {
                                    return { success: false, vendorId, error: response.data?.message || 'Delete operation failed' };
                                }
                            } catch (error: unknown) {
                                console.error(`Failed to delete vendor ${vendorId}:`, error);
                                
                                let errorMessage = 'Unknown error occurred';
                                if (error && typeof error === 'object') {
                                    const axiosError = error as AxiosError;
                                    const responseData = axiosError.response?.data as { message?: string };
                                    errorMessage = responseData?.message || 
                                                  axiosError.response?.statusText || 
                                                  axiosError.message || 
                                                  'Unknown error occurred';
                                } else if (error && typeof error === 'string') {
                                    errorMessage = error;
                                }
                                
                                return { success: false, vendorId, error: errorMessage };
                            }
                        });

                        // Wait for batch to complete
                        const batchResults = await Promise.allSettled(batchPromises);
                        
                        // Update counters
                        batchResults.forEach((result) => {
                            if (result.status === 'fulfilled') {
                                if (result.value.success) {
                                    successCount++;
                                } else {
                                    errorCount++;
                                }
                            } else {
                                errorCount++;
                            }
                            processedCount++;
                        });

                        // Update progress
                        const progress = (processedCount / totalVendors) * 100;
                        Swal.update({
                            html: `<div class="progress-container">
                                <div class="progress-bar">
                                    <div class="progress-fill" style="width: ${progress}%"></div>
                                </div>
                                <p>Processing: ${processedCount}/${totalVendors} vendors</p>
                            </div>`,
                        });

                        // Small delay to prevent overwhelming server
                        await new Promise(resolve => setTimeout(resolve, 100));
                    }

                    // Close progress dialog
                    Swal.close();

                    // Clear selection after all deletions are attempted
                    onClearSelection();

                    // Trigger vendors update if callback provided for real-time updates
                    if (onUpdateVendors) {
                        onUpdateVendors();
                    }

                    // Show final results
                    if (errorCount === 0) {
                        toast.success(`${successCount} vendor(s) deleted successfully`);
                        Swal.fire({
                            title: 'All Deleted!',
                            text: `${successCount} vendor(s) have been deleted successfully.`,
                            icon: 'success',
                            timer: 2000,
                            showConfirmButton: false,
                        });
                    } else if (successCount === 0) {
                        toast.error('No vendors were deleted');
                        Swal.fire({
                            title: 'Deletion Failed',
                            text: `Failed to delete all ${errorCount} vendor(s).`,
                            icon: 'error',
                            timer: 3000,
                            showConfirmButton: false,
                        });
                    } else {
                        toast.warning(`${successCount} deleted, ${errorCount} failed`);
                        Swal.fire({
                            title: 'Partial Success',
                            text: `${successCount} vendor(s) deleted, ${errorCount} failed.`,
                            icon: 'warning',
                            timer: 3000,
                            showConfirmButton: false,
                        });
                    }
                }
            });
        },
        [onUpdateVendors]
    );

    return {
        handleBulkDelete,
    };
};