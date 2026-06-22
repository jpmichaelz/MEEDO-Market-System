// Payment types for Payments History
export interface Payment {
    id: number;
    referenceNumber: string;
    vendorId: string;
    vendorName: string;
    vendorEmail: string;
    paymentType: 'rental';
    amount: number;
    paymentMethod: string;
    status: 'completed' | 'Partial' | 'overdue' | 'pending' | 'paid';
    paymentDate: string;
    establishment: string;
    description: string;
    stallNumber?: string;
    dueDate?: string;
    receiptUrl?: string;
    createdAt: string;
}

export type PaymentFilters = {
    search: string;
    statusFilter: string;
    typeFilter: string;
    establishment: string;
    dateSort: string;
    alphabeticalSort: string;
};

export type PaymentStatusBadgeVariant =
    | 'default'
    | 'secondary'
    | 'outline'
    | 'destructive';
