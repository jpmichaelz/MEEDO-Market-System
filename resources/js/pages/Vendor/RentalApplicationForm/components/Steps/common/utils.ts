import type { Stall } from '../../../types';

export const formatCurrency = (
    amount: string | number | null | undefined,
): string => {
    if (amount === null || amount === undefined || amount === '') return '—';
    if (typeof amount === 'number') {
        return `₱${amount.toLocaleString()}`;
    }
    const cleanStr = String(amount).trim();
    if (cleanStr.startsWith('₱')) return cleanStr;

    const numericOnly = cleanStr.replace(/[^0-9.]/g, '');
    if (numericOnly.length > 0) {
        const numericVal = Number(numericOnly);
        if (!isNaN(numericVal)) {
            return `₱${numericVal.toLocaleString()}`;
        }
    }

    return cleanStr;
};

export const transformStallData = (stalls: Stall[]) => {
    return stalls.map((stall) => ({
        id: stall.id,
        name: stall.name || `Stall ${stall.id}`,
        status: stall.status,
        stall_number: stall.stall_number || stall.id.toString(),
        establishment: stall.establishment,
        rental_rate: stall.rental_rate,
        svg_cell_id: stall.svg_cell_id, // Add this field
        x: 0,
        y: 0,
        occupied: stall.status === 'occupied',
        label: stall.name || `Stall ${stall.id}`,
        category: 'gym',
        rating: 0,
        reviews: 0,
        hours: '24/7',
        vendor: '',
        price: `₱${stall.rental_rate || 0}`,
    }));
};
