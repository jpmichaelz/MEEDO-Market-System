import type { PaymentStatusBadgeVariant } from './types';

export const getPaymentStatusBadgeVariant = (
    status: string | undefined | null,
): PaymentStatusBadgeVariant => {
    if (!status) return 'outline';

    const lowerStatus = status.toLowerCase();

    switch (lowerStatus) {
        case 'completed':
        case 'paid':
        case 'active':
            return 'default';
        case 'pending':
            return 'secondary';
        case 'voided':
        case 'failed':
        case 'cancelled':
            return 'destructive';
        case 'refunded':
        case 'reversed':
            return 'outline';
        default:
            return 'outline';
    }
};

export const getPaymentStatusDisplay = (
    status: string | undefined | null,
): string => {
    if (!status) return '—';

    const lowerStatus = status.toLowerCase();

    switch (lowerStatus) {
        case 'completed':
        case 'paid':
        case 'active':
            return 'Completed';
        case 'pending':
        case 'unpaid':
            return 'Pending';
        case 'voided':
            return 'Voided';
        case 'failed':
            return 'Failed';
        case 'refunded':
            return 'Refunded';
        case 'cancelled':
            return 'Cancelled';
        case 'processing':
            return 'Processing';
        default:
            return (
                status.charAt(0).toUpperCase() + status.slice(1).toLowerCase()
            );
    }
};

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
