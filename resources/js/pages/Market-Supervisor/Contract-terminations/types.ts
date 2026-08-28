export interface PendingTerminationRequest {
    rental_id: number;
    stall_id: number;
    stall_number: string;
    establishment_name: string;
    section_name?: string;
    vendor_id: number;
    vendor_name: string;
    vendor_contact?: string;
    vendor_email?: string;
    requested_at: string;
    reason: string;
    notes?: string;
    monthly_rent: number;
    outstanding_balance: number;
    start_date: string;
}

export interface ActiveRentalItem {
    rental_id: number;
    stall_id: number;
    stall_number: string;
    establishment_name: string;
    section_name?: string;
    vendor_id: number;
    vendor_name: string;
    vendor_contact?: string;
    vendor_email?: string;
    monthly_rent: number;
    outstanding_balance: number;
    has_balance: boolean;
    start_date: string;
    end_date: string;
    has_pending_request: boolean;
}

export interface TerminatedRentalItem {
    rental_id: number;
    stall_id: number;
    stall_number: string;
    establishment_name: string;
    section_name?: string;
    vendor_id: number;
    vendor_name: string;
    vendor_contact?: string;
    vendor_email?: string;
    monthly_rent: number;
    start_date: string;
    terminated_at: string;
    termination_reason: string;
    termination_notes?: string;
    terminated_by_name?: string;
    balance_override: boolean;
    balance_override_notes?: string;
}

export interface TerminationMetrics {
    pending_count: number;
    active_count: number;
    terminated_count: number;
}
