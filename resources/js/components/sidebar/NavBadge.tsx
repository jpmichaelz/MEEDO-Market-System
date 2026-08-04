import React from 'react';

interface NavBadgeProps {
    count?: number;
    variant?: 'urgent' | 'warning' | 'default';
    className?: string;
}

export const NavBadge: React.FC<NavBadgeProps> = ({
    count,
    variant = 'urgent',
    className = '',
}) => {
    // Only render if count > 0
    if (!count || count <= 0) {
        return null;
    }

    // Cap display at 99+
    const displayCount = count > 99 ? '99+' : count.toString();

    // Distinct colors for urgency
    const variantStyles = {
        urgent: 'bg-red-500 text-white dark:bg-red-600 shadow-sm shadow-red-500/40 animate-pulse',
        warning: 'bg-amber-500 text-white dark:bg-amber-600 shadow-sm shadow-amber-500/40',
        default: 'bg-blue-500 text-white dark:bg-blue-600 shadow-sm shadow-blue-500/40',
    };

    return (
        <span
            className={`absolute -top-1 -left-1.5 z-20 inline-flex items-center justify-center min-w-[1rem] h-3.5 px-0.5 text-[8px] font-black leading-none rounded-full ring-1.5 ring-white dark:ring-slate-900 transition-all duration-200 pointer-events-none ${variantStyles[variant]} ${className}`}
            title={`${count} pending actions`}
        >
            {displayCount}
        </span>
    );
};
