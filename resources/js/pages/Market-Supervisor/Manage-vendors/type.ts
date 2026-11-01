export interface vendor extends Record<string, unknown> {
    user_id: number;
    vendor_id?: number;
    first_name: string;
    last_name: string;
    email: string;
    contact_number: string;
    role: string;
    image_url: string;
    // Stall information from rental_applications and stalls tables
    stall_number?: string;
    stall_status?: string;
    stall_rental_rate?: number;
    section_name?: string;
    establishment?: string;
    application_id?: number;
    application_created_at?: string;
    rental_status?: string;
    // Fields from vendors table (selected in controller)
    vendor_first_name?: string;
    vendor_last_name?: string;
    address?: string;
    birthdate?: string;
    sex?: 'male' | 'female';
    residence?: string;
    civil_status?: string;
    occupation?: string;
    annual_gross_income?: number;
    account_status?: string;
    approval_status?: string;
    record_source?: string;
    loi_required_by?: string | null;
    rejection_reason?: string;
    qr_code?: string | null;
    qr_value?: string | null;
    age?: number; // Calculated field from TIMESTAMPDIFF
    vendor?: {
        vendor_id?: number;
        first_name?: string;
        last_name?: string;
        contact_number?: string;
        email?: string;
        address?: string;
        birthdate?: string;
        sex?: 'male' | 'female';
        residence?: string;
        civil_status?: string;
        occupation?: string;
        annual_gross_income?: number;
        stall_name?: string;
        stall_number?: string;
        account_status?: string;
        approval_status?: string;
        record_source?: string;
        loi_required_by?: string | null;
        rejection_reason?: string;
        qr_code?: string | null;
        qr_value?: string | null;
        stallRentals?: StallRentalItem[];
        letter_of_intent?: {
            loi_id?: number;
            file_path?: string;
            file_name?: string;
            is_physical?: boolean;
            reviewed_by?: number;
            review_date?: string;
            created_at?: string;
            reviewer?: {
                user_id: number;
                first_name: string;
                last_name: string;
            };
        } | null;
    } | null;
    letter_of_intent?: {
        loi_id?: number;
        file_path?: string;
        file_name?: string;
        is_physical?: boolean;
        reviewed_by?: number;
        review_date?: string;
        created_at?: string;
        reviewer?: {
            user_id: number;
            first_name: string;
            last_name: string;
        };
    } | null;
    stallRentals?: StallRentalItem[];
    loi_history?: LoiHistoryItem[];
    created_at: string;
}

export interface LoiHistoryItem {
    loi_id: number;
    file_name: string;
    approval_status: string;
    rejection_reason?: string | null;
    file_url?: string | null;
    review_date?: string | null;
    created_at?: string | null;
}

export interface StallRentalItem {
    rental_id: number;
    vendor_id?: number;
    stall_id?: number;
    start_date?: string | null;
    end_date?: string | null;
    occupancy_start_date?: string | null;
    intended_start_date?: string | null;
    security_deposit_due_at?: string | null;
    rental_status?: string;
    monthly_rent?: number | string | null;
    total_amount?: number | string | null;
    current_balance?: number | string | null;
    payment_status?: string | null;
    termination_request_status?: string | null;
    stall?: {
        stall_id?: number;
        stall_number?: string;
        status?: string;
        rental_rate?: number | string | null;
        establishment?: {
            id?: number;
            name?: string;
        } | null;
        section?: {
            section_id?: number;
            section_name?: string;
        } | null;
    } | null;
}

export interface RentalBill {
    bill_id: number;
    bill_number: string;
    billing_month: string;
    due_date: string;
    amount_due: number;
    amount_paid: number;
    status: string;
}

export interface StallRental {
    rental_id: number;
    stall: {
        stall_number: string;
        section: {
            section_name: string;
        };
    };
    rentalBills: RentalBill[];
    rentalPayments: {
        payment_id: number;
        amount: number;
        payment_date: string;
        recordedBy?: {
            username: string;
        };
        notes: string;
    }[];
}

export interface VendorRentBillsVendor {
    vendor_id: number;
    first_name: string;
    last_name: string;
    email: string;
    contact_number: string;
    stallRentals: StallRental[];
}

export interface Summary {
    current_balance: number;
    overdue_bills_count: number;
    total_paid: number;
}

export interface VendorRentBillsPageProps extends Record<string, unknown> {
    vendor: VendorRentBillsVendor;
    summary: Summary;
    active_rental?: StallRental;
}

// Re-export types from filter components for consistency
export type ApprovalStatus = '' | 'pending' | 'approved' | 'rejected';
export type SortDirection = '' | 'asc' | 'desc';

export type Filters = {
    search: string;
    role: string;
    supervisor_id: string;
    sort: SortDirection;
    sortBy: string; // 'name' or 'date'
    approval_status: ApprovalStatus;
};

export type PaginatedUsers = {
    data: vendor[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
};

export type RoleBadgeVariant =
    | 'default'
    | 'secondary'
    | 'outline'
    | 'destructive';
