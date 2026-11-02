// Shared types for Market Supervisor Mapping components

export type StallStatus = 'available' | 'occupied' | 'reserved' | 'maintenance' | 'missed_payments';

export interface Stall {
    id: number;
    stall_number: string;
    title?: string | null;
    status: StallStatus;
    raw_status?: 'available' | 'occupied' | 'reserved' | 'maintenance';
    payment_status?: string;
    outstanding_balance?: number;
    overdue_balance?: number;
    days_overdue?: number;
    overdue_months?: number;
    rental_id?: number | null;
    vendor?: VendorDetails | null;
    vendor_user_id?: number;
    rental_rate?: number;
    establishment: string;
    svg_cell_id: string;
    section_id?: number;
    section_name?: string;
    security_deposit_due_at?: string | null;
    deposit_expiry_days?: number | null;
    is_deposit_expired?: boolean;
    application_id?: number | null;
    application_ref?: string | null;
    intended_start_date?: string | null;
    section?: {
        id?: number;
        section_id?: number;
        name?: string;
        section_name?: string;
        description?: string;
    };
}

export interface VendorDetails {
    id?: number;
    user_id?: number;
    name: string;
    first_name: string;
    last_name: string;
    business_name?: string;
    contact?: string;
    email?: string;
    address?: string;
    account_status?: string;
    approval_status?: string;
    qr_code?: string | null;
    rental_start_date?: string;
    rental_end_date?: string;
    monthly_rent?: number;
}

export interface BulkAssignStallsCell {
    svg_cell_id: string;
    stall_number: string;
}

export interface BulkAssignStallsFormData {
    establishment: string;
    section_id?: number | null;
    rental_rate: number;
    status: 'available' | 'maintenance';
    cells: BulkAssignStallsCell[];
}

export interface MarkerPosition {
    x: number;
    y: number;
}

export interface Section {
    section_id: number;
    section_name: string;
    description?: string;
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
    status?: 'available' | 'maintenance';
    section_id?: number | null;
    establishment?: string;
}

export interface MapMarkerProps {
    position?: MarkerPosition;
    isVisible: boolean;
    establishment?: string;
}

// Constants
export const MODAL_WIDTH = 350;
export const MODAL_HEIGHT = 320;
export const MODAL_OFFSET = 16;

import {
    ESTABLISHMENT_MAPS,
    ESTABLISHMENT_SVG_DIMENSIONS,
    STALL_STATUS,
    STATUS_COLORS,
    type StallColors,
    applyStallStyling,
    getStallStatusSvg,
} from '@/utils/stallStatus';

export {
    ESTABLISHMENT_MAPS,
    ESTABLISHMENT_SVG_DIMENSIONS,
    STALL_STATUS,
    STATUS_COLORS,
    applyStallStyling,
    getStallStatusSvg,
    type StallColors,
};
