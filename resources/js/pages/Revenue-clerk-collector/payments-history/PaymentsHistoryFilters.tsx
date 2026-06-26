import {
    AlertCircle,
    CheckCircle,
    Clock,
    FileDown,
    FileSpreadsheet,
    ListFilter,
    RotateCcw,
    Search,
} from 'lucide-react';

import EstablishmentFilter from '@/components/Filters/EstablishmentFilter';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useState } from 'react';
import type { PaymentFilters } from './types';

interface PaymentsHistoryFiltersProps {
    filters: PaymentFilters;
    onFilterChange: (key: string, value: string) => void;
    variant?: 'page' | 'modal';
}

const paymentStatusOptions = [
    {
        value: 'completed',
        label: 'Completed',
        icon: <CheckCircle className="w-4 h-4" />,
    },
    {
        value: 'pending',
        label: 'Pending',
        icon: <Clock className="w-4 h-4" />,
    },
    {
        value: 'partial',
        label: 'Partial',
        icon: <AlertCircle className="w-4 h-4" />,
    },
    {
        value: 'overdue',
        label: 'Overdue',
        icon: <AlertCircle className="w-4 h-4" />,
    },
];

const dateSortOptions = [
    {
        value: '',
        label: 'Default',
    },
    {
        value: 'asc',
        label: 'Oldest First',
    },
    {
        value: 'desc',
        label: 'Newest First',
    },
];

const alphabeticalSortOptions = [
    {
        value: '',
        label: 'Default',
    },
    {
        value: 'asc',
        label: 'A-Z',
    },
    {
        value: 'desc',
        label: 'Z-A',
    },
];

export default function PaymentsHistoryFilters({
    filters,
    onFilterChange,
    variant = 'page',
}: PaymentsHistoryFiltersProps) {
    const isModal = variant === 'modal';
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    const handleStatusChange = (value: string) => {
        onFilterChange('statusFilter', value);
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
        onFilterChange('statusFilter', '');
        onFilterChange('dateSort', '');
        onFilterChange('alphabeticalSort', '');
        onFilterChange('establishment', '');
        onFilterChange('search', '');
        setIsFilterOpen(false);
    };

    const hasActiveFilters =
        filters.statusFilter ||
        filters.dateSort ||
        (!isModal && filters.alphabeticalSort) ||
        (!isModal && filters.establishment) ||
        filters.search;

    return (
        <div
            className={`bg-white dark:bg-slate-950 ${isModal ? 'rounded-lg border border-slate-200 dark:border-slate-700' : 'border-b border-slate-200 dark:border-slate-800'} px-2 sm:px-3 py-2 sm:py-3 transition-colors duration-300`}
        >
            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3">
                {/* Search Bar - Always visible */}
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                    <input
                        type="text"
                        placeholder={
                            isModal
                                ? 'Search by reference or stall number...'
                                : 'Search by reference, vendor, email, stall number (e.g., GYM-8), or establishment...'
                        }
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
                    <DropdownMenuContent
                        align="end"
                        className={isModal ? 'w-64' : 'w-96'}
                    >
                        {/* Status Filter Column */}
                        <div
                            className={`grid grid-cols-1 ${isModal ? 'sm:grid-cols-2' : 'sm:grid-cols-3'} gap-1 p-2`}
                        >
                            <div className="space-y-1">
                                <div className="px-2 py-1 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                    Status
                                </div>
                                <DropdownMenuItem
                                    onClick={() => handleStatusChange('')}
                                    className={`cursor-pointer ${!filters.statusFilter ? 'bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400' : ''}`}
                                >
                                    All Status
                                </DropdownMenuItem>
                                {paymentStatusOptions.map((option) => (
                                    <DropdownMenuItem
                                        key={option.value}
                                        onClick={() =>
                                            handleStatusChange(option.value)
                                        }
                                        className={`cursor-pointer flex items-center gap-2 ${filters.statusFilter === option.value ? 'bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400' : ''}`}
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
                            {!isModal && (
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
                            )}
                        </div>

                        {/* Establishment Filter - Full width */}
                        {!isModal && (
                            <div className="border-t border-slate-200 dark:border-slate-700 p-2">
                                <div className="px-2 py-1 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                                    Establishment
                                </div>
                                <EstablishmentFilter
                                    value={filters.establishment || ''}
                                    onChange={(value) => {
                                        onFilterChange('establishment', value);
                                        setIsFilterOpen(false);
                                    }}
                                    className="w-full"
                                />
                            </div>
                        )}

                        {/* Action Buttons */}
                        <div className="border-t border-slate-200 dark:border-slate-700 p-2 flex gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={resetFilters}
                                className="flex-1"
                            >
                                <RotateCcw className="w-4 h-4 mr-1" />
                                Reset
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setIsFilterOpen(false)}
                                className="flex-1"
                            >
                                Close
                            </Button>
                        </div>
                    </DropdownMenuContent>
                </DropdownMenu>

                {!isModal && (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button
                                variant="outline"
                                className="flex items-center gap-2"
                            >
                                <FileDown className="w-4 h-4" />
                                Export
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem className="cursor-pointer">
                                <FileSpreadsheet className="w-4 h-4 mr-2" />
                                Export as Excel
                            </DropdownMenuItem>
                            <DropdownMenuItem className="cursor-pointer">
                                <FileDown className="w-4 h-4 mr-2" />
                                Export as PDF
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                )}
            </div>
        </div>
    );
}
