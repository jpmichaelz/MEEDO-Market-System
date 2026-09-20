import { Building2, Coffee, Landmark, Store, Trophy } from 'lucide-react';

import { Button } from '@/components/ui/button';

type EstablishmentOption = {
    value: string;
    label: string;
    icon: React.ReactNode;
    color: 'blue' | 'green' | 'purple' | 'brown' | 'indigo';
};

interface EstablishmentFilterProps {
    value: string;
    onChange: (value: string) => void;
    options?: EstablishmentOption[];
    className?: string;
    emptyLabel?: string;
}

const defaultOptions: EstablishmentOption[] = [
    {
        value: 'bus_terminal',
        label: 'Bus Terminal',
        icon: <Building2 className="w-4 h-4" />,
        color: 'blue',
    },
    {
        value: 'public_market',
        label: 'Public Market',
        icon: <Store className="w-4 h-4" />,
        color: 'green',
    },
    {
        value: 'public_gymnasium',
        label: 'Public Gymnasium',
        icon: <Trophy className="w-4 h-4" />,
        color: 'purple',
    },
    {
        value: 'lambago_cafe',
        label: 'Lambago Cafe',
        icon: <Coffee className="w-4 h-4" />,
        color: 'brown',
    },
    {
        value: 'memory_square',
        label: 'Memory Square',
        icon: <Landmark className="w-4 h-4" />,
        color: 'indigo',
    },
];

export default function EstablishmentFilter({
    value,
    onChange,
    options = defaultOptions,
    className = '',
    emptyLabel = 'Establishment',
}: EstablishmentFilterProps) {
    const toggleEstablishment = () => {
        const currentIndex = options.findIndex(
            (option) => option.value === value,
        );
        const nextIndex =
            currentIndex === -1 ? 0 : (currentIndex + 1) % (options.length + 1);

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
            blue: `${baseStyles} bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-950 border-blue-300 dark:border-blue-700`,
            green: `${baseStyles} bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-950 border-green-300 dark:border-green-700`,
            purple: `${baseStyles} bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 hover:bg-purple-100 dark:hover:bg-purple-950 border-purple-300 dark:border-purple-700`,
            brown: `${baseStyles} bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-950 border-amber-300 dark:border-amber-700`,
            indigo: `${baseStyles} bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-950 border-indigo-300 dark:border-indigo-700`,
        };

        return (
            colorStyles[color as keyof typeof colorStyles] || colorStyles.blue
        );
    };

    const currentOption = getCurrentOption();

    return (
        <Button
            variant="outline"
            onClick={toggleEstablishment}
            className={`${getButtonStyles(currentOption?.color)} ${className}`}
        >
            {currentOption ? (
                currentOption.icon
            ) : (
                <Building2 className="w-4 h-4 opacity-50" />
            )}
            <span className="font-semibold">
                {currentOption ? currentOption.label : emptyLabel}
            </span>
        </Button>
    );
}
