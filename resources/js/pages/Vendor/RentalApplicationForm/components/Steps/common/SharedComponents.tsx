import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type {
    FormFieldProps,
    ReviewItemProps,
    SelectFieldProps,
} from '../types';
import { INPUT_BASE_CLASSES } from './constants';

export const ReviewItem: React.FC<ReviewItemProps> = ({ label, value }) => (
    <div className="flex flex-col gap-0.5 whitespace-nowrap overflow-hidden">
        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
            {label}
        </span>
        <span className="text-[13px] font-bold text-slate-800 truncate">
            {value || '—'}
        </span>
    </div>
);

export const FormField: React.FC<FormFieldProps> = ({
    id,
    label,
    value = '',
    onChange,
    placeholder,
    type = 'text',
    readOnly = false,
    className = INPUT_BASE_CLASSES,
}) => (
    <div>
        <Label htmlFor={id} className="text-xs font-medium">
            {label}
        </Label>
        <Input
            id={id}
            type={type}
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
            placeholder={placeholder}
            readOnly={readOnly}
            className={className}
        />
    </div>
);

export const SelectField: React.FC<SelectFieldProps> = ({
    id,
    label,
    value = '',
    onChange,
    placeholder = 'Select',
    options,
}) => (
    <div>
        <Label htmlFor={id} className="text-xs font-medium">
            {label}
        </Label>
        <Select value={value} onValueChange={onChange}>
            <SelectTrigger className={`${INPUT_BASE_CLASSES} mt-0.5`}>
                <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
                {options.map((option: { value: string; label: string }) => (
                    <SelectItem key={option.value} value={option.value}>
                        {option.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    </div>
);

export const NativeSelectField: React.FC<SelectFieldProps> = ({
    id,
    label,
    value = '',
    onChange,
    placeholder = 'Select',
    options,
}) => (
    <div>
        <Label htmlFor={id} className="text-xs font-medium">
            {label}
        </Label>
        <select
            id={id}
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
            className="mt-0.5 flex h-6 sm:h-8 w-full rounded-md border border-input bg-background px-3 py-1 text-xs sm:text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
            <option value="" disabled>
                {placeholder}
            </option>
            {options.map((option: { value: string; label: string }) => (
                <option key={option.value} value={option.value}>
                    {option.label}
                </option>
            ))}
        </select>
    </div>
);

export const InfoIcon: React.FC<{ className?: string }> = ({
    className = 'w-4 h-4',
}) => (
    <svg
        className={className}
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
    >
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        />
    </svg>
);

export const LoadingSpinner: React.FC = () => (
    <svg className="w-8 h-8 animate-spin" fill="none" viewBox="0 0 24 24">
        <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
        />
        <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        />
    </svg>
);
