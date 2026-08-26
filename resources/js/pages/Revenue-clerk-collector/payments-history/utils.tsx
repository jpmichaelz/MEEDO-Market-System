import type { Payment, PaymentFilters } from './types';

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

// Get a full color theme for the modal based on payment status
export const getStatusTheme = (status: string) => {
    switch (status.toLowerCase()) {
        case 'completed':
        case 'paid':
        case 'active':
            return {
                headerGradient:
                    'from-emerald-50 to-white dark:from-emerald-950/30 dark:to-slate-800',
                iconGradient: 'from-emerald-500 to-green-600',
                accentBg: 'bg-emerald-50 dark:bg-emerald-950/20',
                accentText: 'text-emerald-600 dark:text-emerald-400',
                borderColor: 'border-emerald-200 dark:border-emerald-900',
                dot: 'bg-emerald-500',
            };
        case 'pending':
            return {
                headerGradient:
                    'from-amber-50 to-white dark:from-amber-950/30 dark:to-slate-800',
                iconGradient: 'from-amber-500 to-orange-500',
                accentBg: 'bg-amber-50 dark:bg-amber-950/20',
                accentText: 'text-amber-600 dark:text-amber-400',
                borderColor: 'border-amber-200 dark:border-amber-900',
                dot: 'bg-amber-500',
            };
        case 'partial':
            return {
                headerGradient:
                    'from-orange-50 to-white dark:from-orange-950/30 dark:to-slate-800',
                iconGradient: 'from-orange-500 to-amber-600',
                accentBg: 'bg-orange-50 dark:bg-orange-950/20',
                accentText: 'text-orange-600 dark:text-orange-400',
                borderColor: 'border-orange-200 dark:border-orange-900',
                dot: 'bg-orange-500',
            };
        case 'overdue':
        case 'failed':
        case 'voided':
            return {
                headerGradient:
                    'from-red-50 to-white dark:from-red-950/30 dark:to-slate-800',
                iconGradient: 'from-red-500 to-rose-600',
                accentBg: 'bg-red-50 dark:bg-red-950/20',
                accentText: 'text-red-600 dark:text-red-400',
                borderColor: 'border-red-200 dark:border-red-900',
                dot: 'bg-red-500',
            };
        case 'refunded':
            return {
                headerGradient:
                    'from-purple-50 to-white dark:from-purple-950/30 dark:to-slate-800',
                iconGradient: 'from-purple-500 to-violet-600',
                accentBg: 'bg-purple-50 dark:bg-purple-950/20',
                accentText: 'text-purple-600 dark:text-purple-400',
                borderColor: 'border-purple-200 dark:border-purple-900',
                dot: 'bg-purple-500',
            };
        default:
            return {
                headerGradient:
                    'from-slate-50 to-white dark:from-slate-900 dark:to-slate-800',
                iconGradient: 'from-blue-500 to-indigo-600',
                accentBg: 'bg-blue-50 dark:bg-blue-950/20',
                accentText: 'text-blue-600 dark:text-blue-400',
                borderColor: 'border-slate-200 dark:border-slate-700',
                dot: 'bg-blue-500',
            };
    }
};

// Get status badge styling
export const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
        case 'completed':
        case 'paid':
        case 'active':
            return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900';
        case 'pending':
            return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900';
        case 'partial':
            return 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/30 dark:text-orange-400 dark:border-orange-900';
        case 'overdue':
        case 'voided':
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
    switch (status.toLowerCase()) {
        case 'completed':
        case 'paid':
        case 'active':
            return 'Completed';
        case 'pending':
            return 'Pending';
        case 'voided':
            return 'Voided';
        case 'failed':
            return 'Failed';
        case 'refunded':
            return 'Refunded';
        case 'partial':
            return 'Partial';
        case 'overdue':
            return 'Overdue';
        default:
            return status;
    }
};

export const matchesStatusFilter = (
    payment: Payment,
    statusFilter: string,
): boolean => {
    if (!statusFilter) {
        return true;
    }

    const status = payment.status.toLowerCase();

    switch (statusFilter) {
        case 'completed':
            return (
                status === 'completed' ||
                status === 'paid' ||
                status === 'active'
            );
        case 'pending':
            return status === 'pending';
        case 'partial':
            return status === 'partial';
        case 'overdue':
            return status === 'overdue';
        case 'voided':
            return status === 'voided';
        default:
            return status === statusFilter.toLowerCase();
    }
};

export const filterAndSortPayments = (
    payments: Payment[],
    filters: PaymentFilters,
): Payment[] => {
    const searchLower = (filters.search || '').toLowerCase();

    const filtered = payments.filter((payment) => {
        if (searchLower) {
            const matchesSearch =
                (payment.referenceNumber || '')
                    .toLowerCase()
                    .includes(searchLower) ||
                (payment.vendorName || '')
                    .toLowerCase()
                    .includes(searchLower) ||
                (payment.vendorEmail || '')
                    .toLowerCase()
                    .includes(searchLower) ||
                (payment.stallNumber || '')
                    .toLowerCase()
                    .includes(searchLower) ||
                (payment.establishment || '')
                    .toLowerCase()
                    .includes(searchLower);

            if (!matchesSearch) {
                return false;
            }
        }

        if (
            filters.establishment &&
            payment.establishment !== filters.establishment
        ) {
            return false;
        }

        return matchesStatusFilter(payment, filters.statusFilter || '');
    });

    return [...filtered].sort((a, b) => {
        if (filters.alphabeticalSort) {
            const nameA = (a.vendorName || '').toLowerCase();
            const nameB = (b.vendorName || '').toLowerCase();
            return filters.alphabeticalSort === 'asc'
                ? nameA.localeCompare(nameB)
                : nameB.localeCompare(nameA);
        }

        if (filters.dateSort) {
            const dateA = new Date(a.paymentDate || a.createdAt || 0).getTime();
            const dateB = new Date(b.paymentDate || b.createdAt || 0).getTime();
            return filters.dateSort === 'asc' ? dateA - dateB : dateB - dateA;
        }

        return 0;
    });
};
