import React from 'react';

interface NavBadgeProps {
    count?: number;
    variant?: 'urgent' | 'warning' | 'default';
    isActive?: boolean;
    className?: string;
}

export const NavBadge: React.FC<NavBadgeProps> = ({
    count,
    variant = 'urgent',
    isActive = false,
    className = '',
}) => {
    // Only render if count > 0
    if (!count || count <= 0) {
        return null;
    }

    const displayCount = count > 99 ? '99+' : count.toString();

    // If parent menu is active, use harmonious white translucent pill
    if (isActive) {
        return (
            <span
                className={`ml-auto shrink-0 inline-flex items-center justify-center min-w-[1.25rem] h-4.5 px-1.5 text-[10px] font-bold leading-none rounded-full bg-white/25 text-white border border-white/30 backdrop-blur-xs transition-all duration-200 group-data-[collapsible=icon]:hidden ${className}`}
                title={`${count} pending`}
            >
                {displayCount}
            </span>
        );
    }

    const variantStyles = {
        urgent: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800/80',
        warning:
            'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/80',
        default:
            'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800/80',
    };

    return (
        <span
            className={`ml-auto shrink-0 inline-flex items-center justify-center min-w-[1.25rem] h-4.5 px-1.5 text-[10px] font-semibold leading-none rounded-full border shadow-2xs transition-all duration-200 group-data-[collapsible=icon]:hidden ${variantStyles[variant]} ${className}`}
            title={`${count} pending`}
        >
            {displayCount}
        </span>
    );
};

export const NavBadgeDot: React.FC<{
    count?: number;
    variant?: 'urgent' | 'warning' | 'default';
}> = ({ count, variant = 'urgent' }) => {
    if (!count || count <= 0) {
        return null;
    }

    const dotColors = {
        urgent: 'bg-red-500 dark:bg-red-400',
        warning: 'bg-amber-500 dark:bg-amber-400',
        default: 'bg-blue-500 dark:bg-blue-400',
    };

    return (
        <span
            className={`absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full ring-2 ring-sidebar ${dotColors[variant]} hidden group-data-[collapsible=icon]:block`}
            title={`${count} pending`}
        />
    );
};
