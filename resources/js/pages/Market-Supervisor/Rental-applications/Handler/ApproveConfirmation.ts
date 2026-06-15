import React from 'react';
import Swal from 'sweetalert2';

import type { RentalApplication } from '../RentalApplicationTableList';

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

    /**
     * Show confirmation dialog before approving/revoking rental application
     * @param application - The rental application to approve/revoke
     * @param checked - The desired approval state (true = approve, false = revoke)
     */
    const showConfirmationDialog = (
        application: RentalApplication,
        checked: boolean,
    ) => {
        // Prevent approving rejected applications
        if (application.application_status === 'rejected' && checked) {
            Swal.fire({
                title: 'Cannot Approve',
                html: `
                    <div class="text-left">
                        <p class="mb-3">This application has been <strong class="text-red-600">rejected</strong> and cannot be approved.</p>
                        <div class="bg-amber-50 border border-amber-200 rounded p-3 mb-3">
                            <p class="text-sm"><strong>Options:</strong></p>
                            <ul class="text-sm mt-2 ml-4">
                                <li>• Create a new application for this vendor</li>
                                <li>• Contact administrator for special approval</li>
                            </ul>
                        </div>
                        <p class="text-xs text-gray-600">Rejection reason: ${application.rejection_reason || 'Not specified'}</p>
                    </div>
                `,
                icon: 'warning',
                confirmButtonText: 'I Understand',
                confirmButtonColor: '#6366f1',
            });
            return;
        }

        if (checked && application.stall?.status === 'occupied') {
            const stallNumber = application.stall?.stall_number || 'N/A';

            Swal.fire({
                title: 'Stall already occupied',
                html: `
            <div style="text-align: left;">
                <div style="
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    background: #fef2f2;
                    border: 1px solid #fecaca;
                    border-radius: 8px;
                    padding: 12px 14px;
                    margin-bottom: 16px;
                ">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#dc2626" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
                    <div>
                        <p style="margin: 0; font-size: 13px; color: #6b7280;">Stall number</p>
                        <p style="margin: 0; font-size: 15px; font-weight: 600; color: #111827;">${stallNumber}</p>
                    </div>
                    <span style="
                        margin-left: auto;
                        background: #fee2e2;
                        color: #b91c1c;
                        font-size: 11px;
                        font-weight: 600;
                        padding: 3px 10px;
                        border-radius: 999px;
                        border: 1px solid #fca5a5;
                    ">Occupied</span>
                </div>

                <p style="font-size: 13px; color: #6b7280; margin: 0 0 12px;">
                    To proceed with this application, choose one of the following options:
                </p>

                <div style="display: flex; flex-direction: column; gap: 8px;">
                    ${[
                        {
                            icon: '⇄',
                            title: 'Select a different stall',
                            desc: 'Assign the vendor to an available stall instead',
                        },
                        {
                            icon: '✕',
                            title: "Revoke current vendor's access",
                            desc: 'Remove the existing occupant before assigning',
                        },
                        {
                            icon: '🛡',
                            title: 'Request admin approval',
                            desc: 'Contact an administrator for a special override',
                        },
                    ]
                        .map(
                            (opt) => `
                        <div style="
                            display: flex;
                            align-items: flex-start;
                            gap: 10px;
                            padding: 10px 12px;
                            border: 1px solid #e5e7eb;
                            border-radius: 8px;
                            font-size: 13px;
                        ">
                            <span style="margin-top: 1px;">${opt.icon}</span>
                            <div>
                                <p style="margin: 0; font-weight: 600; color: #111827;">${opt.title}</p>
                                <p style="margin: 0; color: #6b7280;">${opt.desc}</p>
                            </div>
                        </div>
                    `,
                        )
                        .join('')}
                </div>
            </div>
        `,
                icon: undefined,
                confirmButtonText: 'Got it',
                confirmButtonColor: '#dc2626',
                width: 500,
                customClass: {
                    popup: 'rounded-xl border border-red-300',
                    title: 'text-left text-base font-semibold text-gray-900',
                },
            });
            return;
        }

        setPendingApplication(application);
        setIsApproving(checked);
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
