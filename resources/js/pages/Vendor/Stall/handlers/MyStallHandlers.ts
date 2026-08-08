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

export const getStatusClassName = (status: string, isActive: boolean) => {
    if (isActive) {
        return 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/40 font-semibold shadow-2xs';
    }
    return status.toLowerCase() === 'available'
        ? 'bg-blue-500/15 text-blue-700 border-blue-500/30 dark:bg-blue-500/20 dark:text-blue-300 dark:border-blue-500/40 font-semibold shadow-2xs'
        : 'bg-amber-500/15 text-amber-700 border-amber-500/30 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/40 font-semibold shadow-2xs';
};

export const getStatusText = (status: string, isActive: boolean) => {
    if (isActive) return 'Active Lease';
    if (!status) return 'Inactive';
    return status.charAt(0).toUpperCase() + status.slice(1);
};

