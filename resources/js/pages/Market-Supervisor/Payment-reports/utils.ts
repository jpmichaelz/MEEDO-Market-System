import type { Period, PaymentHistoryItem, StallOccupancyItem, ChartDataItem } from './type';

// Chart data constants
const weeklyData: ChartDataItem[] = [
    { label: 'Mon', revenue: 42000, completed: 6, pending: 2 },
    { label: 'Tue', revenue: 58000, completed: 9, pending: 2 },
    { label: 'Wed', revenue: 37000, completed: 5, pending: 2 },
    { label: 'Thu', revenue: 65000, completed: 12, pending: 2 },
    { label: 'Fri', revenue: 73000, completed: 14, pending: 2 },
    { label: 'Sat', revenue: 88000, completed: 18, pending: 2 },
    { label: 'Sun', revenue: 51000, completed: 8, pending: 2 },
];

const monthlyData: ChartDataItem[] = [
    { label: 'Jan', revenue: 280000, completed: 38, pending: 7 },
    { label: 'Feb', revenue: 320000, completed: 42, pending: 6 },
    { label: 'Mar', revenue: 350000, completed: 47, pending: 5 },
    { label: 'Apr', revenue: 310000, completed: 48, pending: 7 },
    { label: 'May', revenue: 360000, completed: 50, pending: 7 },
    { label: 'Jun', revenue: 340000, completed: 51, pending: 7 },
    { label: 'Jul', revenue: 390000, completed: 54, pending: 6 },
    { label: 'Aug', revenue: 420000, completed: 58, pending: 5 },
    { label: 'Sep', revenue: 405000, completed: 55, pending: 6 },
    { label: 'Oct', revenue: 445000, completed: 60, pending: 5 },
    { label: 'Nov', revenue: 470000, completed: 62, pending: 5 },
    { label: 'Dec', revenue: 510000, completed: 65, pending: 5 },
];

const yearlyData: ChartDataItem[] = [
    { label: '2020', revenue: 2800000, completed: 320, pending: 40 },
    { label: '2021', revenue: 3200000, completed: 375, pending: 35 },
    { label: '2022', revenue: 3750000, completed: 440, pending: 30 },
    { label: '2023', revenue: 4300000, completed: 510, pending: 28 },
    { label: '2024', revenue: 4790000, completed: 580, pending: 25 },
];

export const calculatePaymentMetricsFromHistory = (
    history: PaymentHistoryItem[],
    period: Period,
) => {
    let totalRevenue = 0;
    let totalCompleted = 0;
    let totalPending = 0;

    const trendMap: Record<string, { revenue: number; completed: number; pending: number }> = {};

    history.forEach((item) => {
        const itemDate = new Date(item.date);
        let groupKey = '';

        if (period === 'weekly') {
            const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
            groupKey = days[itemDate.getDay()] || 'Other';
        } else if (period === 'yearly') {
            groupKey = itemDate.getFullYear().toString();
        } else {
            // monthly default
            const months = [
                'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
            ];
            groupKey = months[itemDate.getMonth()] || 'Other';
        }

        if (!trendMap[groupKey]) {
            trendMap[groupKey] = { revenue: 0, completed: 0, pending: 0 };
        }

        if (item.status === 'Paid' || item.status === 'Paid / Completed') {
            totalRevenue += Number(item.amount || 0);
            totalCompleted += 1;
            trendMap[groupKey].revenue += Number(item.amount || 0);
            trendMap[groupKey].completed += 1;
        } else {
            totalPending += 1;
            trendMap[groupKey].pending += 1;
        }
    });

    const chartData: ChartDataItem[] = Object.keys(trendMap).map((key) => ({
        label: key,
        revenue: trendMap[key].revenue,
        completed: trendMap[key].completed,
        pending: trendMap[key].pending,
    }));

    return {
        totalRevenue,
        totalCompleted,
        totalPending,
        chartData: chartData.length > 0 ? chartData : [
            { label: period === 'weekly' ? 'Mon' : period === 'yearly' ? new Date().getFullYear().toString() : 'Jan', revenue: totalRevenue, completed: totalCompleted, pending: totalPending },
        ],
    };
};

