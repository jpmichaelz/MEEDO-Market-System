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
    <div className="flex flex-col gap-1 min-w-0">
        <span className="text-[10px] sm:text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            {label}
        </span>
        <span className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-gray-100 break-words">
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
    <div className="space-y-1">
        <Label
            htmlFor={id}
            className="text-xs font-semibold text-slate-700 dark:text-slate-300 select-none"
        >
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
    <div className="space-y-1">
        <Label
            htmlFor={id}
            className="text-xs font-semibold text-slate-700 dark:text-slate-300 select-none"
        >
            {label}
        </Label>
        <Select value={value} onValueChange={onChange}>
            <SelectTrigger className={`${INPUT_BASE_CLASSES} w-full justify-between`}>
                <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent className="max-h-60 rounded-xl">
                {options.map((option: { value: string; label: string }) => (
                    <SelectItem
                        key={option.value}
                        value={option.value}
                        className="text-xs sm:text-sm py-2 sm:py-1.5 cursor-pointer"
                    >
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
    <div className="space-y-1">
        <Label
            htmlFor={id}
            className="text-xs font-semibold text-slate-700 dark:text-slate-300 select-none"
        >
            {label}
        </Label>
        <select
            id={id}
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
            className="mt-1 flex h-10 sm:h-9 w-full rounded-xl sm:rounded-lg border border-slate-300 dark:border-slate-700 bg-background px-3 py-1 text-xs sm:text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors cursor-pointer"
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
