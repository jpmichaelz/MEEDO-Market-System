import { usePage } from '@inertiajs/react';
import type { StallDetails } from './type';

export const useStallsData = (): StallDetails[] => {
    const page = usePage();
    return (page.props as unknown as { stalls?: StallDetails[] }).stalls || [];
};

export const formatRentalRate = (rate: number | string | undefined) => {
    if (rate === undefined || rate === null) return undefined;
    const numericRate = typeof rate === 'number' ? rate : Number(rate);
    return !Number.isNaN(numericRate)
        ? `₱${numericRate.toLocaleString()}`
        : `₱${rate}`;
};

export const getStatusClassName = (
    status: string,
    isActive: boolean,
    overdueStage?: 'current' | 'warning' | 'violation' | 'kick',
) => {
    if (isActive) {
        if (overdueStage === 'kick') {
            return 'bg-rose-100 text-rose-950 border-rose-300 dark:bg-rose-950/90 dark:text-rose-200 dark:border-rose-800';
        }
        if (overdueStage === 'violation') {
            return 'bg-orange-100 text-orange-950 border-orange-300 dark:bg-orange-950/90 dark:text-orange-200 dark:border-orange-800';
        }
        if (overdueStage === 'warning') {
            return 'bg-amber-100 text-amber-950 border-amber-300 dark:bg-amber-950/90 dark:text-amber-200 dark:border-amber-800';
        }
        return 'bg-emerald-100 text-emerald-950 border-emerald-300 dark:bg-emerald-950/90 dark:text-emerald-200 dark:border-emerald-800';
    }
    const lower = (status || '').toLowerCase();
    if (lower === 'terminated' || lower === 'closed') {
        return 'bg-rose-100 text-rose-950 border-rose-300 dark:bg-rose-950/90 dark:text-rose-200 dark:border-rose-800';
    }
    if (lower === 'available' || lower === 'vacant') {
        return 'bg-blue-100 text-blue-950 border-blue-300 dark:bg-blue-950/90 dark:text-blue-200 dark:border-blue-800';
    }
    return 'bg-amber-100 text-amber-950 border-amber-300 dark:bg-amber-950/90 dark:text-amber-200 dark:border-amber-800';
};

export const getStatusText = (
    status: string,
    isActive: boolean,
    overdueStage?: 'current' | 'warning' | 'violation' | 'kick',
) => {
    if (isActive) {
        if (overdueStage === 'kick') return 'Kick Notice';
        if (overdueStage === 'violation') return '2nd Overdue';
        if (overdueStage === 'warning') return '1st Overdue';
        return 'Active Lease';
    }
    if (!status) return 'Inactive';
    if (status.toLowerCase() === 'terminated' || status.toLowerCase() === 'closed') return 'Terminated';
    return status.charAt(0).toUpperCase() + status.slice(1);
};

export const formatTerminationReason = (reason?: string | null) => {
    if (!reason) return 'Voluntary Surrender';
    const map: Record<string, string> = {
        voluntary: 'Voluntary Surrender',
        bankruptcy: 'Bankruptcy / Financial Loss',
        business_closure: 'Closing Business',
        relocation: 'Moving to Another Location',
        personal_reasons: 'Personal or Health Reasons',
        non_payment: 'Non-Payment of Rent',
        violation: 'Market Rule Violation',
        other: 'Other Reason',
    };
    return map[reason] || reason.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
};


