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
    rentalId?: number;
    /** Unique row key: "pay-<payment_id>" for paid rows, "dep-<rental_id>" for pending deposits */
    paymentRowId?: string;
    referenceNumber: string;
    vendorId: string;
    vendorName: string;
    vendorEmail: string;
    vendorContact?: string;
    vendorAccountStatus?: string;
    vendorApprovalStatus?: string;
    paymentType: 'rental';
    /** The category of the individual transaction: 'security_deposit' | 'advance_payment' | 'rental' */
    paymentTransactionType?: string;    
    paymentId?: number | null;
    orNumber?: string | null;
    trackingNumber?: string | null;
    isPendingSecurityDeposit?: boolean;
    intendedStartDate?: string | null;
    securityDepositDueAt?: string | null;
    daysRemaining?: number;
    amount: number;
    totalAmount?: number;
    amountPaid?: number;
    paymentAmount?: number | null;
    balance?: number;
    overdueBalance?: number;
    currentMonthBalance?: number;
    unpaidBills?: UnpaidBillItem[];
    isAdvance?: boolean;
    advanceCoveredUntil?: string | null;
    advanceMonthsCount?: number;
    paidMonthName?: string | null;
    paymentMethod: 'cash' | 'gcash';
    status: 'pending' | 'completed' | 'partial' | 'overdue' | 'advance' | 'voided';
    paymentDate: string | null;
    description?: string;
    stallNumber?: string;
    stallRentalRate?: number;
    stallStatus?: string;
    establishment?: string;
    sectionName?: string;
    sectionDescription?: string;
    locationLabel?: string;
    rentalStatus?: string;
    rentalNotes?: string;
    startDate?: string;
    endDate?: string;
    recordedBy?: {
        id: number;
        username: string;
        role: string;
    };
    // Void info
    isVoided?: boolean;
    voidedAt?: string | null;
    voidReason?: string | null;
    voidedBy?: {
        id: number;
        username: string;
        role: string;
    } | null;
    createdAt?: string;
    updatedAt?: string;
}

export type PaymentFilters = {
    search: string;
    alphabeticalSort: SortDirection;
    dateSort: SortDirection;
    paymentStatus: string;
    /** Filter by payment transaction category: '' | 'security_deposit' | 'advance_payment' | 'rental' | 'voided' */
    paymentCategory: string;
    /** Quick date scope filter: '' | 'all' | 'today' | 'this_week' | 'this_month' */
    dateFilter?: string;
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
