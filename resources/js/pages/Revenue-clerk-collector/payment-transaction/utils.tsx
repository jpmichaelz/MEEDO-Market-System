// UtilsPayments.tsx
// Payment-specific helpers – mirrors structure of your role-based utils

import type { PaymentStatusBadgeVariant } from './payment_types'; // assuming your type.ts has this exported

/**
 * Maps payment status to appropriate Badge variant (shadcn/ui)
 */
export const getPaymentStatusBadgeVariant = (
    status: string | undefined | null,
): PaymentStatusBadgeVariant => {
    if (!status) return 'outline';

    const lowerStatus = status.toLowerCase();

    switch (lowerStatus) {
        case 'completed':
        case 'paid':
        case 'active':
            return 'default'; // usually green/success
        case 'pending':
            return 'secondary'; // gray or yellow-ish
        case 'overdue':
        case 'voided':
        case 'failed':
        case 'cancelled':
            return 'destructive'; // red
        case 'refunded':
        case 'reversed':
            return 'outline'; // subtle/neutral
        default:
            return 'outline';
    }
};

/**
 * Clean POS row/card background classes with subtle border accents
 */
export const getPaymentStatusRowClasses = (
    status: string | undefined | null,
    isPendingSecurityDeposit?: boolean,
): string => {
    if (isPendingSecurityDeposit) {
        return 'bg-amber-50/40 dark:bg-amber-950/15 border-amber-300/80 dark:border-amber-800/60 hover:border-amber-400';
    }

    switch (status?.toLowerCase()) {
        case 'overdue':
            return 'bg-rose-50/40 dark:bg-rose-950/15 border-rose-300/80 dark:border-rose-800/60 hover:border-rose-400';
        case 'voided':
            return 'bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 opacity-60';
        default:
            return 'bg-white dark:bg-slate-900 border-slate-200/90 dark:border-slate-800/90 hover:border-slate-300 dark:hover:border-slate-700';
    }
};

/**
 * Human-friendly display name for payment statuses
 */
export const getPaymentStatusDisplay = (
    status: string | undefined | null,
): string => {
    if (!status) return '—';

    const lowerStatus = status.toLowerCase();

    switch (lowerStatus) {
        case 'advance':
            return 'Paid in Advance';
        case 'completed':
        case 'paid':
        case 'active':
            return 'Paid';
        case 'pending':
            return 'Pending';
        case 'voided':
            return 'Voided';
        case 'overdue':
            return 'Overdue';
        case 'failed':
            return 'Failed';
        case 'refunded':
            return 'Refunded';
        case 'cancelled':
            return 'Cancelled';
        case 'processing':
            return 'Processing';
        default:
            // Capitalize first letter as fallback
            return (
                status.charAt(0).toUpperCase() + status.slice(1).toLowerCase()
            );
    }
};

/**
 * Format Philippine Peso amount with proper locale formatting
 * Examples:
 *   1250    → ₱1,250.00
 *   4999.5  → ₱4,999.50
 *   0       → ₱0.00
 */
export const formatCurrency = (
    amount: number | string | null | undefined,
    currency: string = 'PHP',
    minimumFractionDigits: number = 2,
): string => {
    if (amount == null) return '—';

    const numericAmount =
        typeof amount === 'string' ? parseFloat(amount) : amount;

    if (isNaN(numericAmount)) return '—';

    return new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency,
        minimumFractionDigits,
        maximumFractionDigits: 2,
    }).format(numericAmount);
};

/**
 * Format date/time in Filipino-friendly format using Asia/Manila timezone
 * Same output style as your original formatFilipinoTime
 * Example: "Oct 15, 2025, 3:45 PM"
 */
export const formatFilipinoDateTime = (
    dateString: string | null | undefined,
): string => {
    if (!dateString) return '—';

    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Invalid date';

    return date.toLocaleString('en-PH', {
        timeZone: 'Asia/Manila',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
    });
};

// Optional: if you want shorter date-only version (used sometimes in tables)
export const formatFilipinoDate = (
    dateString: string | null | undefined,
): string => {
    if (!dateString) return '—';

    // If string is YYYY-MM-DD, append T00:00:00 to prevent timezone shift off-by-one day
    const cleanStr = dateString.includes('T')
        ? dateString
        : `${dateString}T00:00:00`;

    const date = new Date(cleanStr);
    if (isNaN(date.getTime())) return 'Invalid date';

    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
};

/**
 * Format time only in Filipino-friendly format using Asia/Manila timezone
 * Example: "3:45 PM"
 */
export const formatFilipinoTime = (
    dateString: string | null | undefined,
): string => {
    if (!dateString) return '—';

    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Invalid date';

    return date.toLocaleTimeString('en-PH', {
        timeZone: 'Asia/Manila',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
    });
};
