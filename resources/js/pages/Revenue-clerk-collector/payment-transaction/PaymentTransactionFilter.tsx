import {
    AlertCircle,
    AlertTriangle,
    Ban,
    CheckCircle,
    Download,
    FileDown,
    FileSpreadsheet,
    ListFilter,
    RotateCcw,
    Search,
    Shield,
    Sparkles,
    TrendingUp,
} from 'lucide-react';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { PaymentFilters } from './payment_types';

interface PaymentTransactionFilterProps {
    filters: PaymentFilters;
    onFilterChange: (key: string, value: string) => void;
}

// Payment category chips shown inline under the search bar
const categoryChips = [
    { value: '', label: 'All', icon: null },
    {
        value: 'security_deposit',
        label: 'Security Deposit',
        icon: <Shield className="w-3 h-3" />,
        color: 'amber',
    },
    {
        value: 'advance_payment',
        label: 'Advance Payment',
        icon: <TrendingUp className="w-3 h-3" />,
        color: 'indigo',
    },
    {
        value: 'rental',
        label: 'Monthly Rental',
        icon: <Sparkles className="w-3 h-3" />,
        color: 'emerald',
    },
    {
        value: 'voided',
        label: 'Voided',
        icon: <Ban className="w-3 h-3" />,
        color: 'rose',
    },
] as const;

type ChipColor = 'amber' | 'indigo' | 'emerald' | 'rose';

const chipActiveClass: Record<ChipColor, string> = {
    amber: 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 border-amber-400 dark:border-amber-600',
    indigo: 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-200 border-indigo-400 dark:border-indigo-600',
    emerald: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border-emerald-400 dark:border-emerald-600',
    rose: 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200 border-rose-400 dark:border-rose-600',
};

const chipIconClass: Record<ChipColor, string> = {
    amber: 'text-amber-600 dark:text-amber-400',
    indigo: 'text-indigo-600 dark:text-indigo-400',
    emerald: 'text-emerald-600 dark:text-emerald-400',
    rose: 'text-rose-600 dark:text-rose-400',
};

const paymentStatusOptions = [
    {
        value: 'action_required',
        label: 'Action Required (Deposit)',
        icon: <AlertTriangle className="w-4 h-4 text-amber-500" />,
    },
    {
        value: 'paid',
        label: 'Paid',
        icon: <CheckCircle className="w-4 h-4" />,
    },
    {
        value: 'partial',
        label: 'Partial',
        icon: <AlertCircle className="w-4 h-4" />,
    },
    {
        value: 'unpaid',
        label: 'Unpaid',
        icon: <AlertCircle className="w-4 h-4" />,
    },
    {
        value: 'overdue',
        label: 'Overdue',
        icon: <AlertCircle className="w-4 h-4" />,
    },
    {
        value: 'voided',
        label: 'Voided / Cancelled',
        icon: <Ban className="w-4 h-4 text-rose-500" />,
    },
];

const dateSortOptions = [
    { value: '', label: 'Default' },
    { value: 'asc', label: 'Oldest First' },
    { value: 'desc', label: 'Newest First' },
];

const alphabeticalSortOptions = [
    { value: '', label: 'Default' },
    { value: 'asc', label: 'A-Z' },
    { value: 'desc', label: 'Z-A' },
];

