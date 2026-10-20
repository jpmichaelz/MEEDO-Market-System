export interface PaymentAllocationItem {
    id: number;
    bill_id: number | null;
    charge_type: string;
    amount_applied: number;
    billing_period_label: string | null;
    allocation_status: string;
}

export interface StallPayment {
    id: number;
    or_number?: string | null;
    payment_tracking_number?: string | null;
    payment_type?: string | null;
    amount: number;
    payment_date: string | null;
    payment_method: string | null;
    payment_status?: string;
    created_at: string;
    notes?: string | null;
    allocations?: PaymentAllocationItem[];
    recorded_by: {
        id: number;
        username: string;
        role: string;
        full_name?: string | null;
    } | null;
}

export interface ActiveStall {
    rental_id: number;
    start_date: string;
    end_date: string;
    monthly_rent: number;
    total_amount: number;
    payment_status: string;
    status?: string;
    current_balance?: number;
    balance?: number;
    is_advance?: boolean;
    isAdvance?: boolean;
    advance_covered_until?: string | null;
    advanceCoveredUntil?: string | null;
    advance_months_count?: number;
    last_payment_date?: string | null;
    is_pending_security_deposit?: boolean;
    days_remaining?: number;
    notes: string | null;
    stall: {
        id: number;
        stall_number: string;
        rental_rate: number;
        status: string;
        establishment: {
            id: number;
            name: string;
        } | null;
        section: {
            id: number;
            section_name: string;
            description: string | null;
        } | null;
    };
    payments: StallPayment[];
}

export interface RentalBillDetail {
    id: number;
    bill_number: string;
    billing_month: string | null;
    due_date: string | null;
    amount_due: number;
    amount_paid: number;
    status: string;
    is_advance?: boolean;
    is_upcoming?: boolean;
    allocation?: PaymentAllocationItem | null;
    payment?: StallPaymentDetailed | null;
}

export interface StallPaymentDetailed {
    id: number;
    or_number?: string | null;
    payment_tracking_number: string | null;
    payment_type: string | null;
    amount: number;
    payment_date: string | null;
    payment_method: string | null;
    payment_status: string;
    status?: string | null;
    is_voided?: boolean | null;
    voided_at?: string | null;
    void_reason?: string | null;
    created_at: string;
    notes: string | null;
    allocations?: PaymentAllocationItem[];
    recorded_by: {
        id: number;
        username: string;
        role: string;
        full_name: string | null;
    } | null;
}

export interface RentalLedgerData {
    rental_id: number;
    start_date: string | null;
    end_date: string | null;
    monthly_rent: number;
    total_amount: number;
    current_balance: number;
    payment_status: string;
    status?: string;
    days_until_due?: number | null;
    next_due_date?: string | null;
    is_due_soon?: boolean;
    is_advance?: boolean;
    isAdvance?: boolean;
    advance_covered_until?: string | null;
    advanceCoveredUntil?: string | null;
    advance_months_count?: number;
    rental_status: string;
    notes: string | null;
    vendor: {
        id: number;
        first_name: string;
        last_name: string;
        full_name: string;
        address: string | null;
        contact_number: string | null;
        email: string;
    };
    stall: {
        id: number;
        stall_number: string;
        rental_rate: number;
        status: string;
        establishment: {
            id: number;
            name: string;
        } | null;
        section: {
            id: number;
            section_name: string;
            description: string | null;
        } | null;
    };
    bills: RentalBillDetail[];
    payments: StallPaymentDetailed[];
}

export type PaymentStatusBadgeVariant =
    | 'default'
    | 'secondary'
    | 'outline'
    | 'destructive';
