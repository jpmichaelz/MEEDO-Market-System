import type { GeneratedReport } from './type';

export const breadcrumbs = [
    {
        title: 'Reports & Analytics',
        href: '/market-supervisor/payment-reports',
    },
];

export const formatPHP = (val: number | string | undefined | null): string => {
    const num = typeof val === 'string' ? parseFloat(val) : Number(val || 0);
    if (isNaN(num)) return '₱0.00';
    return new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(num);
};

export const formatCompactPHP = (val: number | string | undefined | null): string => {
    const num = typeof val === 'string' ? parseFloat(val) : Number(val || 0);
    if (isNaN(num)) return '₱0';
    if (num >= 1000000) {
        return `₱${(num / 1000000).toFixed(1)}M`;
    }
    if (num >= 1000) {
        return `₱${(num / 1000).toFixed(1)}K`;
    }
    return `₱${num.toFixed(0)}`;
};

export const formatPercent = (val: number | undefined | null): string => {
    const num = Number(val || 0);
    return `${num.toFixed(1)}%`;
};

/**
 * Export structured GeneratedReport directly to CSV format.
 */
export const exportReportCSV = (report: GeneratedReport) => {
    if (!report || !report.records || report.records.length === 0) {
        alert('No data records available to export for the selected report.');
        return;
    }

    const headers = Object.keys(report.records[0]);
    const formattedHeaders = headers.map((h) =>
        h.replace(/_/g, ' ').toUpperCase()
    );

    const rows = report.records.map((row) =>
        headers
            .map((header) => {
                const val = row[header];
                if (val === null || val === undefined) return '""';
                if (typeof val === 'number') return val;
                // Escape double quotes and enclose string in quotes
                return `"${String(val).replace(/"/g, '""')}"`;
            })
            .join(',')
    );

    const metadataRows = [
        `"MUNICIPAL ECONOMIC ENTERPRISE DEVELOPMENT OFFICE (MEEDO) - BALINGASAG"`,
        `"${report.report_title}"`,
        `"Period: ${report.reporting_period}"`,
        `"Filter: ${report.filter_summary}"`,
        `"Exported Date: ${new Date().toLocaleString('en-PH')}"`,
        '',
    ];

    const csvContent = [
        ...metadataRows,
        formattedHeaders.join(','),
        ...rows,
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `MEEDO_${report.report_type}_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};

/**
 * Print an official report via hidden iframe directly from the current view.
 * Prevents opening extra browser tabs or dual window states.
 */
export const printReportViaIframe = (url: string) => {
    const existing = document.getElementById('report-print-iframe') as HTMLIFrameElement | null;
    if (existing) {
        existing.remove();
    }

    const iframe = document.createElement('iframe');
    iframe.id = 'report-print-iframe';
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    iframe.style.visibility = 'hidden';
    iframe.src = url;

    iframe.onload = () => {
        setTimeout(() => {
            try {
                iframe.contentWindow?.focus();
                iframe.contentWindow?.print();
            } catch (err) {
                console.error('Failed to trigger iframe print:', err);
                // Fallback only if iframe print was blocked by browser security
                window.open(url, '_blank');
            }
        }, 150);
    };

    document.body.appendChild(iframe);
};

