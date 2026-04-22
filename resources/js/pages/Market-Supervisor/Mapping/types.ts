// Shared types for Market Supervisor Mapping components

export interface Stall {
    id: number;
    stall_number: string;
    status: 'available' | 'occupied' | 'reserved' | 'maintenance';
    vendor?: string;
    vendor_user_id?: number;
    rental_rate?: number;
    establishment: string;
    svg_cell_id: string;
    section_id?: number;
    vendor_details?: VendorDetails;
}

export interface VendorDetails {
    name: string;
    first_name: string;
    last_name: string;
    business_name: string;
    contact: string;
    email: string;
    address: string;
    rental_start_date?: string;
    rental_end_date?: string;
    monthly_rent: number;
}

export interface MarkerPosition {
    x: number;
    y: number;
}

export interface StallColors {
    fill: string;
    stroke: string;
    opacity: string;
}


export interface ContainerSize {
    w: number;
    h: number;
}


export interface ZoomControlsProps {
    scale: number;
}

export interface StallModalProps {
    stall: Stall;
    occupiedStalls: string[];
    onClose: () => void;
    style: React.CSSProperties;
}

export interface BulkEditFormData {
    rental_rate?: number;
    status: 'available' | 'occupied' | 'maintenance';
    establishment: string;
}

export interface MapMarkerProps {
    position?: MarkerPosition;
    isVisible: boolean;
}

// Constants
export const MODAL_WIDTH = 350;
export const MODAL_HEIGHT = 320;
export const MODAL_OFFSET = 16;

export const STATUS_COLORS: Record<string, StallColors> = {
    occupied: { fill: '#dc2626', stroke: '#991b1b', opacity: '0.7' },
    reserved: { fill: '#f59e0b', stroke: '#d97706', opacity: '0.8' },
    maintenance: { fill: '#6b7280', stroke: '#374151', opacity: '0.5' },
    available: { fill: '#22c55e', stroke: '#16a34a', opacity: '1' },
};


export const ESTABLISHMENT_MAPS = {
    public_gymnasium: '/FloorPlanMaps/Public_Gymnasium_Floor_Plan.svg',
    lambago_cafe_barangay_6: '/FloorPlanMaps/Lambago_Cafe_BG6.svg',
} as const;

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
