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
    error,
}) => (
    <div className="space-y-1.5">
        <div className="flex items-center justify-between">
            <Label
                htmlFor={id}
                className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 select-none"
            >
                {label}
            </Label>
            {readOnly && (
                <span className="text-[10px] sm:text-xs font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 rounded-md border border-blue-200/60 dark:border-blue-900/60">
                    Verified
                </span>
            )}
        </div>
        <Input
            id={id}
            type={type}
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
            placeholder={placeholder}
            readOnly={readOnly}
            className={`${className} ${
                error
                    ? '!border-rose-500 ring-2 !ring-rose-500/20 dark:!border-rose-500'
                    : ''
            }`}
        />
        {error && (
            <p className="text-xs font-medium text-rose-600 dark:text-rose-400 animate-in fade-in slide-in-from-top-0.5 duration-150">
                {error}
            </p>
        )}
    </div>
);

export const SelectField: React.FC<SelectFieldProps> = ({
    id,
    label,
    value = '',
    onChange,
    placeholder = 'Select',
    options,
    error,
}) => (
    <div className="space-y-1.5">
        <Label
            htmlFor={id}
            className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 select-none"
        >
            {label}
        </Label>
        <Select value={value} onValueChange={onChange}>
            <SelectTrigger
                className={`${INPUT_BASE_CLASSES} w-full justify-between ${
                    error
                        ? '!border-rose-500 ring-2 !ring-rose-500/20 dark:!border-rose-500'
                        : ''
                }`}
            >
                <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent className="max-h-60 rounded-xl">
                {options.map((option: { value: string; label: string }) => (
                    <SelectItem
                        key={option.value}
                        value={option.value}
                        className="text-sm py-2.5 sm:py-2 cursor-pointer"
                    >
                        {option.label}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
        {error && (
            <p className="text-xs font-medium text-rose-600 dark:text-rose-400 animate-in fade-in slide-in-from-top-0.5 duration-150">
                {error}
            </p>
        )}
    </div>
);

export const NativeSelectField: React.FC<SelectFieldProps> = ({
    id,
    label,
    value = '',
    onChange,
    placeholder = 'Select',
    options,
    error,
}) => (
    <div className="space-y-1.5">
        <Label
            htmlFor={id}
            className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 select-none"
        >
            {label}
        </Label>
        <select
            id={id}
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
            className={`mt-1.5 flex h-11 sm:h-12 w-full rounded-xl border bg-background px-3.5 py-2 text-sm sm:text-base ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors cursor-pointer ${
                error
                    ? '!border-rose-500 ring-2 !ring-rose-500/20 dark:!border-rose-500'
                    : 'border-slate-300 dark:border-slate-700'
            }`}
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
        {error && (
            <p className="text-xs font-medium text-rose-600 dark:text-rose-400 animate-in fade-in slide-in-from-top-0.5 duration-150">
                {error}
            </p>
        )}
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
