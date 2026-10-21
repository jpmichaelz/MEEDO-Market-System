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

export interface Section {
    section_id: number;
    section_name: string;
    description?: string;
}

export interface Stall {
    id: number;
    name: string;
    status: 'available' | 'occupied' | 'reserved' | 'maintenance';
    stall_number: string;
    establishment:
        | 'public_market'
        | 'public_gymnasium'
        | 'bus_terminal'
        | 'lambago_cafe_barangay_6'
        | 'lambago_cafe_barangay_3'
        | 'memory_square';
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
    svg_cell_id?: string;
    section_id?: number;
    section_name?: string;
    deposit_expiry_days?: number | null;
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
    selectedStalls?: string[];
    hasInteractedWithMap: boolean;
    isConfirmed?: string;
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
    selectedStalls?: string[];
}

export interface RentalApplication {
    id: string;
    applicationNumber: string;
    stallId: string;
    stallNumber: string;
    stallLocation: string;
    applicationDate: string;
    status: 'pending' | 'approved' | 'rejected' | 'under_review' | 'cancelled';
    paymentStatus?: 'full_pay' | 'partial_pay';
    monthlyRent: number;
    submittedBy?: string;
    reviewedBy?: string;
    reviewDate?: string;
    notes?: string;
    rejection_reason?: string | null;
    scheduled_raffle_at?: string | null;
    applicant?: {
        name?: string;
        contact_number?: string | null;
        address?: string | null;
        birthdate?: string | null;
        sex?: string | null;
        residence?: string | null;
        civilStatus?: string | null;
        occupation?: string | null;
        annualGrossIncome?: string | number | null;
    } | null;
}

export type Application = RentalApplication;

export interface RentalApplicationTableProps {
    applications: RentalApplication[];
    searchTerm: string;
    statusFilter: string;
    onViewDetails: (application: RentalApplication) => void;
    getStatusBadge: (status: string, reason?: string | null) => React.ReactNode;
    onToggleApproval?: (
        application: RentalApplication,
        checked: boolean,
    ) => void;
    showApprovalToggle?: boolean;
    onDeleteApplication?: (application: RentalApplication) => void;
}

export interface Filters {
    search: string;
    statusFilter: string;
    dateSortFilter: '' | 'asc' | 'desc';
}

import {
    ESTABLISHMENT_MAPS,
    STALL_STATUS,
    STATUS_COLORS,
    type StallColors,
    applyStallStyling,
    getStallStatusSvg,
} from '@/utils/stallStatus';

export {
    ESTABLISHMENT_MAPS,
    STALL_STATUS,
    STATUS_COLORS,
    applyStallStyling,
    getStallStatusSvg,
    type StallColors,
};
