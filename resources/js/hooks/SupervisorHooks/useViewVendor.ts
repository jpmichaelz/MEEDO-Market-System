import { route } from "ziggy-js";
import type { vendor } from "@/pages/Market-Supervisor/Manage-vendors/type";

export const useViewVendor = () => {
    const handleViewVendor = async (
        vendor: vendor,
        vendors: vendor[],
        setViewingVendor: (vendor: vendor) => void,
        setIsViewModalOpen: (open: boolean) => void
    ) => {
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

    const handleCloseViewModal = (
        open: boolean,
        setViewingVendor: (vendor: vendor | null) => void
    ) => {
        setViewingVendor(null);
        return open;
    };

    const fetchVendorById = async (vendorId: string) => {
        try {
            const showUrl = route(
                'market-supervisor.manage-vendors.show',
                { id: vendorId },
            );
            const response = await fetch(showUrl, {
                headers: { Accept: 'application/json' },
            });
            if (!response.ok)
                throw new Error(`HTTP ${response.status}`);
            return await response.json();
        } catch (error) {
            console.error('Failed to fetch vendor:', error);
            return null;
        }
    };

    return { 
        handleViewVendor, 
        handleCloseViewModal, 
        fetchVendorById 
    };
};