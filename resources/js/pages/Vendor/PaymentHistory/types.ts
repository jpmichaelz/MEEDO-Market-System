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

export type PaymentStatusBadgeVariant =
    | 'default'
    | 'secondary'
    | 'outline'
    | 'destructive';
