// type.ts
// (You can merge this with the existing one if you prefer a single shared types file)

export interface Payment {
    id: number;
    amount: number;
    payment_date: string | null;
    payment_method: string | null;
    created_at: string;
    updated_at?: string;
    rental: {
        id: number;
        start_date: string;
        end_date: string;
        rental_status: string;
        monthly_rent: number;
        total_amount: number;
        payment_status: string;
        notes: string | null;
        vendor: {
            id: number;
            first_name: string;
            last_name: string;
            email: string;
            contact_number: string;
            account_status: string;
            approval_status: string;
            user: {
                id: number;
                username: string;
                role: string;
            };
        };
        stall: {
            id: number;
            stall_number: string;
            rental_rate: number;
            status: string;
            establishment: {
                id: number;
                name: string;
                created_at: string;
                updated_at: string;
            } | null;
            section: {
                id: number;
                section_name: string;
                description: string;
            } | null;
        };
    };
    recorded_by: {
        id: number;
        username: string;
        role: string;
    } | null;
}

export type PaymentFilters = {
    search: string;
    alphabeticalSort: '' | 'asc' | 'desc';
    dateSort: '' | 'asc' | 'desc';
    paymentStatus: string;
};

export type PaginatedPayments = {
    data: Payment[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
};

export type PaymentStatusBadgeVariant =
    | 'default'
    | 'secondary'
    | 'outline'
    | 'destructive';
