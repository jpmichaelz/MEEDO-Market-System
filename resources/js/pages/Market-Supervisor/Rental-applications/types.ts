export interface RentalApplication {
    application_id: number;
    vendor_id: number;
    stall_id: number;
    application_status:
        | 'draft'
        | 'under_review'
        | 'approved'
        | 'pending'
        | 'rejected'
        | 'cancelled';
    has_conflict?: boolean;
    stall_blocked?: boolean;
    stall_blocked_reason?: string | null;
    submitted_at: string;
    reviewed_at?: string;
    reviewed_by?: number;
    rejection_reason?: string;
    notes?: string;
    scheduled_raffle_at?: string | null;
    created_at: string;
    updated_at: string;

    // Nested objects
    vendor: {
        vendor_id: number;
        user_id: number;
        first_name: string;
        last_name: string;
        email: string;
        contact_number: string;
        address?: string;
        birthdate?: string;
        age?: number;
        sex?: string;
        residence?: string;
        civil_status?: string;
        occupation?: string;
        annual_gross_income?: string;
        approval_status: string;
        account_status: string;
    };

    stall: {
        stall_id: number;
        stall_number: string;
        rental_rate: string;
        status: string;
        establishment: string;
        section?: string | null;
        section_name?: string | null;
    };
}

export interface RentalApplicationProps {
    application: RentalApplication | null;
}

export const STATUS_LABELS: Record<string, string> = {
    draft: 'Draft',
    under_review: 'Under Review',
    approved: 'Approved',
    pending: 'Pending',
    rejected: 'Rejected',
    cancelled: 'Cancelled',
};

export const ESTABLISHMENT_LABELS: Record<string, string> = {
    bus_terminal: 'Bus Terminal',
    public_market: 'Public Market',
    public_gymnasium: 'Public Gymnasium',
    lambago_cafe_barangay_6: 'Lambago Cafe (Brgy 6)',
    lambago_cafe_barangay_3: 'Lambago Cafe (Brgy 3)',
    memory_square: 'Memory Square',
};
