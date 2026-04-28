import type { Application } from '../types';

interface StatusBadgeProps {
    status: Application['status'];
}

export default function StatusBadge({ status }: StatusBadgeProps) {
    const statusConfig = {
        pending: { variant: 'secondary' as const, label: 'Pending' },
        approved: { variant: 'default' as const, label: 'Approved' },
        rejected: { variant: 'destructive' as const, label: 'Rejected' },
        under_review: { variant: 'outline' as const, label: 'Under Review' },
    };

    const config = statusConfig[status] || statusConfig.pending;

    return (
        <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                config.variant === 'secondary'
                    ? 'bg-yellow-100 text-yellow-800'
                    : config.variant === 'default'
                      ? 'bg-green-100 text-green-800'
                      : config.variant === 'destructive'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-blue-100 text-blue-800'
            }`}
        >
            {config.label}
        </span>
    );
}
