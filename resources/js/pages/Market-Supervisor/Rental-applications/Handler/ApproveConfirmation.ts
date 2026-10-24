import React from 'react';
import Swal from 'sweetalert2';

import type { RentalApplication } from '../types';

export interface UseApproveConfirmationProps {
    onToggleApproval: (
        application: RentalApplication,
        checked: boolean,
        occupancyStartDate?: string,
        notes?: string,
    ) => void;
}

export const useApproveConfirmation = ({
    onToggleApproval,
}: UseApproveConfirmationProps) => {
    // Approval confirmation state
    const [isDialogOpen, setIsDialogOpen] = React.useState(false);
    const [pendingApplication, setPendingApplication] =
        React.useState<RentalApplication | null>(null);
    const [isApproving, setIsApproving] = React.useState(false);
    const [pendingNotes, setPendingNotes] = React.useState<string | undefined>(
        undefined,
    );

    // Stall occupied dialog state
    const [isOccupiedDialogOpen, setIsOccupiedDialogOpen] =
        React.useState(false);
    const [occupiedApplication, setOccupiedApplication] =
        React.useState<RentalApplication | null>(null);

    /**
     * Show confirmation dialog before approving/revoking rental application
     * @param application - The rental application to approve/revoke
     * @param checked - The desired approval state (true = approve, false = revoke)
     * @param defaultNotes - Optional default notes/justification to pre-fill
     */
    const showConfirmationDialog = (
        application: RentalApplication,
        checked: boolean,
        defaultNotes?: string,
    ) => {
        // Prevent approving rejected or cancelled/revoked applications
        if ((application.application_status === 'rejected' || application.application_status === 'cancelled') && checked) {
            const statusLabel = application.application_status === 'cancelled' ? 'revoked / cancelled' : 'rejected';
            Swal.fire({
                title: 'Cannot Approve',
                html: `
                    <div class="text-left">
                        <p class="mb-3">This application has been <strong class="text-red-600">${statusLabel}</strong> and cannot be approved directly.</p>
                        <div class="bg-amber-50 border border-amber-200 rounded p-3 mb-3">
                            <p class="text-sm"><strong>Options:</strong></p>
                            <ul class="text-sm mt-2 ml-4">
                                <li>• The vendor must submit a new rental application</li>
                                <li>• Contact administrator for special approval</li>
                            </ul>
                        </div>
                        <p class="text-xs text-gray-600">Reason: ${application.rejection_reason || 'Not specified'}</p>
                    </div>
                `,
                icon: 'warning',
                confirmButtonText: 'I Understand',
                confirmButtonColor: '#6366f1',
            });
            return;
        }

        if (checked && application.stall_blocked) {
            Swal.fire({
                title: 'Stall Unavailable',
                html: `
                    <div class="text-left">
                        <p class="mb-3 text-sm text-slate-700 dark:text-slate-300">
                            Stall <strong>#${application.stall?.stall_number || 'N/A'}</strong> cannot be approved at this time.
                        </p>
                        <div class="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-lg p-3 mb-3">
                            <p class="text-xs font-semibold text-amber-800 dark:text-amber-200">Reason:</p>
                            <p class="text-xs text-amber-700 dark:text-amber-300 mt-1">
                                ${application.stall_blocked_reason || 'This stall is currently reserved or occupied by another vendor.'}
                            </p>
                        </div>
                        <p class="text-[11px] text-slate-500 dark:text-slate-400">
                            The holding vendor must complete the security deposit window or have their tenancy released before this application can be approved.
                        </p>
                    </div>
                `,
                icon: 'info',
                confirmButtonText: 'I Understand',
                confirmButtonColor: '#6366f1',
            });
            return;
        }

        if (checked && application.stall?.status === 'occupied') {
            setOccupiedApplication(application);
            setIsOccupiedDialogOpen(true);
            return;
        }

        setPendingApplication(application);
        setIsApproving(checked);
        setPendingNotes(defaultNotes);
        setIsDialogOpen(true);
    };

    /**
     * Handle confirmation from dialog
     * @param application - The rental application to approve/revoke
     * @param checked - The desired approval state
     * @param occupancyStartDate - The occupancy start date (only for approvals)
     * @param notes - Optional notes about the approval
     */
    const handleDialogConfirm = (
        application: RentalApplication,
        checked: boolean,
        occupancyStartDate?: string,
        notes?: string,
    ) => {
        handleApprovalWithConfirmation(
            application,
            checked,
            occupancyStartDate,
            notes,
        );
    };

    /**
     * Handle approval toggle with success/error feedback
     * @param application - The rental application to approve/revoke
     * @param checked - The desired approval state
     * @param occupancyStartDate - The occupancy start date (only for approvals)
     * @param notes - Optional notes about the approval
     */
    const handleApprovalWithConfirmation = async (
        application: RentalApplication,
        checked: boolean,
        occupancyStartDate?: string,
        notes?: string,
    ): Promise<void> => {
        try {
            // Call the original toggle approval function
            onToggleApproval(application, checked, occupancyStartDate, notes);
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
        pendingNotes,
        setIsDialogOpen,

        // Occupied dialog state
        isOccupiedDialogOpen,
        occupiedApplication,
        setIsOccupiedDialogOpen,

        // Dialog actions
        showConfirmationDialog,
        handleDialogConfirm,
        handleApprovalWithConfirmation,
    };
};
