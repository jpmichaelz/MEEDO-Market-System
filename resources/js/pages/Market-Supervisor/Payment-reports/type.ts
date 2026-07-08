export type Period = 'weekly' | 'monthly' | 'yearly';

export interface PaymentHistoryItem {
    type: 'payment' | 'bill';
    id: number;
    ref: string;
    vendor: string;
    stall_number: string;
    amount: number;
    payment_method: string;
    balance: number;
    status: string;
    date: string;
}

export interface StallOccupancyItem {
    stall_id: number;
    stall_number: string;
    status: string;
    rental_rate: number;
    svg_cell_id: string | null;
    section_name: string;
    establishment_name: string;
    vendor_name: string | null;
    contact_no: string;
    date_occupied: string;
}

export interface PageProps {
    paymentHistory: PaymentHistoryItem[];
    stalls: StallOccupancyItem[];
    establishments: string[];
    sections: { section_id: number; section_name: string }[];
    auth: {
        user: {
            first_name: string;
            last_name: string;
            role: string;
            [key: string]: any;
        };
    };
    [key: string]: unknown;
}

export interface ChartDataItem {
    label: string;
    revenue: number;
    completed: number;
    pending: number;
}
