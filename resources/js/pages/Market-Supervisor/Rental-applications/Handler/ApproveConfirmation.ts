import React from 'react';
import Swal from 'sweetalert2';

import type { RentalApplication } from '../RentalApplicationTableList';

export interface UseApproveConfirmationProps {
    onToggleApproval: (application: RentalApplication, checked: boolean) => void;
}

export const useApproveConfirmation = ({ onToggleApproval }: UseApproveConfirmationProps) => {
    // Approval confirmation state
    const [isDialogOpen, setIsDialogOpen] = React.useState(false);
    const [pendingApplication, setPendingApplication] = React.useState<RentalApplication | null>(null);
    const [isApproving, setIsApproving] = React.useState(false);

    /**
     * Show confirmation dialog before approving/revoking rental application
     * @param application - The rental application to approve/revoke
     * @param checked - The desired approval state (true = approve, false = revoke)
     */
    const showConfirmationDialog = (application: RentalApplication, checked: boolean) => {
        setPendingApplication(application);
        setIsApproving(checked);
        setIsDialogOpen(true);
    };

    /**
     * Handle confirmation from dialog
     * @param application - The rental application to approve/revoke
     * @param checked - The desired approval state
     */
    const handleDialogConfirm = (application: RentalApplication, checked: boolean) => {
        handleApprovalWithConfirmation(application, checked);
    };

    /**
     * Handle approval toggle with success/error feedback
     * @param application - The rental application to approve/revoke
     * @param checked - The desired approval state
     */
    const handleApprovalWithConfirmation = async (
        application: RentalApplication,
        checked: boolean
    ): Promise<void> => {
        try {
            // Call the original toggle approval function
            onToggleApproval(application, checked);
            
            // Show success message
            Swal.fire({
                title: 'Success!',
                text: `Rental application has been ${checked ? 'approved' : 'revoked'} successfully.`,
                icon: 'success',
                timer: 2000,
                timerProgressBar: true,
                showConfirmButton: false,
            });
        } catch (error) {
            console.error('Error during approval confirmation:', error);
            
            Swal.fire({
                title: 'Error!',
                text: 'An error occurred while processing your request. Please try again.',
                icon: 'error',
                confirmButtonColor: '#ef4444',
            });
        }
    };

    return {
        // Dialog state
        isDialogOpen,
        pendingApplication,
        isApproving,
        setIsDialogOpen,
        
        // Dialog actions
        showConfirmationDialog,
        handleDialogConfirm,
        handleApprovalWithConfirmation,
    };
};