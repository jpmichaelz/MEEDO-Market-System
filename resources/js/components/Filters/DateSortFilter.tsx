import { ArrowDown, ArrowUp, ArrowUpDown, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Import shared type
type SortDirection = '' | 'asc' | 'desc';

interface DateSortFilterProps {
    value: SortDirection;
    onChange: (value: SortDirection) => void;
    className?: string;
    label?: string;
}

export default function DateSortFilter({
    value,
    onChange,
    className = '',
    label = 'Date',
}: DateSortFilterProps) {
    const toggleSort = () => {
        // Toggle between off, asc (oldest first), and desc (newest first)
        let nextSort: SortDirection;
        if (value === '') {
            nextSort = 'desc'; // Newest first by default
        } else if (value === 'desc') {
            nextSort = 'asc'; // Oldest first
        } else {
            nextSort = '';
        }
        onChange(nextSort);
    };

    const getSortIcon = () => {
        if (value === 'asc') {
            return <ArrowUp className="w-4 h-4" />;
        } else if (value === 'desc') {
            return <ArrowDown className="w-4 h-4" />;
        } else {
            return <ArrowUpDown className="w-4 h-4" />;
        }
    };

    const getSortText = () => {
        if (value === 'asc') {
            return `${label} (Old)`;
        } else if (value === 'desc') {
            return `${label} (New)`;
        } else {
            return label;
        }
    };

    const getButtonStyles = () => {
        const baseStyles =
            'h-9 px-3 rounded-lg border text-xs sm:text-sm flex items-center gap-1 sm:gap-2 transition-colors';

        if (value === 'asc' || value === 'desc') {
            return `${baseStyles} bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 hover:bg-purple-100 dark:hover:bg-purple-950 border-purple-300 dark:border-purple-700`;
        } else {
            return `${baseStyles} bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 border-slate-300 dark:border-slate-700`;
        }
    };

    return (
        <Button
            variant="outline"
            onClick={toggleSort}
            className={`${getButtonStyles()} ${className}`}
        >
            <Calendar className="w-4 h-4" />
            {getSortIcon()}
            <span className="font-semibold">{getSortText()}</span>
        </Button>
    );
}
