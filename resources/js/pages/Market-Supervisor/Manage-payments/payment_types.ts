// type.ts
// (You can merge this with the existing one if you prefer a single shared types file)

export interface Payment {
    id: number;
    reference_number: string;
    vendor_id: number;
    vendor?: {
        first_name: string;
        last_name: string;
        email?: string;
        contact_number?: string;
    } | null;
    description: string | null;
    amount: number;
    payment_method: string | null; // e.g. "gcash", "cash", "bank_transfer"
    payment_type: 'rental' | 'water_bill';
    status: 'pending' | 'completed' | 'overdue';
    paid_at: string | null;
    created_at: string;
    updated_at?: string;
}

export type PaymentFilters = {
    search: string;
    status?: string; // optional - you can add dropdown later: pending/completed/failed/refunded
    sort: string; // 'asc' | 'desc'  (we're using it for A-Z / date sorting)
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
