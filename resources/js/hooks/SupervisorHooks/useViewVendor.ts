import type { vendor } from '@/pages/Market-Supervisor/Manage-vendors/type';
import { route } from 'ziggy-js';

export const useViewVendor = () => {
    const fetchVendorById = async (
        vendorId: string | number,
    ): Promise<vendor | null> => {
        try {
            const showUrl = route('market-supervisor.manage-vendors.show', {
                id: vendorId,
            });
            const response = await fetch(showUrl, {
                headers: { Accept: 'application/json' },
            });
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            return (await response.json()) as vendor;
        } catch (error) {
            console.error('Failed to fetch vendor:', error);
            return null;
        }
    };

    const handleViewVendor = async (
        vendor: vendor,
        setViewingVendor: (vendor: vendor | null) => void,
        setIsViewModalOpen: (open: boolean) => void,
    ) => {
        setViewingVendor(vendor);
        setIsViewModalOpen(true);

        const fresh = await fetchVendorById(vendor.user_id);
        if (fresh) {
            setViewingVendor(fresh);
        }
    };

    const handleCloseViewModal = (
        open: boolean,
        setViewingVendor: (vendor: vendor | null) => void,
    ) => {
        if (!open) {
            setViewingVendor(null);
        }

        return open;
    };

    return {
        handleViewVendor,
        handleCloseViewModal,
        fetchVendorById,
    };
};