export default function PaymentTransactionFilter({
    filters,
    onFilterChange,
}: PaymentTransactionFilterProps) {
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    const handleStatusChange = (value: string) => {
        onFilterChange('paymentStatus', value);
        setIsFilterOpen(false);
    };

    const handleDateSortChange = (value: string) => {
        onFilterChange('dateSort', value);
        setIsFilterOpen(false);
    };

    const handleAlphabeticalSortChange = (value: string) => {
        onFilterChange('alphabeticalSort', value);
        setIsFilterOpen(false);
    };

    const resetFilters = () => {
        onFilterChange('paymentStatus', '');
        onFilterChange('dateSort', '');
        onFilterChange('alphabeticalSort', '');
        onFilterChange('search', '');
        onFilterChange('paymentCategory', '');
        setIsFilterOpen(false);
    };

    const hasActiveFilters =
        filters.paymentStatus ||
        filters.dateSort ||
        filters.alphabeticalSort ||
        filters.search ||
        filters.paymentCategory;

    return (
        <div className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 px-2 sm:px-3 py-2 sm:py-3 transition-colors duration-300 space-y-2">
            {/* Row 1: Search bar + dropdown filter button */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3">
                {/* Search Bar - Always visible */}
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                    <input
                        type="text"
                        placeholder="Search by vendor, stall, establishment, or OR number…"
                        value={filters.search}
                        onChange={(e) =>
                            onFilterChange('search', e.target.value)
                        }
                        className="w-full pl-9 pr-3 py-2 border border-slate-200 dark:border-slate-700 rounded-md bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
                    />
                </div>

                {/* Filter Dropdown - Three columns on mobile */}
                <DropdownMenu
                    open={isFilterOpen}
                    onOpenChange={setIsFilterOpen}
                >
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="outline"
                            className={`flex items-center gap-2 ${hasActiveFilters ? 'border-blue-500 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/20' : ''}`}
                        >
                            <ListFilter className="w-4 h-4" />
                            Filters
                            {hasActiveFilters && (
                                <span className="h-2 w-2 rounded-full bg-blue-500" />
                            )}
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-96">
                        {/* Status Filter Column */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 p-2">
                            <div className="space-y-1">
                                <div className="px-2 py-1 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                    Status
                                </div>
                                <DropdownMenuItem
                                    onClick={() => handleStatusChange('')}
                                    className={`cursor-pointer ${!filters.paymentStatus ? 'bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400' : ''}`}
                                >
                                    All Status
                                </DropdownMenuItem>
                                {paymentStatusOptions.map((option) => (
                                    <DropdownMenuItem
                                        key={option.value}
                                        onClick={() =>
                                            handleStatusChange(option.value)
                                        }
                                        className={`cursor-pointer flex items-center gap-2 ${filters.paymentStatus === option.value ? 'bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400' : ''}`}
                                    >
                                        {option.icon}
                                        {option.label}
                                    </DropdownMenuItem>
                                ))}
                            </div>

                            {/* Date Sort Column */}
                            <div className="space-y-1">
                                <div className="px-2 py-1 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                    Date Sort
                                </div>
                                <DropdownMenuItem
                                    onClick={() => handleDateSortChange('')}
                                    className={`cursor-pointer ${!filters.dateSort ? 'bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400' : ''}`}
                                >
                                    Default
                                </DropdownMenuItem>
                                {dateSortOptions.map((option) => (
                                    <DropdownMenuItem
                                        key={option.value}
                                        onClick={() =>
                                            handleDateSortChange(option.value)
                                        }
                                        className={`cursor-pointer ${filters.dateSort === option.value ? 'bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400' : ''}`}
                                    >
                                        {option.label}
                                    </DropdownMenuItem>
                                ))}
                            </div>

                            {/* Alphabetical Sort Column */}
                            <div className="space-y-1">
                                <div className="px-2 py-1 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                    Name Sort
                                </div>
                                <DropdownMenuItem
                                    onClick={() =>
                                        handleAlphabeticalSortChange('')
                                    }
                                    className={`cursor-pointer ${!filters.alphabeticalSort ? 'bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400' : ''}`}
                                >
                                    Default
                                </DropdownMenuItem>
                                {alphabeticalSortOptions.map((option) => (
                                    <DropdownMenuItem
                                        key={option.value}
                                        onClick={() =>
                                            handleAlphabeticalSortChange(
                                                option.value,
                                            )
                                        }
                                        className={`cursor-pointer ${filters.alphabeticalSort === option.value ? 'bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400' : ''}`}
                                    >
                                        {option.label}
                                    </DropdownMenuItem>
                                ))}
                            </div>
                        </div>

                        {/* Reset and Export Actions */}
                        <div className="border-t border-slate-200 dark:border-slate-700 p-2 flex gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={resetFilters}
                                className="flex items-center gap-2 flex-1"
                            >
                                <RotateCcw className="w-3 h-3" />
                                Reset
                            </Button>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="flex items-center gap-2 flex-1"
                                    >
                                        <Download className="w-3 h-3" />
                                        Export
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <DropdownMenuItem
                                        onClick={() =>
                                            console.log('Export CSV')
                                        }
                                    >
                                        <FileSpreadsheet className="w-4 h-4 mr-2" />
                                        Export as CSV
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                        onClick={() =>
                                            console.log('Export PDF')
                                        }
                                    >
                                        <FileDown className="w-4 h-4 mr-2" />
                                        Export as PDF
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            {/* Row 2: Payment Category Chips */}
            <div className="flex items-center gap-1.5 flex-wrap">
                {categoryChips.map((chip) => {
                    const isActive = filters.paymentCategory === chip.value;
                    const chipColor = 'color' in chip ? chip.color : undefined;
                    return (
                        <button
                            key={chip.value}
                            type="button"
                            onClick={() =>
                                onFilterChange('paymentCategory', chip.value)
                            }
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border transition-all duration-150 cursor-pointer select-none ${
                                isActive
                                    ? chipColor
                                        ? chipActiveClass[chipColor]
                                        : 'bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-200 border-blue-400 dark:border-blue-600'
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500'
                            }`}
                        >
                            {chip.icon && (
                                <span
                                    className={
                                        isActive && chipColor
                                            ? chipIconClass[chipColor]
                                            : 'text-slate-500 dark:text-slate-400'
                                    }
                                >
                                    {chip.icon}
                                </span>
                            )}
                            {chip.label}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
