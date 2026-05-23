export type StallDetails = {
    stall_id?: number | string;
    stall_number?: string;
    establishment?: string;
    location?: string;
    rental_rate?: number | string;
    status?: string;
    rental_status?: string;
    start_date?: string;
    end_date?: string;
    is_active?: boolean;
};

export type VendorQrCode = {
    qr_code: string | null;
};
