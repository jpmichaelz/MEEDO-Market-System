// UtilsPayments.tsx
// Payment-specific helpers – mirrors the structure of your role-based utils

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
            return 'default'; // usually green/success
        case 'pending':
            return 'secondary'; // gray or yellow-ish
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
 * Human-friendly display name for payment statuses
 */
export const getPaymentStatusDisplay = (
    status: string | undefined | null,
): string => {
    if (!status) return '—';

    const lowerStatus = status.toLowerCase();

    switch (lowerStatus) {
        case 'completed':
        case 'paid':
            return 'Completed';
        case 'pending':
        case 'unpaid':
            return 'Pending';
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

    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Invalid date';

    return date.toLocaleDateString('en-PH', {
        timeZone: 'Asia/Manila',
        year: 'numeric',
        month: 'short',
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
