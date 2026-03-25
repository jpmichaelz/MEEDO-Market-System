import type { Payment } from './payment_types';

// Format currency
export const formatCurrency = (amount: number, currency: string = 'PHP') => {
    return new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: currency,
    }).format(amount);
};

// Format date
export const formatDate = (dateString: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-PH', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
};

// Get status badge styling
export const getStatusBadge = (status: string) => {
    switch (status) {
        case 'completed':
            return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900';
        case 'pending':
            return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900';
        case 'failed':
            return 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-400 dark:border-red-900';
        case 'refunded':
            return 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/30 dark:text-purple-400 dark:border-purple-900';
        default:
            return 'bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-950/30 dark:text-gray-400 dark:border-gray-900';
    }
};

// Handle download receipt
export const handleDownloadReceipt = (payment: Payment) => {
    console.log('handleDownloadReceipt called with:', payment);
    if (payment.receiptUrl) {
        console.log('Downloading receipt URL:', payment.receiptUrl);
        const link = document.createElement('a');
        link.href = payment.receiptUrl;
        link.download = `receipt-${payment.referenceNumber}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    } else {
        console.log('No receipt URL available');
    }
};

// Get payment status display
export const getPaymentStatusDisplay = (status: string) => {
    switch (status) {
        case 'completed':
            return 'Completed';
        case 'pending':
            return 'Pending';
        case 'failed':
            return 'Failed';
        case 'refunded':
            return 'Refunded';
        case 'Partial':
            return 'Partial';
        case 'overdue':
            return 'Overdue';
        default:
            return status;
    }
};
