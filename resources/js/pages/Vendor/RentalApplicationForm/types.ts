export interface PageProps {
    auth: {
        user: {
            user_id: number;
            username: string;
            role: string;
            email: string;
            vendor?: {
                vendor_id: number;
                first_name: string;
                last_name: string;
                email: string;
                contact_number: string;
                account_status: string;
                approval_status: string;
            };
        };
    };
    [key: string]: unknown;
}

export interface Stall {
    id: number;
    name: string;
    status: 'available' | 'occupied' | 'reserved';
    stall_number: string;
    establishment: 'public_market' | 'public_gymnasium' | 'bus_terminal' | 'lambago_cafe_barangay_6' | 'lambago_cafe_barangay_3';
    rental_rate: number;
    x?: number;
    y?: number;
    occupied?: boolean;
    label?: string;
    category?: string;
    rating?: number;
    reviews?: number;
    hours?: string;
    vendor?: string;
    price?: string;
}

export interface RentalApplicationData {
    name: string;
    address: string;
    birthdate: string;
    sex: string;
    residence: string;
    civilStatus: string;
    occupation: string;
    annualGrossIncome: string;
    contact_number: string;
    selectedStall: string;
}

export interface RentalApplicationModalProps {
    isOpen: boolean;
    onClose: () => void;
    vendorData?: RentalApplicationData;
    stalls: Stall[];
}

export interface SubmissionData {
    name: string;
    address: string;
    birthdate: string;
    sex: string;
    residence: string;
    civilStatus: string;
    occupation: string;
    annualGrossIncome: number | null;
    contact_number: string;
    selectedStall: string;
}

export interface Application {
    id: string;
    applicationNumber: string;
    stallId: string;
    stallNumber: string;
    stallLocation: string;
    applicationDate: string;
    status: 'pending' | 'approved' | 'rejected' | 'under_review';
    paymentStatus?: 'full_pay' | 'partial_pay';
    monthlyRent: number;
    submittedBy: string;
    reviewedBy?: string;
    reviewDate?: string;
    notes?: string;
}

export interface Filters {
    search: string;
    statusFilter: string;
    dateSortFilter: '' | 'asc' | 'desc';
}

export const STALL_STATUS = {
    under_maintenance: '/FloorPlanMaps/StallImages/Under_Maintenance_Stall.svg',
    occupied: '/FloorPlanMaps/StallImages/Occupied_Stall.svg',
    missed_payments: '/FloorPlanMaps/StallImages/Missed_Payments_Stall.svg',
    available: '/FloorPlanMaps/StallImages/Vacant_Stall.svg',
} as const;

// Helper function to get SVG path based on status
export const getStallStatusSvg = (status: string, isOccupied: boolean): string => {
    if (isOccupied) {
        return STALL_STATUS.occupied;
    }
    
    switch (status) {
        case 'maintenance':
            return STALL_STATUS.under_maintenance;
        case 'occupied':
            return STALL_STATUS.occupied;
        case 'missed_payments':
            return STALL_STATUS.missed_payments;
        case 'available':
        default:
            return STALL_STATUS.available;
    }
};

export const ESTABLISHMENT_MAPS = {
    public_gymnasium: '/FloorPlanMaps/Public_Gymnasium_Floor_Plan.svg',
    lambago_cafe_barangay_6: '/FloorPlanMaps/Lambago_Cafe_BG6.svg',
} as const;