/**
 * Authentication and User Related Types
 */
export interface LoiPageProps {
    auth: {
        user: {
            first_name: string;
            last_name: string;
            vendor?: {
                address?: string;
            };
        };
    };
    establishments: Array<{ id: number; name: string }>;
    sections: Array<{ section_id: number; section_name: string }>;
    [key: string]: unknown;
}

/**
 * Letter of Intent (LOI) Data Types
 */
export interface LetterOfIntentData {
    loi_id: number;
    approval_status: 'pending' | 'approved' | 'rejected' | 'cancelled';
    file_name: string;
    file_size: number;
    image_url?: string;
    review_date?: string;
    reviewed_by?: string;
}

/**
 * Digital Generator Form Types
 */
export interface LoiFormData {
    recipient: string;
    address: string;
    stallLocation: string;
    section: string;
}
