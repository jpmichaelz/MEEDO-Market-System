import { Button } from '@/components/ui/button';
import { AlertCircle, CheckCircle, XCircle } from 'lucide-react';

type StatusOption = {
    value: string;
    label: string;
    icon: React.ReactNode;
    color: 'green' | 'yellow' | 'red' | 'blue' | 'gray';
};

interface StatusFilterProps {
    value: string;
    onChange: (value: string) => void;
    options: StatusOption[];
    className?: string;
    emptyLabel?: string;
}

const defaultOptions: StatusOption[] = [
    {
        value: 'active',
        label: 'Active',
        icon: <CheckCircle className="w-4 h-4" />,
        color: 'green',
    },
    {
        value: 'pending',
        label: 'Pending',
        icon: <AlertCircle className="w-4 h-4" />,
        color: 'yellow',
    },
    {
        value: 'inactive',
        label: 'Inactive',
        icon: <XCircle className="w-4 h-4" />,
        color: 'red',
    },
];

export default function StatusFilter({
    value,
    onChange,
    options = defaultOptions,
    className = '',
    emptyLabel = 'Status',
}: StatusFilterProps) {
    const toggleStatus = () => {
        // Find current option index
        const currentIndex = options.findIndex(
            (option) => option.value === value,
        );
        const nextIndex =
            currentIndex === -1 ? 0 : (currentIndex + 1) % (options.length + 1);

        // If we've cycled through all options, return to empty state
        if (nextIndex === options.length) {
            onChange('');
        } else {
            onChange(options[nextIndex].value);
        }
    };

    const getCurrentOption = () => {
        return options.find((option) => option.value === value);
    };

    const getButtonStyles = (color?: string) => {
        const baseStyles =
            'h-9 px-3 rounded-lg border text-xs sm:text-sm flex items-center gap-1 sm:gap-2 transition-colors';

        if (!value) {
            return `${baseStyles} bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 border-slate-300 dark:border-slate-700`;
        }

        const colorStyles = {
            green: `${baseStyles} bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-950 border-green-300 dark:border-green-700`,
            yellow: `${baseStyles} bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400 hover:bg-yellow-100 dark:hover:bg-yellow-950 border-yellow-300 dark:border-yellow-700`,
            red: `${baseStyles} bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-950 border-red-300 dark:border-red-700`,
            blue: `${baseStyles} bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-950 border-blue-300 dark:border-blue-700`,
            gray: `${baseStyles} bg-gray-50 dark:bg-gray-900/20 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-950 border-gray-300 dark:border-gray-700`,
        };

        return (
            colorStyles[color as keyof typeof colorStyles] || colorStyles.gray
        );
    };

    const currentOption = getCurrentOption();

    return (
        <Button
            variant="outline"
            onClick={toggleStatus}
            className={`${getButtonStyles(currentOption?.color)} ${className}`}
        >
            {currentOption ? (
                currentOption.icon
            ) : (
                <CheckCircle className="w-4 h-4 opacity-50" />
            )}
            <span className="font-semibold">
                {currentOption ? currentOption.label : emptyLabel}
            </span>
        </Button>
    );
}
