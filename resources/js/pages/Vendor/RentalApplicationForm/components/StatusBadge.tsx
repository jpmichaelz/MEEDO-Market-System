import type { Application } from '../types';

interface StatusBadgeProps {
    status: Application['status'];
}

export default function StatusBadge({ status }: StatusBadgeProps) {
    const s = (status || 'pending').toLowerCase();

    const config = {
        approved: {
            classes: 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950/80 dark:text-emerald-200 dark:border-emerald-700',
            dot: 'bg-emerald-500',
            label: 'Approved',
        },
        rejected: {
            classes: 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950/80 dark:text-rose-200 dark:border-rose-700',
            dot: 'bg-rose-500',
            label: 'Rejected',
        },
        under_review: {
            classes: 'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-950/80 dark:text-blue-200 dark:border-blue-700',
            dot: 'bg-blue-500',
            label: 'Under Review',
        },
        cancelled: {
            classes: 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950/80 dark:text-rose-200 dark:border-rose-700',
            dot: 'bg-rose-500',
            label: 'Cancelled',
        },
        pending: {
            classes: 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/80 dark:text-amber-200 dark:border-amber-700',
            dot: 'bg-amber-500',
            label: 'Pending',
        },
    }[s] || {
        classes: 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950/80 dark:text-amber-200 dark:border-amber-700',
        dot: 'bg-amber-500',
        label: 'Pending',
    };

    return (
        <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold border shadow-2xs ${config.classes}`}
        >
            <span className={`w-1.5 h-1.5 rounded-full ${config.dot} ${s === 'approved' ? 'animate-pulse' : ''}`} />
            {config.label}
        </span>
    );
}
