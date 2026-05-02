import type { Stall } from '../../../types';

export const formatCurrency = (amount: string | number): string => {
    const numAmount = typeof amount === 'string' ? Number(amount) : amount;
    return `₱${numAmount.toLocaleString()}`;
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
