import React from 'react';

type DetailRowSize = 'sm' | 'md' | 'lg';

interface DetailRowProps {
    label: string;
    value?: string;
    icon: React.ReactNode;
    className?: string;
    size?: DetailRowSize;
}

const sizeConfig = {
    sm: {
        container: 'p-1.5',
        label: 'text-[8.5px] gap-1 mb-0.5',
        value: 'text-[10px]',
    },
    md: {
        container: 'p-2',
        label: 'text-[9.5px] gap-1.5 mb-1',
        value: 'text-[11.5px]',
    },
    lg: {
        container: 'p-3',
        label: 'text-[10.5px] gap-2 mb-1.5',
        value: 'text-[13px]',
    },
};

export function DetailRow({
    label,
    value,
    icon,
    className = '',
    size = 'md',
}: DetailRowProps) {
    if (!label) return <div />; // placeholder for empty cells

    const config = sizeConfig[size];

    return (
        <div
            className={`border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 ${config.container} rounded-md hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors ${className}`}
        >
            <div
                className={`flex items-center ${config.label} font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400`}
            >
                {icon}
                {label}
            </div>
            <div
                className={`${config.value} font-medium text-slate-800 dark:text-slate-200 leading-tight truncate`}
            >
                {value || '—'}
            </div>
        </div>
    );
}
