import { AlertCircle, CheckCircle, FileWarning, RotateCcw, XCircle } from 'lucide-react';

import AlphabeticalSortFilter from '@/components/Filters/AlphabeticalSortFilter';
import DateSortFilter from '@/components/Filters/DateSortFilter';
import SearchBarFilter from '@/components/Filters/SearchBarFilter';
import StatusFilter from '@/components/Filters/StatusFilter';
import { Button } from '@/components/ui/button';
import type { vendor } from './type';

interface VendorFilterProps {
    filters: {
        search: string;
        alphabeticalSort: '' | 'asc' | 'desc';
        dateSort: '' | 'asc' | 'desc';
        approvalStatus: string;
    };
    onFilterChange: (key: string, value: string) => void;
    onResetFilters?: () => void;
    vendors?: vendor[];
}

export default function VendorFilter({
    filters,
    onFilterChange,
    onResetFilters,
}: VendorFilterProps) {
    const hasActiveFilters =
        Boolean(filters.search.trim()) ||
        Boolean(filters.alphabeticalSort) ||
        Boolean(filters.dateSort) ||
        Boolean(filters.approvalStatus);

    return (
        <div className="bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 px-3 sm:px-3.5 md:px-4 py-2 sm:py-2 md:py-2.5 transition-colors duration-300">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5 flex-1">
                    <SearchBarFilter
                        value={filters.search}
                        onChange={(value) => onFilterChange('search', value)}
                        placeholder="Search vendors..."
                        className="w-full sm:w-52 md:w-60 lg:w-64 flex-1 sm:flex-none"
                        inputClassName="h-7.5 sm:h-8 md:h-8 text-xs pl-8 sm:pl-9"
                    />
                    <AlphabeticalSortFilter
                        value={filters.alphabeticalSort}
                        onChange={(value) =>
                            onFilterChange('alphabeticalSort', value)
                        }
                        className="h-7.5 sm:h-8 md:h-8 px-2 text-xs hover:text-blue-500"
                    />
                    <DateSortFilter
                        value={filters.dateSort}
                        onChange={(value) => onFilterChange('dateSort', value)}
                        label="Created"
                        className="h-7.5 sm:h-8 md:h-8 px-2 text-xs hover:text-blue-500"
                    />
                    <StatusFilter
                        value={filters.approvalStatus}
                        onChange={(value) =>
                            onFilterChange('approvalStatus', value)
                        }
                        options={[
                            {
                                value: 'pending',
                                label: 'Pending',
                                icon: <AlertCircle className="w-3 h-3 text-amber-500" />,
                                color: 'yellow',
                            },
                            {
                                value: 'approved',
                                label: 'Approved',
                                icon: <CheckCircle className="w-3 h-3 text-emerald-500" />,
                                color: 'green',
                            },
                            {
                                value: 'rejected',
                                label: 'Rejected',
                                icon: <XCircle className="w-3 h-3 text-rose-500" />,
                                color: 'red',
                            },
                            {
                                value: 'missing_loi',
                                label: 'Missing LOI',
                                icon: <FileWarning className="w-3 h-3 text-rose-500" />,
                                color: 'red',
                            },
                        ]}
                        emptyLabel="All Statuses"
                        className="h-7.5 sm:h-8 md:h-8 px-2 text-xs hover:text-blue-500"
                    />

                    {hasActiveFilters && onResetFilters && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={onResetFilters}
                            className="h-7.5 sm:h-8 md:h-8 px-2 text-xs text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                        >
                            <RotateCcw className="w-3 h-3 mr-1" />
                            Reset Filters
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
}
