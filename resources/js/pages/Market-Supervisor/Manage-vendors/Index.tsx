import { router, usePage } from '@inertiajs/react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import type { SweetAlertResult } from 'sweetalert2';
import Swal from 'sweetalert2';

import { useNotifications } from '@/hooks/use-notifications';

import AppSidebarLayout from '@/layouts/app/app-sidebar-layout';
import marketSupervisorRoutes from '@/routes/market-supervisor';
import { approve, destroy, reject } from '@/routes/market-supervisor/vendors';

import { EditVendorModal } from './Edit';
import type { vendor } from './type';

import VendorFilter from './VendorFilter';
import VendorTableList from './VendorTableList';
import { ViewVendorModal } from './View';

const breadcrumbs = [
    {
        title: 'Manage Vendors',
        href: marketSupervisorRoutes.manageVendors.index().url,
    },
];

export default function ManageVendors() {
    const page = usePage<{ initialVendors?: { data: vendor[] } }>();
    const initialVendors = useMemo(
        () => page.props.initialVendors?.data || [],
        [page.props.initialVendors],
    );

    const { notifyVendorApproved, notifyVendorRejected, showWarning } =
        useNotifications();

    // Helper function to get vendor full name
    const getVendorName = (vendor: vendor) => {
        return vendor.vendor
            ? `${vendor.vendor.first_name || ''} ${vendor.vendor.last_name || ''}`.trim() ||
                  'Vendor'
            : 'Vendor';
    };

    const [filters, setFilters] = useState<{
        search: string;
        alphabeticalSort: '' | 'asc' | 'desc';
        dateSort: '' | 'asc' | 'desc';
        approvalStatus: string;
    }>({
        search: '',
        alphabeticalSort: '',
        dateSort: '',
        approvalStatus: '',
    });
    const [allVendors, setAllVendors] = useState(initialVendors);
    const [vendors, setVendors] = useState(initialVendors);
    const loading = false; // Client-side filtering is instant
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [viewingVendor, setViewingVendor] = useState<vendor | null>(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingVendor, setEditingVendor] = useState<vendor | null>(null);

    // Update allVendors when initialVendors changes
    useEffect(() => {
        setAllVendors(initialVendors);
    }, [initialVendors]);

    // Apply all filters (search, sort, status)
    const applyAllFilters = useCallback(() => {
        let filtered = [...allVendors];

        // Apply search filter
        if (filters.search.trim()) {
            const searchTerm = filters.search.toLowerCase();
            filtered = filtered.filter((vendor) => {
                const fullName = vendor.vendor
                    ? `${vendor.vendor.first_name || ''} ${vendor.vendor.last_name || ''}`
                          .toLowerCase()
                          .trim()
                    : ''.toLowerCase().trim();
                const email = vendor.email?.toLowerCase() || '';
                const stallName =
                    vendor.vendor?.stall_name?.toLowerCase() || '';

                return (
                    fullName.includes(searchTerm) ||
                    email.includes(searchTerm) ||
                    stallName.includes(searchTerm)
                );
            });
        }

        // Apply status filter
        if (filters.approvalStatus) {
            filtered = filtered.filter(
                (vendor) =>
                    vendor.vendor?.approval_status === filters.approvalStatus,
            );
        }

        // Apply alphabetical sort
        if (filters.alphabeticalSort) {
            filtered.sort((a, b) => {
                const nameA = a.vendor
                    ? `${a.vendor.first_name || ''} ${a.vendor.last_name || ''}`
                          .toLowerCase()
                          .trim()
                    : ''.toLowerCase().trim();
                const nameB = b.vendor
                    ? `${b.vendor.first_name || ''} ${b.vendor.last_name || ''}`
                          .toLowerCase()
                          .trim()
                    : ''.toLowerCase().trim();

                if (filters.alphabeticalSort === 'asc') {
                    return nameA.localeCompare(nameB);
                } else {
                    return nameB.localeCompare(nameA);
                }
            });
        }

        // Apply date sort
        if (filters.dateSort) {
            filtered.sort((a, b) => {
                const dateA = new Date(a.created_at);
                const dateB = new Date(b.created_at);

                if (filters.dateSort === 'asc') {
                    return dateA.getTime() - dateB.getTime(); // Oldest first
                } else {
                    return dateB.getTime() - dateA.getTime(); // Newest first
                }
            });
        }

        setVendors(filtered);
    }, [allVendors, filters]);

    // Apply filters when any filter changes
    useEffect(() => {
        applyAllFilters();
    }, [applyAllFilters]);

    const updateFilter = (key: string, value: string) => {
        setFilters((prev) => ({ ...prev, [key]: value }));
    };

    const handleViewVendor = async (vendor: vendor) => {
        // Get the most up-to-date vendor data from the vendors array
        const currentVendor = vendors.find((v) => v.user_id === vendor.user_id);
        if (currentVendor) {
            setViewingVendor(currentVendor);
            setIsViewModalOpen(true);
        } else {
            // Fallback to basic vendor data if fetch fails
            setViewingVendor(vendor);
            setIsViewModalOpen(true);
        }
    };

    const handleEditVendor = async (vendor: vendor) => {
        // Get the most up-to-date vendor data from the vendors array
        const currentVendor = vendors.find((v) => v.user_id === vendor.user_id);
        if (currentVendor) {
            setEditingVendor(currentVendor);
            setIsEditModalOpen(true);
        } else {
            // Fallback to basic vendor data if fetch fails
            setEditingVendor(vendor);
            setIsEditModalOpen(true);
        }
    };

    const handleCloseViewModal = (open: boolean) => {
        setIsViewModalOpen(open);
        if (!open) setViewingVendor(null);
    };

    const handleCloseEditModal = (open: boolean) => {
        setIsEditModalOpen(open);
        if (!open) setEditingVendor(null);
    };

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

    const handleToggleApproval = (vendor: vendor, checked: boolean) => {
        console.log(
            'Toggling approval for vendor:',
            vendor.user_id,
            'to:',
            checked ? 'approved' : 'pending',
        );
        console.log('Current vendor status:', vendor.vendor?.approval_status);
        console.log('Switch checked value:', checked);
        console.log(
            'Sending approval_status:',
            checked ? 'approved' : 'pending',
        );

        router.patch(
            approve({ id: vendor.user_id }).url,
            { approval_status: checked ? 'approved' : 'pending' },
            {
                onSuccess: (page) => {
                    console.log('Approval update successful:', page);

                    // Update local state
                    setAllVendors((prev) =>
                        prev.map((v) =>
                            v.user_id === vendor.user_id
                                ? {
                                      ...v,
                                      vendor: {
                                          ...v.vendor!,
                                          approval_status: checked
                                              ? 'approved'
                                              : 'pending',
                                      },
                                  }
                                : v,
                        ),
                    );

                    // Update the editing vendor if the modal is open
                    if (
                        editingVendor &&
                        editingVendor.user_id === vendor.user_id
                    ) {
                        setEditingVendor((prev) =>
                            prev
                                ? {
                                      ...prev,
                                      vendor: {
                                          ...prev.vendor!,
                                          approval_status: checked
                                              ? 'approved'
                                              : 'pending',
                                      },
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
                },
                onError: (errors) => {
                    console.error('Failed to update approval status:', errors);
                    showWarning(
                        `Failed to update approval status for ${getVendorName(vendor)}`,
                    );
                },
                onFinish: () => {
                    console.log('Approval request finished');
                },
            },
        );
    };

    const handleRejectLetter = (vendor: vendor, reason: string) => {
        console.log(
            'Rejecting letter for vendor:',
            vendor.user_id,
            'reason:',
            reason,
        );

        router.patch(
            reject({ id: vendor.user_id }).url,
            { rejection_reason: reason },
            {
                onSuccess: (page) => {
                    console.log('Rejection successful:', page);

                    // Update local state
                    setAllVendors((prev) =>
                        prev.map((v) =>
                            v.user_id === vendor.user_id
                                ? {
                                      ...v,
                                      vendor: {
                                          ...v.vendor!,
                                          approval_status: 'rejected',
                                          rejection_reason: reason,
                                          letter_of_intent: null, // Clear the LOI
                                      },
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
                                      vendor: {
                                          ...prev.vendor!,
                                          approval_status: 'rejected',
                                          rejection_reason: reason,
                                          letter_of_intent: null, // Clear the LOI
                                      },
                                  }
                                : null,
                        );
                    }

                    // Show rejection notification
                    notifyVendorRejected(getVendorName(vendor), reason, {
                        description:
                            'Letter of intent was rejected. Vendor can upload a new one.',
                    });
                },
                onError: (errors) => {
                    console.error('Failed to reject letter:', errors);
                    showWarning(
                        `Failed to reject letter for ${getVendorName(vendor)}`,
                    );
                },
                onFinish: () => {
                    console.log('Rejection request finished');
                },
            },
        );
    };

    return (
        <AppSidebarLayout breadcrumbs={breadcrumbs}>
            <div className="min-h-screen bg-slate-50 dark:bg-[#0F111A] text-slate-900 dark:text-white p-2 md:p-4 transition-colors duration-300">
                <div className="mx-auto max-w-7xl space-y-3">
                    {/* Main unified container – everything list-related */}
                    <div className="rounded-2xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#161B26] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-2xl overflow-hidden transition-colors duration-300">
                        {/* Header section - Tinted Glassmorphism */}
                        <div className="relative border-b border-blue-500/10 dark:border-blue-500/20 bg-blue-50/40 dark:bg-blue-900/10 px-4 py-3 backdrop-blur-xl transition-colors duration-300">
                            {/* The 'Sheen' - makes it look like polished glass */}
                            <div className="absolute inset-0 bg-gradient-to-b from-white/40 dark:from-white/5 to-transparent pointer-events-none" />

                            <div className="relative flex items-center justify-between gap-4">
                                {/* Title + Subtext */}
                                <div className="flex flex-col">
                                    <div className="flex items-center gap-3">
                                        <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white transition-colors duration-300">
                                            Vendor Management
                                        </h1>
                                        <span className="rounded-md bg-blue-600/10 dark:bg-blue-500/20 border border-blue-600/20 dark:border-blue-500/30 px-2 py-0.5 text-xs font-bold text-blue-700 dark:text-blue-400 transition-colors duration-300">
                                            {vendors.length} Total
                                        </span>
                                    </div>
                                    <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mt-0.5 transition-colors duration-300">
                                        Manage vendor accounts and permissions
                                        securely.
                                    </p>
                                </div>
                            </div>
                        </div>
                        <VendorFilter
                            filters={filters}
                            onFilterChange={updateFilter}
                        />

                        {/* Vendors Table */}
                        <VendorTableList
                            vendors={vendors}
                            loading={loading}
                            handleViewVendor={handleViewVendor}
                            handleEditVendor={handleEditVendor}
                            handleDeleteVendor={handleDeleteVendor}
                            handleToggleApproval={handleToggleApproval}
                        />
                    </div>
                </div>
            </div>

            <ViewVendorModal
                open={isViewModalOpen}
                onOpenChange={handleCloseViewModal}
                vendor={viewingVendor}
            />

            <EditVendorModal
                open={isEditModalOpen}
                onOpenChange={handleCloseEditModal}
                vendor={editingVendor}
                handleToggleApproval={handleToggleApproval}
                handleRejectLetter={handleRejectLetter}
            />
        </AppSidebarLayout>
    );
}
