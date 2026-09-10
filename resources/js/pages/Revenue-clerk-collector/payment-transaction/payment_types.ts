// type.ts
// Payment types matching the RevenueClerkCollectorController backend structure

export type SortDirection = '' | 'asc' | 'desc';

export interface UnpaidBillItem {
    billId: number;
    monthLabel: string;
    dueDate: string | null;
    amountDue: number;
    amountPaid: number;
    remainingBalance: number;
    status: string;
}

export interface Payment {
    id: number;
    referenceNumber: string;
    vendorId: string;
    vendorName: string;
    vendorEmail: string;
    vendorContact?: string;
    vendorAccountStatus?: string;
    vendorApprovalStatus?: string;
    paymentType: 'rental';
    orNumber?: string | null;
    trackingNumber?: string | null;
    isPendingSecurityDeposit?: boolean;
    intendedStartDate?: string | null;
    securityDepositDueAt?: string | null;
    daysRemaining?: number;
    amount: number;
    amountPaid?: number;
    balance?: number;
    overdueBalance?: number;
    currentMonthBalance?: number;
    unpaidBills?: UnpaidBillItem[];
    isAdvance?: boolean;
    advanceCoveredUntil?: string | null;
    advanceMonthsCount?: number;
    paidMonthName?: string | null;
    paymentMethod: 'cash' | 'gcash';
    status: 'pending' | 'completed' | 'partial' | 'overdue' | 'advance';
    paymentDate: string | null;
    description?: string;
    stallNumber?: string;
    stallRentalRate?: number;
    stallStatus?: string;
    establishment?: string;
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
    alphabeticalSort: SortDirection;
    dateSort: SortDirection;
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