// Formatting functions
export const formatPHP = (v: number) =>
    new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
        maximumFractionDigits: 0,
    }).format(v);

// CSV export function
export const exportCSV = (
    activeTab: 'payments' | 'occupancy',
    period: Period,
    paymentHistory: PaymentHistoryItem[],
    filteredStalls: StallOccupancyItem[],
    establishmentFilter: string
) => {
    if (activeTab === 'payments') {
        const headers = [
            'Reference',
            'Vendor',
            'Stall No.',
            'Amount',
            'Method',
            'Balance',
            'Status',
            'Date',
        ];
        const rows = paymentHistory.map((p) =>
            [
                p.ref,
                `"${p.vendor}"`,
                p.stall_number,
                p.amount,
                p.payment_method,
                p.balance,
                p.status,
                p.date,
            ].join(','),
        );
        const csv = [headers.join(','), ...rows].join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `payment-report-${period}-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    } else {
        const headers = [
            'Stall No.',
            'Vendor Name',
            'Section',
            'Establishment',
            'Status',
            'Contact No.',
            'Date Occupied',
        ];
        const rows = filteredStalls.map((s) =>
            [
                s.stall_number,
                `"${s.vendor_name || 'Vacant'}"`,
                `"${s.section_name}"`,
                `"${s.establishment_name}"`,
                s.status.toUpperCase(),
                s.contact_no,
                s.date_occupied,
            ].join(','),
        );
        const csv = [headers.join(','), ...rows].join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `occupancy-report-${establishmentFilter}-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    }
};

export const exportSelectedCSV = (
    selectedRows: PaymentHistoryItem[],
    period: Period
) => {
    const headers = [
        'Reference',
        'Vendor',
        'Stall No.',
        'Amount',
        'Method',
        'Balance',
        'Status',
        'Date',
    ];
    const rows = selectedRows.map((p) =>
        [
            p.ref,
            `"${p.vendor}"`,
            p.stall_number,
            p.amount,
            p.payment_method,
            p.balance,
            p.status,
            p.date,
        ].join(','),
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `payment-report-selected-${period}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
};

// Calculation functions
export const calculatePaymentMetrics = (data: ChartDataItem[]) => {
    const totalRevenue = data.reduce((s, d) => s + d.revenue, 0);
    const totalCompleted = data.reduce((s, d) => s + d.completed, 0);
    const totalPending = data.reduce((s, d) => s + d.pending, 0);
    return { totalRevenue, totalCompleted, totalPending };
};

export const calculateOccupancyMetrics = (stalls: StallOccupancyItem[]) => {
    const totalStalls = stalls.length;
    const occupiedStallsCount = stalls.filter((s) => s.status === 'occupied').length;
    const reservedStallsCount = stalls.filter((s) => s.status === 'reserved').length;
    const vacantStallsCount = totalStalls - occupiedStallsCount - reservedStallsCount;
    const occupancyRate = totalStalls > 0 ? Math.round((occupiedStallsCount / totalStalls) * 100) : 0;
    return { totalStalls, occupiedStallsCount, reservedStallsCount, vacantStallsCount, occupancyRate };
};

export const calculateEstablishmentChartData = (stalls: StallOccupancyItem[], establishments: string[]) => {
    return establishments.map((est) => {
        const estStalls = stalls.filter((s) => s.establishment_name === est);
        const occupied = estStalls.filter((s) => s.status === 'occupied').length;
        const vacant = estStalls.length - occupied;
        return {
            name: est.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
            Occupied: occupied,
            Vacant: vacant,
        };
    });
};

// Breadcrumbs
export const breadcrumbs = [
    {
        title: 'Reports & Analytics',
        href: '/market-supervisor/payment-reports',
    },
];
