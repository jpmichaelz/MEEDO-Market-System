export interface StallPayment {
    id: number;
    amount: number;
    payment_date: string | null;
    payment_method: string | null;
    created_at: string;
    notes?: string | null;
    recorded_by: {
        id: number;
        username: string;
        role: string;
    } | null;
}

export interface ActiveStall {
    rental_id: number;
    start_date: string;
    end_date: string;
    monthly_rent: number;
    total_amount: number;
    payment_status: string;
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
}

export interface StallPaymentDetailed {
    id: number;
    payment_tracking_number: string | null;
    payment_type: string | null;
    amount: number;
    payment_date: string | null;
    payment_method: string | null;
    payment_status: string;
    created_at: string;
    notes: string | null;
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

