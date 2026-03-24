// Payment types for Payments History
export interface Payment {
    id: number;
    referenceNumber: string;
    vendorId: string;
    vendorName: string;
    vendorEmail: string;
    paymentType: 'rental' | 'water_billing';
    amount: number;
    paymentMethod: string;
    status: 'completed' | 'pending' | 'failed' | 'refunded';
    paymentDate: string;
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
};

export type PaymentStatusBadgeVariant =
    | 'default'
    | 'secondary'
    | 'outline'
    | 'destructive';
