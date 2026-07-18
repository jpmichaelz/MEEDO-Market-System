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
        return 'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400';
    }
    return status.toLowerCase() === 'available'
        ? 'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400'
        : 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400';
};

export const getStatusText = (status: string, isActive: boolean) => {
    if (isActive) return 'Active';
    return status || 'Unknown';
};
