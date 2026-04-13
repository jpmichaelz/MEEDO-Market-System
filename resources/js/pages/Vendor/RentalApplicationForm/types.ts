export interface PageProps {
    auth: {
        user: {
            user_id: number;
            username: string;
            role: string;
            email: string;
            vendor?: {
                vendor_id: number;
                first_name: string;
                last_name: string;
                email: string;
                contact_number: string;
                account_status: string;
                approval_status: string;
            };
        };
    };
    [key: string]: unknown;
}

export interface Stall {
    id: string;
    name: string;
    status: 'available' | 'occupied' | 'reserved';
    stall_number: string;
    establishment: 'terminal' | 'public_market' | 'public_gymnasium';
    rental_rate: number;
    x?: number;
    y?: number;
    occupied?: boolean;
    label?: string;
    category?: string;
    rating?: number;
    reviews?: number;
    hours?: string;
    vendor?: string;
    price?: string;
}

export interface RentalApplicationData {
    name: string;
    address: string;
    birthdate: string;
    sex: string;
    residence: string;
    civilStatus: string;
    occupation: string;
    annualGrossIncome: string;
    contact_number: string;
    selectedStall: string;
}

export interface RentalApplicationModalProps {
    isOpen: boolean;
    onClose: () => void;
    vendorData?: RentalApplicationData;
    stalls: Stall[];
}

export interface SubmissionData {
    name: string;
    address: string;
    birthdate: string;
    sex: string;
    residence: string;
    civilStatus: string;
    occupation: string;
    annualGrossIncome: number | null;
    contact_number: string;
    selectedStall: string;
}
