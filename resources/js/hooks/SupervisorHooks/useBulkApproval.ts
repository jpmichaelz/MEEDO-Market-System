import { useCallback } from 'react';
import Swal from 'sweetalert2';
import type { vendor } from '../../pages/Market-Supervisor/Manage-vendors/type';

interface UseBulkApprovalProps {
    onToggleApproval: (vendor: vendor, checked: boolean) => void;
}

export const useBulkApproval = ({ onToggleApproval }: UseBulkApprovalProps) => {
    const handleBulkApprove = useCallback(
        (selectedRows: vendor[], onClearSelection: () => void) => {
            Swal.fire({
                title: 'Approve Selected Vendors?',
                text: `Are you sure you want to approve ${selectedRows.length} selected vendor(s)?`,
                icon: 'question',
                showCancelButton: true,
                confirmButtonColor: '#10b981',
                cancelButtonColor: '#6b7280',
                confirmButtonText: 'Yes, approve all',
            }).then((result) => {
                if (result.isConfirmed) {
                    // Approve all selected vendors
                    selectedRows.forEach((vendor) => {
                        onToggleApproval(vendor, true);
                    });
                    onClearSelection();

                    Swal.fire({
                        title: 'Approved!',
                        text: `${selectedRows.length} vendor(s) have been approved.`,
                        icon: 'success',
                        timer: 2000,
                        showConfirmButton: false,
                    });
                }
            });
        },
        [onToggleApproval]
    );

    const handleBulkReject = useCallback(
        (selectedRows: vendor[], onClearSelection: () => void) => {
            Swal.fire({
                title: 'Reject Selected Vendors?',
                text: `Are you sure you want to reject ${selectedRows.length} selected vendor(s)?`,
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#ef4444',
                cancelButtonColor: '#6b7280',
                confirmButtonText: 'Yes, reject all',
            }).then((result) => {
                if (result.isConfirmed) {
                    // Reject all selected vendors
                    selectedRows.forEach((vendor) => {
                        onToggleApproval(vendor, false);
                    });
                    onClearSelection();

                    Swal.fire({
                        title: 'Rejected!',
                        text: `${selectedRows.length} vendor(s) have been rejected.`,
                        icon: 'success',
                        timer: 2000,
                        showConfirmButton: false,
                    });
                }
            });
        },
        [onToggleApproval]
    );

    return {
        handleBulkApprove,
        handleBulkReject,
    };
};