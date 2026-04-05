import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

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
    className?: string;
    tabIndex?: number;
}

export function LocationDropdown({
    label,
    value,
    onChange,
    options,
    placeholder = `Select ${label}`,
    disabled = false,
    className = '',
    tabIndex,
}: LocationDropdownProps) {
    return (
        <div className={`relative ${className}`}>
            <Label
                htmlFor={label.toLowerCase().replace(/\s+/g, '-')}
                className="text-xs font-medium text-slate-700 mb-1 block"
            >
                {label}
            </Label>

            <div className="relative">
                <Select
                    value={value}
                    onValueChange={onChange}
                    disabled={disabled}
                >
                    <SelectTrigger
                        id={label.toLowerCase().replace(/\s+/g, '-')}
                        className="h-9 text-sm border-blue-300 focus:border-blue-400"
                        tabIndex={tabIndex}
                    >
                        <SelectValue placeholder={placeholder} />
                    </SelectTrigger>
                    <SelectContent
                        className="max-h-40"
                        position="popper"
                        side="right" // ensures dropdown tries to open downward
                        sideOffset={4} // space between trigger and dropdown
                        align="start"
                        avoidCollisions={false} // disables auto-flip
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
