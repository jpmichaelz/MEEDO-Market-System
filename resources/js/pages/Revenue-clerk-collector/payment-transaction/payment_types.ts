// type.ts
// Payment types matching the RevenueClerkCollectorController backend structure

export interface Payment {
    id: number;
    referenceNumber: string;
    vendorId: string;
    vendorName: string;
    vendorEmail: string;
    vendorContact?: string;
    vendorAccountStatus?: string;
    vendorApprovalStatus?: string;
    paymentType: 'rental' | 'water_billing';
    amount: number;
    balance?: number;
    paymentMethod: 'cash' | 'gcash' | 'bank_transfer' | 'check';
    status: 'completed' | 'partial' | 'pending';
    paymentDate: string | null;
    description?: string;
    stallNumber?: string;
    stallRentalRate?: number;
    stallStatus?: string;
    stallEstablishment?: string;
    sectionName?: string;
    sectionDescription?: string;
    rentalStatus?: string;
    rentalNotes?: string;
    startDate?: string;
    endDate?: string;
    recordedBy?: {
        id: number;
        username: string;
        role: string;
    };
    createdAt: string;
    updatedAt: string;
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
