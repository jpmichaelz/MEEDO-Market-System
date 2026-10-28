import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

interface LocationItem {
    code: string;
    name: string;
}

interface LocationDropdownProps {
    label: string;
    value: string;
    onChange: (value: string) => void;
    options: LocationItem[];
    placeholder?: string;
    disabled?: boolean;
    isLoading?: boolean;
    className?: string;
    tabIndex?: number;
    triggerClassName?: string;
}

export function LocationDropdown({
    label,
    value,
    onChange,
    options,
    placeholder = `Select ${label}`,
    disabled = false,
    isLoading = false,
    className = '',
    tabIndex,
    triggerClassName = '',
}: LocationDropdownProps) {
    return (
        <div className={`relative ${className}`}>
            <Label
                htmlFor={label.toLowerCase().replace(/\s+/g, '-')}
                className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 block"
            >
                {label}
            </Label>

            <div className="relative">
                <Select
                    value={value}
                    onValueChange={onChange}
                    disabled={disabled || isLoading}
                >
                    <SelectTrigger
                        id={label.toLowerCase().replace(/\s+/g, '-')}
                        className={cn(
                            "h-8 text-xs border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700 bg-white dark:bg-slate-900/60 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 text-slate-800 dark:text-slate-100 transition-colors shadow-none",
                            triggerClassName
                        )}
                        tabIndex={tabIndex}
                    >
                        {isLoading ? (
                            <span className="flex items-center gap-2 text-slate-400">
                                <svg
                                    className="animate-spin h-3.5 w-3.5 text-blue-400"
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    aria-hidden="true"
                                >
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                </svg>
                                Loading...
                            </span>
                        ) : (
                            <SelectValue placeholder={placeholder} />
                        )}
                    </SelectTrigger>
                    <SelectContent
                        className="max-h-56"
                        position="popper"
                        side="top"
                        sideOffset={4}
                        align="start"
                        avoidCollisions={true}
                    >
                        {options.map((option) => (
                            <SelectItem key={option.code} value={option.code}>
                                {option.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </div>
    );
}
