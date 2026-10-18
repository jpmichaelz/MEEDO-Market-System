export type StallDetails = {
    rental_id?: number;
    stall_id?: number | string;
    stall_number?: string;
    qr_code?: string | null;
    establishment?: string;
    location?: string;
    rental_rate?: number | string;
    outstanding_balance?: number;
    overdue_balance?: number;
    overdue_bills_count?: number;
    overdue_stage?: 'current' | 'warning' | 'violation' | 'kick';
    is_delinquent?: boolean;
    status?: string;
    rental_status?: string;
    start_date?: string;
    end_date?: string;
    is_active?: boolean;
    terminated_at?: string;
    termination_reason?: string;
    termination_notes?: string;
    termination_request_status?: 'none' | 'pending' | 'approved' | 'rejected';
    termination_requested_at?: string;
    termination_request_rejection_reason?: string;
};

export type VendorQrCode = {
    qr_code: string | null;
};
