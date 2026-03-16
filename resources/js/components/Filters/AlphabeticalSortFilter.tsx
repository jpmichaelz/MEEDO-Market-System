import { Button } from '@/components/ui/button';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';

// Import shared type
type SortDirection = '' | 'asc' | 'desc';

interface AlphabeticalSortFilterProps {
    value: SortDirection;
    onChange: (value: SortDirection) => void;
    className?: string;
}

export default function AlphabeticalSortFilter({
    value,
    onChange,
    className = '',
}: AlphabeticalSortFilterProps) {
    const toggleSort = () => {
        // Toggle between off, asc, and desc
        let nextSort: SortDirection;
        if (value === '') {
            nextSort = 'asc';
        } else if (value === 'asc') {
            nextSort = 'desc';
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
            return 'A-Z';
        } else if (value === 'desc') {
            return 'Z-A';
        } else {
            return 'Sort';
        }
    };

    const getButtonStyles = () => {
        const baseStyles =
            'h-9 px-3 rounded-lg border text-xs sm:text-sm flex items-center gap-1 sm:gap-2 transition-colors';

        if (value === 'asc' || value === 'desc') {
            return `${baseStyles} bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-950 border-blue-300 dark:border-blue-700`;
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
            {getSortIcon()}
            <span className="font-semibold">{getSortText()}</span>
        </Button>
    );
}
